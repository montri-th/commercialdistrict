#!/usr/bin/env python3
"""Apply a CityMETER map-review delta and verify the output against a pinned display snapshot."""

import argparse
import hashlib
import json
from pathlib import Path

from pyproj import Transformer
from shapely import make_valid
from shapely.geometry import Point, shape
from shapely.ops import transform
from shapely.strtree import STRtree
from shapely.validation import explain_validity


BASE_SHA256 = '2e795df18db09c78f114964b0b87edc0c5b1148fa53715b2b5d981c90e857a81'
BASE_ROWS_SHA256 = '09642279e3b2b8723e89dbb606441b3c84871dbfbdd9b00803d457d726f7c672'
MAX_OVERLAP_M2 = 0.1


def read_json(path):
    return json.loads(Path(path).read_bytes())


def file_sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def geometry_sha256(geometry):
    payload = json.dumps(geometry, sort_keys=True, separators=(',', ':')).encode('ascii')
    return hashlib.sha256(payload).hexdigest()


def write_json(path, data):
    Path(path).write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')


def polygonal(geometry):
    if geometry.is_valid and geometry.geom_type in ('Polygon', 'MultiPolygon'):
        return geometry
    repaired = make_valid(geometry)
    parts = [g for g in getattr(repaired, 'geoms', (repaired,)) if g.geom_type in ('Polygon', 'MultiPolygon')]
    from shapely import union_all
    return union_all(parts)


def index_rows(features):
    index = {item['properties']['id']: item for item in features}
    if len(index) != len(features):
        raise ValueError('Duplicate feature IDs')
    return index


def check(base_path, metadata_path, delta_path, out_path, receipt_path):
    if file_sha256(base_path) != BASE_SHA256 or file_sha256(metadata_path) != BASE_ROWS_SHA256:
        raise ValueError('Wrong display snapshot or metadata file')
    old = index_rows(read_json(base_path)['features'])
    rows = {row['id']: row for row in read_json(metadata_path)['rows']}
    if old.keys() != rows.keys():
        raise ValueError('Display geometry IDs differ from snapshot metadata')
    delta = read_json(delta_path)
    edits = index_rows(delta['features'])
    retired = delta['metadata']['retired_ids']
    if retired.keys() - old.keys() or retired.keys() & edits.keys():
        raise ValueError('A retired ID is missing from the baseline or is also an edit')
    if set(retired.values()) - edits.keys():
        raise ValueError('A retired ID does not resolve to an edited ID')
    if any(item not in old and not item.startswith('REVIEW-') for item in edits):
        raise ValueError('New IDs must remain provisional')
    if any(feature['properties']['field_verified'] for feature in edits.values()):
        raise ValueError('Review geometry cannot claim field validation')

    project = Transformer.from_crs('EPSG:4326', 'EPSG:32647', always_xy=True).transform
    result = {key: feature for key, feature in old.items() if key not in retired}
    result.update(edits)
    keys = list(result)
    old_shapes = {key: shape(feature['geometry']) for key, feature in old.items()}
    geoms = {key: shape(feature['geometry']) for key, feature in result.items()}
    measured = [transform(project, polygonal(geoms[key])) for key in keys]
    positions = {key: index for index, key in enumerate(keys)}
    tree = STRtree(measured)
    overlap_checks = []
    matched = []
    for key, item in edits.items():
        geometry = geoms[key]
        assert geometry.is_valid, (key, explain_validity(geometry))
        assert geometry.geom_type in ('Polygon', 'MultiPolygon') and not geometry.is_empty, key
        assert geometry.covers(Point(item['properties']['reference_lon_lat'])), key
        i = positions[key]
        for j_value in tree.query(measured[i], predicate='intersects'):
            j = int(j_value)
            if i == j or (keys[j] in edits and j < i):
                continue
            m2 = float(measured[i].intersection(measured[j]).area)
            if m2 > 1e-5:
                overlap_checks.append((key, keys[j], m2))
        before = transform(project, polygonal(old_shapes[key])).area if key in old else None
        matched.append({'id': key, 'name_th': item['properties']['name_th'], 'prior_display_area_m2': before,
                        'candidate_area_m2': round(measured[i].area, 3),
                        'geometry_sha256': geometry_sha256(item['geometry']),
                        'parts': len(getattr(geometry, 'geoms', (geometry,)))})
    excess = [pair for pair in overlap_checks if pair[2] > MAX_OVERLAP_M2]
    if excess:
        raise ValueError(f'Delta overlaps beyond the gate: {excess}')
    unchanged = old.keys() - edits.keys() - retired.keys()
    assert all(result[key] == old[key] for key in unchanged)
    write_json(out_path, {'type': 'FeatureCollection', 'metadata': {'status': 'review_preview_only',
               'baseline_sha256': BASE_SHA256, 'delta_sha256': file_sha256(delta_path),
               'retired_ids': retired, 'attribution': '© OpenStreetMap contributors (ODbL)'},
               'features': list(result.values())})
    final = index_rows(read_json(out_path)['features'])
    assert final == result
    write_json(receipt_path, {'status': 'passed_display_delta_review', 'baseline_sha256': BASE_SHA256,
               'metadata_sha256': BASE_ROWS_SHA256, 'revised_sha256': file_sha256(out_path),
               'delta_sha256': file_sha256(delta_path), 'baseline_count': len(old), 'preview_count': len(final),
               'unchanged_feature_count': len(unchanged), 'changed_and_added': matched, 'retired_ids': retired,
               'overlap_limit_m2': MAX_OVERLAP_M2, 'largest_measured_delta_overlap_m2': max((p[2] for p in overlap_checks), default=0),
               'existing_invalid_display_features': {key: explain_validity(geom) for key, geom in old_shapes.items() if not geom.is_valid},
               'remaining_invalid_unchanged_display_features': sum(not old_shapes[key].is_valid for key in unchanged),
               'distance_area_crs': 'EPSG:32647', 'production_counting_recomputed': False})


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('base')
    cli.add_argument('metadata')
    cli.add_argument('delta')
    cli.add_argument('preview')
    cli.add_argument('receipt')
    args = cli.parse_args()
    check(args.base, args.metadata, args.delta, args.preview, args.receipt)
