import argparse
import csv
import hashlib
import json
import math
from collections import Counter
from functools import lru_cache
from itertools import combinations
from pathlib import Path

from pyproj import Transformer
from shapely.geometry import LineString, Point, shape
from shapely.ops import nearest_points, transform
from shapely.strtree import STRtree
from shapely.validation import explain_validity, make_valid


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('geometry', type=Path)
    parser.add_argument('rows', type=Path)
    parser.add_argument('out', type=Path)
    args = parser.parse_args()
    screen(args.geometry, args.rows, args.out)


@lru_cache
def metric_projection(zone):
    return Transformer.from_crs(4326, 32600 + zone, always_xy=True).transform


def zone_at(lon):
    return math.floor((lon + 180) / 6) + 1


def parts(geom):
    if geom.geom_type == 'Polygon':
        return [geom]
    if geom.geom_type in {'MultiPolygon', 'GeometryCollection'}:
        return [p for item in geom.geoms for p in parts(item)]
    return []


def id_for(feature):
    prop = feature['properties']
    return next(prop[k] for k in ('id', 'canonical_id', 'code') if k in prop)


def screen(geo_path, rows_path, out):
    out.mkdir(parents=True, exist_ok=True)
    geography = json.loads(geo_path.read_bytes())
    metadata = json.loads(rows_path.read_bytes())
    rows = {x['id']: x for x in metadata['rows'] + metadata.get('pending', [])}
    features = geography['features']
    exact = [shape(f['geometry']) if f['geometry'] else None for f in features]
    shape_ids = [id_for(f) for f in features]
    assert len(set(shape_ids)) == len(shape_ids), 'duplicate district id'
    projected = []
    transforms = []
    invalid = []
    for district_id, geom in zip(shape_ids, exact):
        if geom is None:
            projected.append(None)
            transforms.append(None)
            continue
        project = metric_projection(zone_at(geom.centroid.x))
        transforms.append(project)
        if not geom.is_valid:
            invalid.append({'id': district_id, 'message': explain_validity(geom)})
        projected.append(transform(project, geom if geom.is_valid else make_valid(geom)))

    wk = [g if g is None or g.is_valid else make_valid(g) for g in exact]
    tree = STRtree(wk)
    anchors = [(i, Point(*rows[district_id]['ref'])) for i, district_id in enumerate(shape_ids)
               if rows.get(district_id, {}).get('ref')]
    anchor_tree = STRtree([p for _, p in anchors])
    overlaps = []
    neighbors = []
    intervening_segments = []
    receipts = []
    for i, (f, geom, p, project) in enumerate(zip(features, wk, projected, transforms)):
        district_id = shape_ids[i]
        row = rows.get(district_id, {})
        name = row.get('name') or f['properties'].get('canonical_name_th') or f['properties'].get('name_th', '')
        province = row.get('province') or f['properties'].get('province', '')
        record = {'id': district_id, 'name': name, 'province': province,
                  'shape': exact[i].geom_type if p is not None else 'None',
                  'valid': exact[i].is_valid if p is not None else None, 'flags': ''}
        if p is None:
            record['flags'] = 'unshaped'
            receipts.append(record)
            continue
        ordered = sorted(parts(p), key=lambda x: x.area, reverse=True)
        area = sum(x.area for x in ordered)
        oriented_box = p.minimum_rotated_rectangle
        edge = list(oriented_box.exterior.coords)
        edge_sizes = sorted(math.dist(s, e) for s, e in zip(edge, edge[1:]))
        length, width = edge_sizes[-1], edge_sizes[0]
        reference = Point(*row['ref']) if row.get('ref') else None
        other_anchors = [shape_ids[anchors[k][0]] for k in anchor_tree.query(geom, predicate='contains')
                         if anchors[k][0] != i]
        material_parts = [g for g in ordered if g.area >= 1600 and g.area >= .02 * area]
        material_gaps = [g.distance(ordered[0]) for g in material_parts[1:]]
        separate_area = sum(poly.area for poly, gap in zip(material_parts[1:], material_gaps) if gap >= 50)
        barriers = []
        crossings = set()
        for j in tree.query(geom.buffer(0.0005)):
            if i == j:
                continue
            other = wk[j]
            if geom.intersects(other):
                intersection = geom.intersection(other)
                if i < j and not intersection.is_empty:
                    area_m2 = transform(project, intersection).area
                    if area_m2 > 1e-9:
                        overlaps.append({'left': district_id, 'right': shape_ids[j], 'area_m2': area_m2})
            if i < j:
                distance = p.distance(transform(project, other))
                if distance <= 35:
                    neighbors.append({'left': district_id, 'right': shape_ids[j], 'left_name': name,
                                      'right_name': rows.get(shape_ids[j], {}).get('name', ''),
                                      'distance_m': round(distance, 2)})
            if len(material_parts) > 1:
                q = transform(project, other)
                paired = [(secondary, gap) for secondary,gap in zip(material_parts[1:],material_gaps)
                           if gap >= 10 and q.distance(secondary) <= 35 and q.distance(ordered[0]) <= 35]
                if paired:
                    barriers.append((j, max(gap for _, gap in paired)))
                    for secondary, gap in paired:
                        route = LineString(nearest_points(secondary, ordered[0]))
                        covered = route.intersection(q).length
                        if covered > 1:
                            crossings.add(shape_ids[j])
                        intervening_segments.append({
                            'id': district_id, 'neighbor_id': shape_ids[j], 'gap_m': round(gap, 2),
                            'distance_through_neighbor_m': round(covered, 2),
                            'shortest_gap_share': round(covered / gap, 4)})
        flags = []
        if separate_area > 0:
            flags.append('fragment_candidate')
        if barriers:
            flags.append('possible_named_intervenor')
        if crossings:
            flags.append('shortest_gap_crosses_other_outline')
        if length >= 1200 and length / width >= 3.5:
            flags.append('long_corridor')
        if area >= 1_000_000:
            flags.append('broad_area')
        if other_anchors:
            flags.append('foreign_reference_inside')
        if reference and not geom.covers(reference):
            flags.append('reference_outside')
        if not record['valid']:
            flags.append('invalid_display_geometry')
        record.update(area_m2=round(area, 2), area_rai=round(area / 1600, 2), release_counting_area_m2=row.get('areaM2'),
                      length_m=round(length, 2), width_m=round(width, 2), aspect=round(length / width, 3),
                      parts=len(ordered), material_parts=len(material_parts), largest_share=round(ordered[0].area / area, 4),
                      secondary_area_m2=round(area - ordered[0].area, 2), material_gap_max_m=round(max(material_gaps, default=0), 2),
                      separated_material_area_m2=round(separate_area, 2), foreign_refs='|'.join(sorted(other_anchors)),
                      reference_distance_outside_m=round(p.distance(transform(project, reference)), 4) if reference else None,
                      actual_intervenors='|'.join(sorted(crossings)),
                      intervenors='|'.join(shape_ids[j] for j, _ in sorted(barriers, key=lambda x: -x[1])),
                      flags='|'.join(flags))
        receipts.append(record)

    flags = Counter(f for r in receipts for f in r['flags'].split('|') if f)
    summary = {'unique_flagged_features':sum(bool(r['flags']) for r in receipts),
               'neighbor_pairs_le_35m':len(neighbors),
               'geometry_file': geo_path.name, 'geometry_sha256': hashlib.sha256(geo_path.read_bytes()).hexdigest(),
               'rows_file': rows_path.name, 'rows_sha256': hashlib.sha256(rows_path.read_bytes()).hexdigest(),
               'total_features': len(features), 'unshaped': sum(g is None for g in exact), 'display_flag_counts': dict(flags),
               'geometry_types': dict(Counter(r['shape'] for r in receipts)), 'provinces_with_geometry': len({r['province'] for r in receipts if r['shape'] != 'None'}),
               'pending_demo_records': len(metadata.get('pending', [])), 'invalid': invalid,
               'positive_overlaps': len(overlaps), 'overlaps_over_0_01_m2': sum(r['area_m2'] > .01 for r in overlaps),
               'overlaps_over_1_m2': sum(r['area_m2'] > 1 for r in overlaps),
               'overlaps_largest': sorted(overlaps, key=lambda x: -x['area_m2'])[:8],
               'target_or_proxies': [r for r in receipts if r['id'] == 'CMN-TH-0011' or r['name'] in {'บางรัก','เสาชิงช้า','มเหสักข์','สีลมซอย 19','สุรศักดิ์'}],
               'review_flags_meaning': 'Commercial identity, street continuity or area suitability require sources. Counts describe supplied geometry only.',
               'material_component': ['1,600 m2 minimum', '2% of polygon area minimum', '50m gap for fragment candidate'],
               'shape_length': 'Minimum oriented rectangle long side. Extended shapes with 1.2 km long side and aspect >=3.5 are review candidates.',
               'projection': 'WGS84 topology before local UTM 47N/48N area measurement.'}
    (out/'summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2)+'\n')
    datasets = {'district-screen.csv': receipts, 'near-neighbor-pairs.csv': neighbors,
                'intervening-segment-pairs.csv': intervening_segments,
                'positive-overlap-pairs.csv': sorted(overlaps, key=lambda x: -x['area_m2'])}
    for name, data in datasets.items():
        if not data:
            continue
        fields = list(dict.fromkeys(key for row in data for key in row))
        with (out/name).open('w', encoding='utf-8-sig', newline='') as handle:
            writer = csv.DictWriter(handle, fieldnames=fields)
            writer.writeheader()
            writer.writerows(data)
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
