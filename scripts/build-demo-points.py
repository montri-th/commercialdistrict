#!/usr/bin/env python3
"""CityMETER · Commercial District — the points of a demo that publishes them packed for its own map only (0.25.0, DATA_METHOD.md §20).

    python3 -I scripts/build-demo-points.py --records <folder written by CityMETER · Administrative Area's scripts/market/records.mjs>
        --optical <clone of montri-th/opticalshops> --out <private folder> --built-on YYYY-MM-DD

CityMETER · Optical Shops draws its shops from packed points and keeps them out of every shared layer, so this page counts them and
shows none: the same private form scripts/build-registry-points.py gives a register without a demo ({meta, groups, points, unplaced}),
read by scripts/build-data.py --registry-points. The rule is the demo's own: the listings its page counts.
"""
import argparse, hashlib, json, os, subprocess
from collections import Counter

KINDS = [('optical_network', 'เครือร้านแว่น', 'Optical chains'), ('regional_independent', 'ร้านแว่นท้องถิ่นหลายสาขา', 'Local shops with several branches'),
         ('specialist_boutique', 'บูติกและศูนย์สายตา', 'Boutiques and vision centres'), ('sunglasses_fashion', 'แว่นกันแดด', 'Sunglasses'),
         ('independent_discovered', 'ร้านแว่นอิสระ', 'Independent shops'), ('additional_source_listed', 'ร้านจากรายชื่ออื่น', 'Shops of other lists')]


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    for k in ('--records', '--optical', '--out', '--built-on'):
        ap.add_argument(k, required=True)
    a = ap.parse_args()
    file = os.path.join(a.optical, 'data', 'optical.json')
    raw = open(file, 'rb').read()
    meta = json.loads(raw)['meta']
    cols = json.load(open(os.path.join(a.records, 'opticalshops.json'), encoding='utf-8'))['cols']
    rows = [dict(zip(cols, v)) for v in zip(*cols.values())]
    counted = [r for r in rows if r['on']]
    if len(counted) != meta['listed']:
        raise SystemExit(f"{len(counted)} rows counted, the demo says {meta['listed']}")
    at = {k: i for i, (k, _, _) in enumerate(KINDS)}
    points, rest = [], Counter()
    for r in counted:
        if r['lon'] is None:
            rest[r['p']] += 1
        else:
            points.append([round(r['lon'], 6), round(r['lat'], 6), at[r['kind']], hashlib.sha256(f"optical:{r['id']}".encode()).hexdigest()[:16], 'demo'])
    git = lambda *q: subprocess.run(['git', '-C', a.optical, *q], capture_output=True, text=True, check=True).stdout.strip()
    out = {'meta': {'id': 'optical', 'registry': 'research.TH.optical', 'tab': '02_STORES', 'path': 'opticalshops', 'th': 'ร้านแว่นตา', 'en': 'Optical shops', 'group': 'Location',
                    'unit': ['ร้าน', 'shops'], 'ruleTh': 'นับหนึ่งรายการต่อที่ตั้งร้านแว่นที่แหล่งยังระบุและรู้จังหวัด ไม่นับแถวที่ซ้ำที่ตั้งเดียวกัน',
                    'ruleEn': 'one count for each site of an optical shop that a source still lists, in a known province; a row that repeats a site is not counted',
                    'countRule': 'demo', 'exportSha256': hashlib.sha256(raw).hexdigest(), 'builtOn': a.built_on, 'asOf': meta['asOf'],
                    'demo': {'repo': 'montri-th/opticalshops', 'file': 'data/optical.json', 'commit': git('rev-parse', 'HEAD'), 'committed': git('show', '-s', '--format=%cI', 'HEAD')},
                    'records': len(counted), 'placed': len(points), 'placedBy': {'demo': len(points)}},
           'groups': [{'id': k, 'th': th, 'en': en} for k, th, en in KINDS], 'points': points, 'unplaced': dict(rest)}
    os.makedirs(a.out, exist_ok=True)
    with open(os.path.join(a.out, 'optical.json'), 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    print(f"optical {len(counted)} counted, {len(points)} with a point, {sum(rest.values())} without")


if __name__ == '__main__':
    main()
