#!/usr/bin/env python3
"""CityMETER · Commercial District — a name follows its place when an area's code moves (0.25.0, DATA_METHOD.md §33).

    python3 -I scripts/carry-area-names.py --was <data/areas.json of the release before> --now <data/areas.json built without the carried names>
        [--names amendments/area-names-2027-01-01.json] [--on YYYY-MM-DD] [--check]

The code of an area says where its densest place stands, so a round that gives more shops a point can move it. An area without a name of its
own takes the name of the earlier area whose ground it shares most — half or more of the smaller of the two — when that one is listed no
more. The entry says which code it came from (`was`). An area that is new keeps its draft until somebody looks its name up.
"""
import argparse
import json
import math
import sys
from pathlib import Path

from shapely.geometry import Polygon

ROOT = Path(__file__).resolve().parent.parent
SHARE = 0.5


def ground(text):
    """An encoded polyline ([lat, lon], steps of 0.00001 degree) as a polygon in metres."""
    at, out, lat, lon = 0, [], 0, 0
    while at < len(text):
        pair = []
        for _ in range(2):
            shift = value = 0
            while True:
                b = ord(text[at]) - 63
                at += 1
                value |= (b & 31) << shift
                shift += 5
                if b < 32:
                    break
            pair.append(~(value >> 1) if value & 1 else value >> 1)
        lat, lon = lat + pair[0], lon + pair[1]
        out.append((lon / 1e5 * 111320 * math.cos(math.radians(lat / 1e5)), lat / 1e5 * 110574))
    return Polygon(out).buffer(0)


def areas(path):
    d = json.loads(Path(path).read_text(encoding='utf-8'))
    F = {f: i for i, f in enumerate(d['fields'])}
    rows = [r for v in d['parts'].values() for r in v] + list(d['outside'])
    return {r[F['id']]: {'name': r[F['name']], 'how': r[F['how']], 'ground': ground(r[F['ring']])} for r in rows}


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--was', required=True)
    ap.add_argument('--now', required=True)
    ap.add_argument('--names', default=str(ROOT / 'amendments/area-names-2027-01-01.json'))
    ap.add_argument('--on', default='2027-01-01')
    ap.add_argument('--check', action='store_true')
    a = ap.parse_args()
    was, now, doc = areas(a.was), areas(a.now), json.loads(Path(a.names).read_text(encoding='utf-8'))
    gone, taken, carried = {k: v for k, v in was.items() if k not in now and k in doc['names']}, set(), {}
    pairs = []
    for k, v in now.items():
        if k in doc['names']:
            continue
        for q, w in gone.items():
            both = v['ground'].intersection(w['ground']).area
            share = both / min(v['ground'].area, w['ground'].area)
            if share >= SHARE:
                pairs.append((share, k, q))
    for share, k, q in sorted(pairs, key=lambda x: (-x[0], x[1], x[2])):
        if k in carried or q in taken:
            continue
        taken.add(q)
        carried[k] = {**doc['names'][q], 'was': q, 'carriedOn': a.on}
    print(f'{len(now)} areas · {len(carried)} names follow their place · {len([k for k in now if k not in doc["names"] and k not in carried])} without a looked-up name')
    if a.check:
        sys.exit(1 if carried else 0)
    doc['names'].update(carried)
    doc['names'] = dict(sorted(doc['names'].items()))
    Path(a.names).write_text(json.dumps(doc, ensure_ascii=False, indent=0) + '\n', encoding='utf-8')
    for k, v in carried.items():
        print('  ', v['was'], '→', k, v['name'])


if __name__ == '__main__':
    main()
