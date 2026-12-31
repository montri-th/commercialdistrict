#!/usr/bin/env python3
"""CityMETER · Commercial District — which kinds of business gather in each neighbourhood of the registry, and where several kinds gather
that the registry does not have: data/gatherings.json (`citymeter-gatherings/1`, DATA_METHOD.md §30).

It lays the neighbourhoods of 26 kinds of business that CityMETER · Administrative Area publishes (data/market/zones/<dataset>.json, its
DATA_METHOD §28) over the outlines of this page. Nothing here changes the registry: a place it does not have is a proposal with a draft
name, and a single centre or market is said to be one, because the registry's rules admit neither as a neighbourhood.

usage: build-gatherings.py --admin ../administrativearea [--zones DIR] [--out data/gatherings.json] [--check]"""
import argparse
import collections
import json
import math
import sys
from pathlib import Path

import shapely
import shapely.ops
from shapely.geometry import Polygon, shape
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[1]
SCHEMA = 'citymeter-gatherings/1'
# Neighbourhoods Administrative Area publishes that are not of businesses a street is made of: sights, homes, hospitals.
APART = {'touristdestination', 'artsedutainment', 'hospital', 'condominium', 'housingestate'}
MEETS = 0.25        # a kind gathers in a neighbourhood when a quarter of its own neighbourhood lies in the outline, or fills a quarter of it
OUTSIDE = 0.25      # a neighbourhood of a kind stands outside the registry when less than a quarter of it lies in any outline
LEAST = 3           # kinds that must gather at a place the registry does not have
CLOSE = 1000        # metres from the outline: how far a neighbourhood where nothing gathers looks for what gathers near it
ONE = 0.8           # of its shops in one centre (or market): one building, no neighbourhood
WIDE = 0.3          # km²: from here on a place is named by its station before a centre
KNOWN = 0.4         # of its shops must stand by what it is named after
GENERIC = {'night market', 'market', 'fresh market', 'night bazaar', 'ตลาดนัด', 'ตลาดสด', 'ไนท์มาร์เก็ต'}
K = 111.32 * 110.57


def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


def decode(text):
    out, v, i = [], [0, 0], 0
    while i < len(text):
        for k in (0, 1):
            r = sh = 0
            while True:
                b = ord(text[i]) - 63
                i += 1
                r |= (b & 31) << sh
                sh += 5
                if b < 32:
                    break
            v[k] += ~(r >> 1) if r & 1 else r >> 1
        out.append((v[1] / 1e5, v[0] / 1e5))
    return out


def encode(ring):
    """[lon, lat] corners as an encoded polyline of [lat, lon] in steps of 0.00001 degree; the last corner is not repeated"""
    out, last = [], [0, 0]
    for lon, lat in ring:
        for k, v in enumerate((round(lat * 1e5), round(lon * 1e5))):
            d = v - last[k]
            last[k] = v
            d = ~(d << 1) if d < 0 else d << 1
            while d >= 32:
                out.append(chr((32 | (d & 31)) + 63))
                d >>= 5
            out.append(chr(d + 63))
    return ''.join(out)


def km2(g):
    return g.area * K * math.cos(math.radians(g.centroid.y))


def zones_of(folder):
    out, kinds, likes, said, asof = [], [], {}, {}, {}
    for f in sorted(Path(folder).glob('*.json')):
        if f.stem == 'index' or f.stem in APART:
            continue
        p = read(f)
        name = p['dataset']
        kinds.append(name)
        asof[name] = p['asOf']
        for z in p['zones']:
            r = dict(zip(p['fields'], z))
            r['kind'] = name
            r['poly'] = Polygon(decode(r['ring']))
            out.append(r)
        at = {k: i for i, k in enumerate(p['likes']['fields'])}
        likes[name] = {r[at['what']]: [round(r[at['share']] * 100), round(r[at['expected']] * 100)] for r in p['likes']['rows'] if r[at['sure']] and r[at['lift']] >= 1.15}
        said[name] = p['said']
    return out, kinds, likes, said, asof


def nearest(area, ids, shapes, tree, most=1000):
    """the neighbourhoods of the registry it lies over, most of it first, three at most: [[id, 0], …]; else the nearest: [[id, metres between the
    two outlines]], and nothing beyond a kilometre"""
    over = sorted(((area.intersection(shapes[ids[j]]).area, ids[j]) for j in tree.query(area, predicate='intersects')), reverse=True)
    over = [i for a, i in over if a > 0]
    if over:
        return [[i, 0] for i in over[:3]]
    j = tree.nearest(area)
    a, b = shapely.ops.nearest_points(area, shapes[ids[j]])
    m = math.hypot((a.x - b.x) * 111320 * math.cos(math.radians(a.y)), (a.y - b.y) * 110570)
    return [[ids[j], max(10, int(round(m, -1)))]] if m <= most else []


def beside(area, Z, shapes, tree, at):
    """the neighbourhoods of business nearest an outline where none gathers, one of a kind, three at most:
    [[kind, id, shops, how, metres between the two outlines, name, English name], …]"""
    k = math.cos(math.radians(area.centroid.y))
    reach, found, out = CLOSE / 110570, [], {}
    for j in tree.query(area.buffer(reach / k)):
        a, b = shapely.ops.nearest_points(area, shapes[j])
        m = math.hypot((a.x - b.x) * 111320 * k, (a.y - b.y) * 110570)
        if m <= CLOSE:
            found.append((int(round(m, -1)), -Z[j]['shops'], Z[j]['id'], j))
    for m, _, _, j in sorted(found):
        z = Z[j]
        out.setdefault(z['kind'], [at[z['kind']], z['id'], z['shops'], z['how'], m, z['name'], z['nameEn']])
    return list(out.values())[:3]


def anchors(zs):
    """the named places its neighbourhoods stand with: those that most of them name, two of a sort at most"""
    n, best = collections.Counter(), {}
    for z in zs:
        for kind, th, en, m in z['anchors']:
            n[(kind, th)] += z['shops']
            best[(kind, th)] = (en, min(m, best.get((kind, th), ('', 1e9))[1]))
    out, sort = [], collections.Counter()
    for (kind, th), _ in sorted(n.items(), key=lambda t: (-t[1], best[t[0]][1], t[0])):
        if sort[kind] < 2 and len(out) < 6:
            sort[kind] += 1
            out.append([kind, th, best[(kind, th)][0]])
    return out


# English for the names whose source has none and that name a place on this page: the operator's or the institution's own
# spelling, with the area's official one. Like every name of a place outside the registry, a draft.
ENGLISH = {'BigC บางพลี': 'Big C Bang Phli', 'BigC เพชรเกษม 2': 'Big C Phetkasem 2', 'BigC เพชรเกษมหลักสอง': 'Big C Phetkasem Lak Song', 'BigC นครปฐม': 'Big C Nakhon Pathom',
           'BigC ลำลูกกาคลอง 5': 'Big C Lam Luk Ka Khlong 5', 'BigC รังสิตคลอง 6': 'Big C Rangsit Khlong 6', 'โลตัส ปากช่อง': "Lotus's Pak Chong", 'แม็คโคร จรัญสนิทวงศ์': 'Makro Charan Sanitwong',
           'มหาวิทยาลัยราชภัฏจันทรเกษม': 'Chandrakasem Rajabhat University', 'โรงพยาบาลลาดกระบังกรุงเทพมหานคร': 'Lat Krabang Hospital', 'โรงพยาบาลสมิติเวช': 'Samitivej Hospital',
           'โรงพยาบาลเวชธานี': 'Vejthani Hospital', 'โรงพยาบาลธรรมศาสตร์เฉลิมพระเกียรติ': 'Thammasat University Hospital'}


def called(zs, area, taken):
    """What the place is named after: a station, a centre, a market, a university or a hospital that enough of its shops stand by, else the
    name of its largest neighbourhood (a road or a subdistrict). Every name is a draft: {name, nameEn, by}"""
    total, n = sum(z['shops'] for z in zs), collections.Counter()
    for z in zs:
        for kind, th, en, _ in z['anchors']:
            n[(kind, th, en)] += z['shops']
    order = ['station', 'centre', 'market', 'university', 'hospital'] if area >= WIDE else ['centre', 'market', 'station', 'university', 'hospital']
    for want in order:
        for (kind, th, en), k in n.most_common():
            if kind == want and k >= KNOWN * total and th.lower() not in GENERIC and not (kind == 'station' and th in taken):
                return {'name': f'รอบสถานี{th}' if kind == 'station' else f'รอบ{th}' if 'ก' <= th[0] <= '๛' else f'รอบ {th}',
                        'nameEn': f'Around {en or ENGLISH.get(th) or th}{" station" if kind == "station" else ""}', 'by': kind[0]}
    return {'name': zs[0]['name'], 'nameEn': zs[0]['nameEn'] or ENGLISH.get(zs[0]['name'], ''), 'by': zs[0]['by']}


def soon(zs):
    out = []
    for z in zs:
        for s in z['soon']:
            if s not in out:
                out.append(s)
    return out[:3]


def one_place(zs):
    """the centre or the market that holds nearly all of the shops, or None"""
    total = sum(z['shops'] for z in zs)
    n = collections.Counter()
    for z in zs:
        for kind, th, en, m in z['anchors']:
            if kind == 'centre' and z['inCentre'] >= 50:
                n[(kind, th, en)] += z['shops'] * z['inCentre'] / 100
            if kind == 'market' and z['how'] == 'market' and m <= 60 and z['span'] <= 150:
                n[(kind, th, en)] += z['shops']
    if not n:
        return None
    who, k = n.most_common(1)[0]
    return [who[0], who[1], who[2]] if k >= ONE * total else None


def build(a):
    rows = read(ROOT / 'data/neighborhoods.json')['rows']
    shapes = {str(f['properties']['id']): shape(f['geometry']).buffer(0) for f in read(ROOT / 'data/boundaries.geojson')['features']}
    Z, kinds, likes, said, asof = zones_of(a.zones or Path(a.admin) / 'data/market/zones')
    index = read(Path(a.admin) / 'data/market/index.json')
    at = {k: i for i, k in enumerate(kinds)}
    ids = [r['id'] for r in rows if r['id'] in shapes]
    tree = STRtree([shapes[i] for i in ids])
    met, free = collections.defaultdict(list), []
    drawn = [z['poly'] for z in Z]
    every = STRtree(drawn)
    for z in Z:
        most = 0
        for j in tree.query(z['poly']):
            both = z['poly'].intersection(shapes[ids[j]]).area
            inside = both / z['poly'].area
            most = max(most, inside)
            if inside >= MEETS or both / shapes[ids[j]].area >= MEETS:
                met[ids[j]].append(z)
        if most < OUTSIDE:
            free.append(z)
    districts = {}
    for i in ids:
        zs = {}
        for z in sorted(met.get(i, []), key=lambda z: (-z['shops'], z['id'])):
            zs.setdefault(z['kind'], z)                                             # two neighbourhoods of a kind in one outline: the larger
        zs = sorted(zs.values(), key=lambda z: (-z['shops'], z['kind']))
        h = ROOT / f'data/hood/{i}.json'
        o = (read(h).get('places') or {}).get('centres-opened') if h.exists() else None
        years = sorted(int(y) for y, n in (o or {}).get('y', {}).items() if n)
        entry = {}
        if zs:
            entry = {'k': [[at[z['kind']], z['id'], z['shops'], z['how']] for z in zs], 'a': anchors(zs), 'c': zs[0]['change'], 's': soon(zs)}
        else:
            near = beside(shapes[i], Z, drawn, every, at)
            if near:
                entry = {'n': near}
        if years:
            entry['o'] = [years[0], years[-1], o['known'], o['of']]
        if entry:
            districts[i] = entry
    # the places outside: neighbourhoods of different kinds that overlap are one place
    polys = [z['poly'] for z in free]
    t = STRtree(polys)
    par = list(range(len(free)))

    def find(x):
        while par[x] != x:
            par[x] = par[par[x]]
            x = par[x]
        return x
    for x in range(len(free)):
        for y in t.query(polys[x], predicate='intersects'):
            if y > x and polys[x].intersection(polys[int(y)]).area > 0.1 * min(polys[x].area, polys[int(y)].area):
                par[find(x)] = find(int(y))
    groups = collections.defaultdict(list)
    for x in range(len(free)):
        groups[find(x)].append(free[x])
    taken = collections.defaultdict(set)
    for r in rows:
        taken[r['province']].update([r['name'], *(r.get('aliases') or [])])
    outside = []
    for g in groups.values():
        n = {z['kind'] for z in g}
        if len(n) < LEAST:
            continue
        g.sort(key=lambda z: (-z['shops'], z['id']))
        big = g[0]
        area = shapely.union_all([z['poly'] for z in g])
        if area.geom_type != 'Polygon':
            area = max(area.geoms, key=lambda q: q.area)
        area = Polygon(area.exterior).simplify(0.00002)
        zs = {}
        for z in g:
            zs.setdefault(z['kind'], z)
        zs = sorted(zs.values(), key=lambda z: (-z['shops'], z['kind']))
        one = one_place(g)
        name = {'name': one[1], 'nameEn': one[2] or ENGLISH.get(one[1], ''), 'by': one[0][0]} if one else called(g, km2(area), taken[big['province']])
        outside.append({'id': big['id'], **name, 'one': one[0] if one else '',
                        'province': big['province'], 'district': big['district'], 'lon': big['lon'], 'lat': big['lat'], 'km2': round(km2(area), 3),
                        'k': [[at[z['kind']], z['id'], z['shops'], z['how']] for z in zs], 'a': anchors(g), 'p': big['people'], 'c': big['change'], 's': soon(g), 'near': nearest(area, ids, shapes, tree), 'ring': encode(list(area.exterior.coords)[:-1])})
    outside.sort(key=lambda g: (-len(g['k']), -sum(k[2] for k in g['k']), g['id']))
    # a province where no neighbourhood holds a gathering and no place outside has three kinds: the largest gathering of each kind there
    has = {g['province'] for g in outside} | {r['province'] for r in rows if districts.get(r['id'], {}).get('k')}
    alone = {}
    for p in sorted({r['province'] for r in rows} - has):
        first = {}
        for z in sorted((z for z in Z if z['province'] == p), key=lambda z: (-z['shops'], z['id'])):
            first.setdefault(z['kind'], z)
        alone[p] = [[at[z['kind']], z['id'], z['shops'], z['how'], None, z['name'], z['nameEn']] for z in first.values()]
    want = {k: sorted({h for e in [*districts.values(), *outside] for i, _, _, h in e.get('k', []) if kinds[i] == k}) for k in kinds}
    return {'schema': SCHEMA, 'builtOn': a.on, 'kinds': kinds, 'names': {k: [index['datasets'][k]['th'], index['datasets'][k]['en']] for k in kinds}, 'asOf': asof, 'month': index['month'], 'rules': {'meets': MEETS, 'outside': OUTSIDE, 'least': LEAST, 'one': ONE},
            'likes': {k: {w: likes[k][w] for w in want[k] if w in likes[k]} for k in kinds}, 'said': {k: said[k] for k in kinds}, 'districts': districts, 'outside': outside, 'alone': alone}


def main():
    p = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    p.add_argument('--admin', default=str(ROOT.parent / 'administrativearea'))
    p.add_argument('--zones')
    p.add_argument('--out', default=str(ROOT / 'data/gatherings.json'))
    p.add_argument('--on', default='2026-12-31')
    p.add_argument('--check', action='store_true')
    a = p.parse_args()
    d = build(a)
    text = json.dumps(d, ensure_ascii=False, separators=(',', ':')) + '\n'
    if a.check:
        same = Path(a.out).exists() and Path(a.out).read_text(encoding='utf-8') == text
        print('gatherings', 'as published' if same else 'differ')
        sys.exit(0 if same else 1)
    Path(a.out).write_text(text, encoding='utf-8')
    n = [len(e.get('k', [])) for e in d['districts'].values()]
    print(f"{sum(1 for x in n if x)} neighbourhoods of the registry with a gathering, {sum(1 for x in n if x >= 3)} with three kinds or more · {len(d['outside'])} places outside, {sum(1 for g in d['outside'] if g['one'])} of them one centre or market · {len(text.encode()) // 1000} KB")


if __name__ == '__main__':
    main()
