#!/usr/bin/env python3
"""CityMETER · Commercial District — where places gather inside a wide neighbourhood, and outside every outline of the registry (0.24.0, DATA_METHOD.md §33).

    python3 -I scripts/build-areas.py --repos <folder map> --cache <cache of the business neighbourhoods> [--admin ../administrativearea]
        [--names amendments/area-names-2027-01-01.json] [--on YYYY-MM-DD] [--out data/areas.json] [--check] [--list <file.csv>]

One division of the country's places of business, drawn by the family's own rule (CityMETER · Administrative Area, scripts/market/zones.py): the
located places of its 25 kinds and Optical Shops, restaurants of a chain only, because single restaurants are registered in seven provinces; places at
most 200 m apart grow together from the densest point outwards, no further than 800 m from it; eight places of three kinds make an area. What stands in
one shopping centre, with fewer than eight places beside it, is that centre and no area.

An area is read against the outlines this page draws:
  parts     half or more of its places stand in one outline, and that outline holds two such areas or more: the parts of a wide neighbourhood
  outside   none of its places stands in an outline, and it has twelve places or more: a place the registry does not have. Those of eight to eleven
            are counted and not listed; an area whose name turned out to be one market or one centre is left out (the registry's rules)

A name is what a public body, the press or a brand's own page calls the place (`names`: with its source), else a draft: the centre, market, station,
road or subdistrict it stands at; several of one name say which stretch each is. The outlines follow the buildings, as every outline of the family. Optical Shops counts; its points are private and
draw nothing. Every figure is an observation from positions on one day: it says what stands together, never why.
"""
import argparse
import csv
import importlib.util
import json
import re
import sys
import types
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import shape
from shapely.ops import nearest_points

ROOT = Path(__file__).resolve().parent.parent
SCHEMA = 'citymeter-areas/1'
LINK, WALK, LEAST, KINDS, DRAWN, HALF = 200, 800, 8, 3, 12, 0.5
TOP = 6                             # the kinds of an area the page names, most places first
WITH = 0.25                         # an area shares this much of the smaller of the two with a gathering outside the registry (data/gatherings.json): one place, told once
FIELDS = ['id', 'name', 'nameEn', 'how', 'lon', 'lat', 'n', 'kinds', 'type', 'ring', 'source']
HOW = {'u': 'a name in use, with its source', 's': 'the street it stands on', 'd': 'a draft from what stands nearest'}


def family(admin, a):
    """The builder of the business neighbourhoods and its World: every located place of the family and what stands round it."""
    sys.path[:0] = [str(admin / 'scripts/market'), str(admin / 'scripts')]
    spec = importlib.util.spec_from_file_location('build_zones', admin / 'scripts/build-zones.py')
    bz = importlib.util.module_from_spec(spec)
    sys.modules['build_zones'] = bz
    spec.loader.exec_module(bz)
    import zone_pack as zp
    W = bz.World(types.SimpleNamespace(repos=a.repos, subdistricts=str(admin / 'data/subdistricts'), names_en=str(ROOT / 'data/neighbourhood-names-en.json')), Path(a.cache))
    W.S, W.areas = bz, {}
    return bz, zp, W


def divide(bz, W):
    """Every place that counts, and the areas they make: {lon, lat, kind, own (its row in the table of points, −1: counted only)}, [members …]"""
    T, Z = W.T, bz.Z
    rest = bz.KINDS.index('restaurant')
    use = np.flatnonzero((T['kind'] != rest) | (T['brand'] != ''))
    c, at = W.R.raw['opticalshops'], W.R.point['opticalshops']
    col = lambda k: np.array([np.nan if v is None else v for v in c[k]], dtype=float)
    olon, olat = col('lon'), col('lat')
    more = np.flatnonzero(np.isfinite(olon) & np.isfinite(olat) & np.asarray(c['on'], dtype=bool) & (np.asarray(at) >= 0))
    P = {'lon': np.r_[T['lon'][use], olon[more]], 'lat': np.r_[T['lat'][use], olat[more]], 'kind': np.r_[T['kind'][use], np.full(len(more), len(bz.KINDS))],
         'sub': np.r_[T['sub'][use], np.asarray(at)[more]], 'own': np.r_[use, np.full(len(more), -1)]}
    found = Z.neighbourhoods(Z.sphere(P['lon'], P['lat']), list(P['kind']), LINK, LEAST, WALK)
    return P, [q for q in found if len(set(P['kind'][q])) >= KINDS]


def sort_of(share, kinds, n):
    """What sort of place it is, from what most of its places stand by."""
    hotel = kinds.get('hotel', 0) / n
    if share['centre'] >= .5:
        return 'centre'
    if hotel >= .35 or (share['hotels'] >= .5 and hotel >= .2):
        return 'stay'
    for flag, sort in (('offices', 'office'), ('market', 'market'), ('university', 'university'), ('road', 'road')):
        if share[flag] >= .5:
            return sort
    return 'homes'


def tell_apart(rows, scope):
    """One street or subdistrict can hold several areas: those of one name in one scope say which stretch each is."""
    same = defaultdict(list)
    for r in rows:
        same[scope(r), r[1]].append(r)
    for (_, name), v in same.items():
        if len(v) < 2:
            continue
        lon, lat = [r[4] for r in v], [r[5] for r in v]
        up = (max(lat) - min(lat)) >= (max(lon) - min(lon)) * np.cos(np.radians(lat[0]))
        v.sort(key=lambda r: (-r[5] if up else r[4], r[0]))
        th, en = (('เหนือ', 'กลาง', 'ใต้'), ('north', 'middle', 'south')) if up else (('ตะวันตก', 'กลาง', 'ตะวันออก'), ('west', 'middle', 'east'))
        word = 'ช่วง' if re.match(r'(ถนน|ซอย)', name) else 'ฝั่ง'
        for i, r in enumerate(v):
            k = 0 if i == 0 else 2 if i == len(v) - 1 else 1
            tail, ten = (f'{word}{th[k]}', en[k]) if len(v) <= 3 else (f'จุดที่ {i + 1} จาก{th[0]}', f'{i + 1} from the {en[0]}')
            r[1], r[2] = f'{name} {tail}', f'{r[2]} ({ten})' if r[2] else ''


def build(a):
    admin = Path(a.admin).resolve()
    bz, zp, W = family(admin, a)
    P, found = divide(bz, W)
    T, G, names = W.T, W.G, bz.KINDS + ['opticalshops']
    rows = json.loads((ROOT / 'data/neighborhoods.json').read_text(encoding='utf-8'))['rows']
    known = {r['id']: r['name'] for r in rows}
    drawn = [(f['properties']['id'], shape(f['geometry'])) for f in json.loads((ROOT / 'data/boundaries.geojson').read_text(encoding='utf-8'))['features']]
    tree, shapes = shapely.STRtree([g for _, g in drawn]), [g for _, g in drawn]
    p, h = tree.query(shapely.points(P['lon'], P['lat']), predicate='within')
    held = np.full(len(P['lon']), -1)
    held[p] = h
    listed = json.loads(Path(a.names).read_text(encoding='utf-8'))['names'] if a.names and Path(a.names).exists() else {}

    # ---- which areas are listed, and why
    keep, small = [], 0
    for q in found:
        own = P['own'][q]
        own = own[own >= 0]
        if len(own) < 3:
            continue
        share, n = dict(zip(bz.FLAGS, W.F[own].mean(0))), len(q)
        if share['centre'] >= .5 and n * (1 - share['centre']) < LEAST:
            continue                                                  # one shopping centre and what little stands beside it
        c = Counter(int(v) for v in held[q] if v >= 0)
        code, most = c.most_common(1)[0] if c else (-1, 0)
        kinds = Counter(names[k] for k in P['kind'][q])
        e = {'q': q, 'own': own, 'n': n, 'kinds': kinds, 'type': sort_of(share, kinds, n), 'centre': float(share['centre'])}
        if most >= HALF * n:
            keep.append({**e, 'in': drawn[code][0]})
        elif not c:
            if n < DRAWN:
                small += 1
            else:
                keep.append(e)
    several = Counter(e['in'] for e in keep if 'in' in e)
    keep = [e for e in keep if 'in' not in e or several[e['in']] >= 2]
    lines = zp.edges(W, [e['own'] for e in keep], T['lon'], T['lat'], T['venue'], LINK)
    namer = zp.Namer(W)
    met = [(g['id'], shapely.Polygon(bz.polyline(g['ring'])).buffer(0)) for g in json.loads((ROOT / 'data/gatherings.json').read_text(encoding='utf-8'))['outside']]
    parts, outside, one, seen = defaultdict(list), [], 0, set()
    for e, (ring, _edge, _how) in zip(keep, lines):
        lead = int(e['own'][0])
        lon, lat, sub = float(T['lon'][lead]), float(T['lat'][lead]), int(T['sub'][lead])
        code = 'A' + bz.geohash(lon, lat)
        if code in seen:
            sys.exit(f'{code}: two areas start at one place')
        seen.add(code)
        said = listed.get(code)
        if said and said.get('verdict') in ('single_place', 'not_area') and 'in' not in e:
            one += 1
            continue
        goes_on = bool(said) and said.get('verdict') == 'part_of_registry'      # its shops run on from a neighbourhood the registry has, and people use that name for both
        if said and said.get('name') and not goes_on:
            name, en, how, source = said['name'], said.get('nameEn', ''), said['how'], (said.get('source') or [''])[0]
        else:
            name, en, by, _ = namer.at(T['xyz'][lead], lon, lat, sub, e['centre'])
            if by == 'r':                                             # inside an outline: what tells the part apart is what stands nearest, not the outline's name
                hoods, namer.hood = namer.hood, lambda *_: None
                name, en, by, _ = namer.at(T['xyz'][lead], lon, lat, sub, e['centre'])
                namer.hood = hoods
            how, source = 'd', ''
        en = en or zp.area_label(W, sub, 'en')
        kinds = [[names.index(k), v] for k, v in sorted(e['kinds'].items(), key=lambda x: (-x[1], names.index(x[0])))]
        row = [code, name, en or '', how, round(lon, 5), round(lat, 5), e['n'], kinds[:TOP], e['type'], ring, source]
        if 'in' in e:
            parts[e['in']].append(row)
        else:
            at = shapely.Point(lon, lat)
            i = int(tree.nearest(at))
            c = np.cos(np.radians(lat))
            line = shapely.Polygon(bz.polyline(ring)).buffer(0)
            near = nearest_points(shapes[i], at)[0]
            d = G.d_of[sub]
            outside.append([*row, W.code(sub), G.addr[d].split('/')[1] if '/' in G.addr[d] else '', G.addr[sub].split('/')[-1], drawn[i][0], int(round(np.hypot((near.x - lon) * c, near.y - lat) * 111195, -1)), len(e['kinds']),
                            next((i for v, i in sorted(((g.intersection(line).area / min(g.area, line.area), i) for i, g in met if g.intersects(line)), reverse=True) if v >= WITH), ''), int(goes_on)])
    for code, v in parts.items():
        tell_apart(v, lambda r, code=code: code)
        for r in v:
            if r[1] == known[code]:                                   # people call it by the name of the whole neighbourhood: its middle
                r[1], r[2] = f'ใจกลาง{r[1]}', f'Central {r[2]}' if r[2] else ''
        v.sort(key=lambda r: (-r[6], r[0]))
    tell_apart(outside, lambda r: r[13])
    outside.sort(key=lambda r: (r[11], -r[6], r[0]))
    placed, inside = len(P['lon']), int((held >= 0).sum())
    return {'schema': SCHEMA, 'builtOn': a.on, 'asOf': W.B.PINS['builtOn'], 'kinds': names,
            'names': {k: [W.index['datasets'][k]['th'], W.index['datasets'][k]['en']] for k in names if k in W.index['datasets']},
            'rules': {'link': LINK, 'walk': WALK, 'least': LEAST, 'kinds': KINDS, 'drawn': DRAWN, 'half': HALF}, 'how': HOW,
            'counts': {'places': placed, 'inside': inside, 'areas': len(found), 'small': small, 'one': one, 'outlines': len(drawn)},
            'fields': FIELDS, 'outsideFields': ['province', 'district', 'subdistrict', 'near', 'm', 'sorts', 'with', 'goesOn'], 'parts': dict(sorted(parts.items())), 'outside': outside}, known


def main():
    p = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    p.add_argument('--admin', default=str(ROOT.parent / 'administrativearea'))
    p.add_argument('--repos', required=True)
    p.add_argument('--cache', required=True)
    p.add_argument('--names', default=str(ROOT / 'amendments/area-names-2027-01-01.json'))
    p.add_argument('--out', default=str(ROOT / 'data/areas.json'))
    p.add_argument('--on', default='2027-01-01')
    p.add_argument('--check', action='store_true')
    p.add_argument('--list', default='')
    a = p.parse_args()
    d, known = build(a)
    text = json.dumps(d, ensure_ascii=False, separators=(',', ':')) + '\n'
    if a.check:
        same = Path(a.out).exists() and Path(a.out).read_text(encoding='utf-8') == text
        print('areas', 'as published' if same else 'differ')
        sys.exit(0 if same else 1)
    Path(a.out).write_text(text, encoding='utf-8')
    if a.list:
        with open(a.list, 'w', newline='', encoding='utf-8') as f:
            w = csv.writer(f)
            w.writerow(['where', 'outline', *FIELDS])
            for code, v in d['parts'].items():
                w.writerows([known[code], code, *r] for r in v)
            w.writerows(['', '', *r[:len(FIELDS)]] for r in d['outside'])
    how = Counter(r[3] for v in [*d['parts'].values(), d['outside']] for r in v)
    print(f"{sum(map(len, d['parts'].values()))} parts of {len(d['parts'])} neighbourhoods, the most {max(map(len, d['parts'].values()))} · {len(d['outside'])} outside every outline, {d['counts']['small']} smaller not listed, "
          f"{d['counts']['one']} one centre or market · names {dict(how)} · {len(text) // 1024} KB")


if __name__ == '__main__':
    main()
