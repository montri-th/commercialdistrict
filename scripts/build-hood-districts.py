#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Commercial District · the district each neighbourhood stands in (time-series plan TS-68), for the population over time
the panel reads from Administrative Area (`<PROVINCE>/D/<district>` in its population packs).

The neighbourhood's reference point (`ref` in data/neighborhoods.json) is placed in the district polygons Shopping Center
publishes (data/districts.geojson: Royal Thai Survey Department district polygons 2019 via OCHA ROAP / HDX and
geoBoundaries, CC BY 3.0 IGO, each carrying the CityMETER production district code). A point inside one district of the
neighbourhood's own province takes that district; a point inside no district of its province (on the shore, a river
mouth) takes the nearest district of the province when it lies within 3 km of it, and the file names those rows; a point
farther out (a small island the 2019 polygons leave out, such as Ko Phi Phi) is not placed, and the panel reads the
province instead — the nearest polygon of an island is not its district (Phi Phi Don is in Mueang Krabi, nearer Ko Lanta). A point inside a district of another
province (a neighbourhood on a provincial border, its outline across both) keeps the neighbourhood's province, takes
the nearest district of it, and the file names the row with the district its point falls in (`border`).

  python3 -I scripts/build-hood-districts.py --districts ../shoppingcenter/data/districts.geojson
  python3 -I scripts/build-hood-districts.py --districts ../shoppingcenter/data/districts.geojson --check

Writes data/hood-districts.json {meta, districts: {code: [th, en]}, map: {neighbourhood id: '<PROVINCE>/D/<code>'},
nearest: [ids placed by distance], border: {id: the district of another province its point falls in}, unplaced: [ids]}; --check rebuilds and compares byte for byte.
"""
import argparse
import hashlib
import json
import subprocess
from pathlib import Path

from shapely.geometry import Point, shape
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'data/hood-districts.json'
NEAREST_KM = 3.0
KM_PER_DEGREE = 111.32  # at the equator; Thailand's latitudes shorten a degree of longitude by under 7 %, enough for a 3 km cut


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--districts', type=Path, required=True)
    ap.add_argument('--check', action='store_true')
    a = ap.parse_args()
    body = a.districts.read_bytes()
    geo = json.loads(body)
    repo = a.districts.resolve().parents[1]
    commit = subprocess.run(['git', '-C', str(repo), 'log', '-1', '--format=%H', '--', 'data/districts.geojson'], capture_output=True, text=True, check=True).stdout.strip()
    polys = [shape(f['geometry']) for f in geo['features']]
    props = [f['properties'] for f in geo['features']]
    tree = STRtree(polys)
    rows = json.loads((ROOT / 'data/neighborhoods.json').read_text('utf-8'))['rows']
    out, nearest, border, unplaced, problems, used = {}, [], {}, [], [], {}
    for r in rows:
        ref = json.loads(r['ref']) if isinstance(r['ref'], str) else r['ref']
        pt = Point(float(ref[0]), float(ref[1]))
        hits = [i for i in tree.query(pt) if polys[i].covers(pt)]
        own = [i for i in hits if props[i]['province'] == r['province']]
        if hits and not own:
            border[r['id']] = f"{props[hits[0]]['province']}/D/{props[hits[0]]['code']}"
        if own:
            i = own[0]
        else:
            same = [i for i, p in enumerate(props) if p['province'] == r['province']]
            if not same:
                problems.append(f"{r['id']}: no district of {r['province']}")
                continue
            i = min(same, key=lambda k: polys[k].distance(pt))
            if polys[i].distance(pt) * KM_PER_DEGREE > NEAREST_KM:
                unplaced.append(r['id'])
                continue
            nearest.append(r['id'])
        p = props[i]
        out[r['id']] = f"{p['province']}/D/{p['code']}"
        used[p['code']] = [p['th'], p['en']]
    if problems:
        for x in problems[:20]:
            print('PROBLEM', x)
        raise SystemExit(f'{len(problems)} problems; nothing written')
    text = json.dumps({
        'meta': {'schema': 'citymeter-hood-districts/1',
                 'source': {'file': f'montri-th/shoppingcenter@{commit[:12]}:data/districts.geojson', 'sha256': hashlib.sha256(body).hexdigest(),
                            'name': geo['metadata']['source']['source'], 'license': geo['metadata']['source']['license']},
                 'method': 'จุดอ้างอิงของย่าน (ref) อยู่ในรูปอำเภอของจังหวัดเดียวกัน · จุดที่ไม่อยู่ในรูปใดของจังหวัด (ริมทะเล ปากแม่น้ำ) ใช้อำเภอที่ใกล้ที่สุดในจังหวัด',
                 'rows': len(out), 'nearest': len(nearest), 'border': len(border), 'unplaced': len(unplaced), 'nearestKm': NEAREST_KM},
        'districts': dict(sorted(used.items())),
        'map': out,
        'nearest': sorted(nearest),
        'border': dict(sorted(border.items())),
        'unplaced': sorted(unplaced),
    }, ensure_ascii=False, separators=(',', ':')) + '\n'
    if a.check:
        if not OUT.exists() or OUT.read_text('utf-8') != text:
            raise SystemExit('data/hood-districts.json differs from a rebuild')
        print(f'OK: {len(out)} neighbourhoods placed · {len(nearest)} by the nearest district · byte for byte')
        return
    OUT.write_text(text, 'utf-8')
    print(f'{len(out)} neighbourhoods placed in {len(used)} districts · {len(nearest)} by the nearest district ({len(border)} on a provincial border) · {len(unplaced)} not placed · {len(text.encode()):,} bytes')


if __name__ == '__main__':
    main()
