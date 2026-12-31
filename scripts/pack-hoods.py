#!/usr/bin/env python3
"""Pack each neighbourhood's four small files into one (0.11.0 · time-series plan TS-39, at the owner's request).

The portal's host counts files per site, and this demo had four per neighbourhood: data/people/<id>.json (who is here),
data/records/<id>.json (the records counted inside), data/logos/<id>.json (their logos) and data/rings/<id>.json (the
400 m and 800 m lines). They now live together in data/hood/<id>.json:

    {"schema": "citymeter-commercialdistrict-hood/1", "id": "<id>",
     "people": {...}, "records": {...}, "logos": {...}, "rings": {...}}

Each member is the former file's JSON, unchanged. The page reads one file per neighbourhood (js/app.js hoodPart).

The build scripts still write the loose files (data/<kind>/<id>.json) and read either form; run this after any of them:

    python3 -I scripts/pack-hoods.py           fold the loose files into the packs, then remove the loose files
    python3 -I scripts/pack-hoods.py --add     (0.23.0) the loose files are of a few neighbourhoods only: every other pack stays
    python3 -I scripts/pack-hoods.py --check   no loose file left, every pack whole, one pack per neighbourhood

A kind written in this build replaces that kind in every pack (an id its writer no longer writes loses that member),
and a pack whose neighbourhood left data/neighborhoods.json is removed. data/people/meta.json stays where it is.
"""
import glob
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KINDS = ('people', 'records', 'logos', 'rings', 'residents', 'places')   # residents: the trend of 0.13.0 · places: TS-101 (0.14.0)
SCHEMA = 'citymeter-commercialdistrict-hood/1'
HOOD = os.path.join(ROOT, 'data', 'hood')


def load(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def dump(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')
    os.replace(tmp, path)


def loose(kind):
    return {os.path.basename(p)[:-5]: p for p in glob.glob(os.path.join(ROOT, 'data', kind, '*.json'))
            if os.path.basename(p) != 'meta.json'}


def packs():
    return {os.path.basename(p)[:-5]: p for p in glob.glob(os.path.join(HOOD, '*.json'))}


def neighbourhoods():
    return {r['id'] for r in load(os.path.join(ROOT, 'data', 'neighborhoods.json'))['rows']}


def pack(add=False):
    parts = {k: loose(k) for k in KINDS}
    have, want = packs(), neighbourhoods()
    written = 0
    for i in sorted(set(have) | {i for k in KINDS for i in parts[k]}):
        if i not in want:
            if any(i in parts[k] for k in KINDS):
                sys.exit(f'{i}: a loose file of a neighbourhood that is not in data/neighborhoods.json')
            os.remove(have[i])
            continue
        old = load(have[i]) if i in have else {}
        new = {'schema': SCHEMA, 'id': i}
        for k in KINDS:
            if parts[k] and not (add and i not in parts[k]):   # this kind was written in this build: it replaces the packs' copies
                if i in parts[k]:
                    new[k] = load(parts[k][i])
            elif k in old:
                new[k] = old[k]
        if new != old:
            dump(os.path.join(HOOD, f'{i}.json'), new)
            written += 1
    removed = 0
    for k in KINDS:
        for p in parts[k].values():
            os.remove(p)
            removed += 1
        d = os.path.join(ROOT, 'data', k)
        if os.path.isdir(d) and not os.listdir(d):
            os.rmdir(d)                        # an empty folder of a kind that now lives in the packs
    print(f'packs: {len(packs())} · written {written} · loose files folded in {removed}')


def check():
    bad = [p for k in KINDS for p in loose(k).values()]
    if bad:
        sys.exit(f'{len(bad)} loose files left, e.g. {os.path.relpath(bad[0], ROOT)}: run scripts/pack-hoods.py')
    have, want = packs(), neighbourhoods()
    if set(have) != want:
        sys.exit(f'packs {len(have)} · neighbourhoods {len(want)} · missing {sorted(want - set(have))[:3]} · extra {sorted(set(have) - want)[:3]}')
    for i, p in have.items():
        h = load(p)
        if h.get('schema') != SCHEMA or h.get('id') != i or any(k not in h for k in KINDS):
            sys.exit(f'{i}: the pack is not whole ({sorted(h)})')
    print(f'packs: {len(have)} whole, no loose files')


if __name__ == '__main__':
    check() if '--check' in sys.argv[1:] else pack('--add' in sys.argv[1:])
