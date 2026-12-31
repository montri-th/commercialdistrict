#!/usr/bin/env python3
"""CityMETER · Commercial District — take in neighbourhoods the owner admitted after a data build, with outlines of their own
(0.23.0, DATA_METHOD.md §31), and leave every neighbourhood of that build as it was.

    python3 -I scripts/admit-outlines.py --outlines amendments/gathering-outlines-2026-12-31.geojson --sources <folder of the
        18 pinned demo files, as scripts/build-around.py reads them> [--repo .] [--out data] [--read-on YYYY-MM-DD]
        [--registry-sha256 <SHA-256 of the registry export that holds the new rows>] [--built-on YYYY-MM-DD]
        [--registry-points <folder: the points of the counted-only datasets that can be made again>] [--self-test]

What it does
  * each new outline is drawn as it is given; its records are counted inside it from the very files, commits and SHA-256
    data/neighborhoods.json pins for the datasets with a demo, by the demo's own reader (scripts/build-data.py#extract),
    so a figure of a new neighbourhood can be read beside one of the build;
  * a counted-only dataset is counted when its points are at hand (park and temple: made again from the same OpenStreetMap
    extract by scripts/build-parks.py and scripts/build-worship.py, as many as the build placed); the others (bank, optical …
    arts: private points of 28–29 Nov 2026) are not counted in a new neighbourhood: it has no key for them and names them in
    `later` (counted for every neighbourhood in the next round) — neither 0 nor out of scope;
  * the counts of every earlier neighbourhood stay as they are; the ranks, highlights and pairs, which compare all of them,
    are worked out again by the rules of the data build with the new ones among the peers;
  * a code the registry held without an outline leaves the pending names when it is opened;
  * data/hood/<id>.json of each new neighbourhood gets its records; the other parts come from their own builders.
"""
import argparse, collections, hashlib, importlib.util, json, os, sys
from datetime import date

import shapely
from shapely.geometry import shape, Point
from shapely.prepared import prep
from shapely.strtree import STRtree

KIND = 'gathering'


def load_module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def source_path(folder, ds_id):
    return os.path.join(folder, {'industrialestate': 'industrialestate_dir/estates.json', 'housingestate': 'housingestate_dir/records.json'}.get(ds_id, f'{ds_id}.json'))


def comparisons(bd, datasets, rows):
    """rank, count rank, highlights and pairs of every row, by the rules of scripts/build-data.py (the same constants and code paths)"""
    n = range(len(rows))
    peer = [r.get('peer') is not False for r in rows]
    cnt = {d['id']: [r['c'].get(d['id']) for r in rows] for d in datasets}
    km2 = [r['areaM2'] / 1e6 for r in rows]
    rank, crank, peers, rare = {}, {}, {}, {}
    for d in datasets:
        C = cnt[d['id']]
        cov = [i for i in n if C[i] is not None and peer[i]]
        elig = [i for i in cov if C[i] >= bd.MIN_COUNT]
        rank[d['id']] = bd.share_rank(elig, lambda i: C[i] / km2[i])
        crank[d['id']] = bd.share_rank(cov, lambda i: C[i])
        peers[d['id']] = len(elig)
        withany = sum(1 for i in cov if C[i] > 0)
        rare[d['id']] = (withany, len(cov))
        d['peers'] = {'covered': len(cov), 'withAny': withany, 'ranked': len(elig)}
    pairs = []
    for x in range(len(datasets)):
        for y in range(x + 1, len(datasets)):
            A, B = datasets[x]['id'], datasets[y]['id']
            idx = [i for i in n if peer[i] and cnt[A][i] is not None and cnt[B][i] is not None]
            both = sum(1 for i in idx if cnt[A][i] > 0 and cnt[B][i] > 0)
            if len(idx) < 30 or both < bd.PAIR_MIN_BOTH:
                continue
            rho = bd.spearman([cnt[A][i] / km2[i] for i in idx], [cnt[B][i] / km2[i] for i in idx])
            pairs.append({'a': A, 'b': B, 'rho': round(rho, 2), 'n': len(idx), 'both': both})
    pairs.sort(key=lambda p: -p['rho'])
    strong = {(p['a'], p['b']) for p in pairs if p['rho'] >= bd.PAIR_MIN_RHO}
    for i, r in enumerate(rows):
        rk, hl = {}, []
        for d in datasets:
            k = d['id']
            c = cnt[k][i]
            if c is None or not peer[i]:
                continue
            ci, covn = crank[k].get(i), rare[k][1]
            entry = [ci or 0, covn]
            if i in rank[k]:
                entry += [rank[k][i], peers[k]]
            if not c:
                continue
            rk[k] = entry
            if d.get('aggregate') and d['records'] and d['located'] / d['records'] < 0.9:
                continue
            share, withany, cands = (c / d['located'] if d['located'] else 0), rare[k][0], []
            if share >= bd.NATIONAL_SHARE:
                cands.append({'k': 'share', 'v': round(share, 4), 'p': 0.95 + min(share, 0.05)})
            if c >= bd.MIN_COUNT and covn:
                cands.append({'k': 'count', 'v': ci, 'of': covn, 'p': 1 - (ci - 1) / covn})
            if i in rank[k] and peers[k] >= bd.MIN_PEERS:
                rr = rank[k][i]
                cands.append({'k': 'density', 'v': rr, 'of': peers[k], 'p': 1 - (rr - 1) / peers[k]})
            if covn and withany / covn <= bd.RARE_SHARE:
                cands.append({'k': 'rare', 'v': withany, 'of': covn, 'p': 1 - withany / covn})
            if cands:
                b = max(cands, key=lambda q: q['p'])
                if b['p'] >= bd.STRENGTH_MIN:
                    hl.append({'d': k, **b, '_sh': share})
        hls = sorted(hl, key=lambda h: (-round(h['p'], 3), -h['_sh']))[:bd.MAX_HIGHLIGHTS]
        best = [h['d'] for h in hls]
        r['r'] = rk
        r['hl'] = [{**{k: v for k, v in h.items() if k not in ('p', '_sh')}, 'p': round(h['p'], 3)} for h in hls]
        r['pairs'] = [[a_, b_] for a_ in best for b_ in best if (a_, b_) in strong]
    return pairs


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    for name, default in (('--repo', '.'), ('--outlines', None), ('--sources', None), ('--out', None), ('--read-on', '2026-12-31'), ('--registry-sha256', ''), ('--registry-points', ''), ('--built-on', date.today().isoformat())):
        ap.add_argument(name, default=default, required=default is None and name in ('--outlines', '--sources'))
    ap.add_argument('--self-test', action='store_true', help='work the comparisons of the release out again and count its own outlines: nothing is written')
    a = ap.parse_args()
    repo = os.path.abspath(a.repo)
    out = os.path.abspath(a.out or os.path.join(repo, 'data'))
    bd = load_module('build_data', os.path.join(repo, 'scripts', 'build-data.py'))
    read = lambda *p: json.load(open(os.path.join(repo, *p), encoding='utf-8'))
    nb, disp = read('data', 'neighborhoods.json'), read('data', 'boundaries.geojson')
    rows, datasets, meta = nb['rows'], nb['datasets'], nb['meta']
    di_of = {d['id']: k for k, d in enumerate(datasets)}
    core = [d for d in datasets if not d.get('aggregate')]
    points = {}
    for d in datasets:
        path = os.path.join(a.registry_points, d['id'] + '.json') if d.get('aggregate') and a.registry_points else ''
        if path and os.path.exists(path):
            R = json.load(open(path, encoding='utf-8'))
            if R['meta']['records'] != d['records'] or len(R['points']) != d['located'] or R['meta'].get('osmSha256') != d['source']['sha256']:
                sys.exit(f"{d['id']}: {path} is not what data/neighborhoods.json was counted from")
            points[d['id']] = R
    later = [d['id'] for d in datasets if d.get('aggregate') and d['id'] not in points]
    if a.self_test:
        old = json.loads(json.dumps({'rows': rows, 'pairs': nb['pairs'], 'peers': [d['peers'] for d in datasets]}))
        pairs = comparisons(bd, datasets, rows)
        same = sum(1 for x, y in zip(old['rows'], rows) if x == y)
        print(f"comparisons: {same} of {len(rows)} rows equal · pairs equal {pairs == old['pairs']} · peers equal {[d['peers'] for d in datasets] == old['peers']}")
        new = [{'id': f['properties']['id'], 'geometry': f['geometry']} for f in disp['features']]
    else:
        fc = json.load(open(a.outlines, encoding='utf-8'))
        new = [{'id': f['properties']['canonical_id'], 'geometry': f['geometry'], 'p': f['properties']} for f in fc['features']]
        have, held = {r['id'] for r in rows}, {p['id'] for p in nb['pending']}
        for x in new:
            if x['id'] in have or (x['id'] in held) != bool(x['p']['opened_held_code']):
                sys.exit(f"{x['id']}: already drawn, or held and not said to be opened")
    polys = [shape(x['geometry']) for x in new]
    for x, g in zip(new, polys):
        if not g.is_valid:
            sys.exit(f"{x['id']}: invalid outline")
    prov = read('data', 'provinces.geojson')['features']
    # ---- the records inside each new outline, dataset by dataset, from the pinned files
    ready, tree = [prep(p) for p in polys], STRtree(polys)
    got = [{'c': {}, 'm': {}, 's': {}, 'rec': []} for _ in new]
    for d in core:
        path = source_path(a.sources, d['id'])
        if bd.sha256_file(path) != d['source']['sha256']:
            sys.exit(f"{d['id']}: {path} is not the file data/neighborhoods.json pins")
        scope, sub, measure, _dates, pts = bd.extract(d['id'], path)
        if scope['records'] != d['records'] or len(pts) != d['located']:
            sys.exit(f"{d['id']}: read {scope['records']} / {len(pts)}, the data says {d['records']} / {d['located']}")
        nsub, di = max(1, len(sub)), di_of[d['id']]
        tally = [[0, [0] * nsub, 0.0, 0] for _ in new]
        geom = shapely.points([p[0] for p in pts], [p[1] for p in pts])
        inp, inq = tree.query(geom, predicate='intersects')
        first = {}
        for i, k in sorted(zip(inp.tolist(), inq.tolist())):   # an edge point belongs to the first outline
            first.setdefault(i, k)
        for i, k in first.items():
            lon, lat, sg, mv, key, nm, nm_en, sub_ = pts[i]
            s = sg if isinstance(sg, int) and 0 <= sg < nsub else nsub - 1
            t = tally[k]
            t[0] += 1; t[1][s] += 1
            if mv is not None:
                t[2] += mv; t[3] += 1
            got[k]['rec'].append([di, round(lon, 6), round(lat, 6), s, str(key), nm, nm_en if nm_en != nm else '', round(mv) if mv is not None else None, sub_])
        for k, x in enumerate(new):
            pr = x['p']['province'] if 'p' in x else rows[k]['province']
            if pr not in d['byProvince']:
                continue   # the dataset does not cover the province: no key at all
            n, sb, ms, mk = tally[k]
            got[k]['c'][d['id']] = n
            if n and measure and mk:
                got[k]['m'][d['id']] = [round(ms), mk]
            if n:
                got[k]['s'][d['id']] = sb
    for d in datasets:
        if d['id'] not in points:
            continue
        nsub = max(1, len(d['subgroups']))
        P = points[d['id']]['points']
        tally = [[0, [0] * nsub] for _ in new]
        inp, inq = tree.query(shapely.points([x[0] for x in P], [x[1] for x in P]), predicate='intersects')
        first = {}
        for i, k in sorted(zip(inp.tolist(), inq.tolist())):
            first.setdefault(i, k)
        for i, k in first.items():
            g = P[i][2]
            tally[k][0] += 1
            tally[k][1][g if isinstance(g, int) and 0 <= g < nsub else nsub - 1] += 1
        for k, x in enumerate(new):
            if (x['p']['province'] if 'p' in x else rows[k]['province']) in d['byProvince']:
                got[k]['c'][d['id']] = tally[k][0]
                if tally[k][0]:
                    got[k]['s'][d['id']] = tally[k][1]
    if a.self_test:
        by = {r['id']: r for r in rows}
        cells = same = 0
        worst = collections.Counter()
        for x, g in zip(new, got):
            r = by[x['id']]
            for k, v in g['c'].items():
                cells += 1
                same += v == r['c'].get(k)
                worst[k] += abs(v - (r['c'].get(k) or 0))
        print(f'counts on the drawn outlines: {same} of {cells} cells equal the release (the build counted on the delivered ones) · records that move: {dict(worst.most_common(6))}')
        return
    # ---- the new rows
    p_of = {p['id']: p for p in nb['pending']}
    added = []
    for x, g, poly in zip(new, got, polys):
        p = x['p']
        was = p_of.get(x['id']) or {}
        al = sorted((set(p['other_names_th']) | set(was.get('aliases') or []) | ({p['local_name_th']} if p.get('local_name_th') else set())) - {p['name_th']})
        row = {'id': x['id'], 'name': p['name_th'], 'province': p['province'], 'areaM2': p['area_m2'], 'ref': p['reference_point'],
               'bbox': [round(v, 6) for v in poly.bounds], 'nameStatus': 'draft_pending_local_name_validation', 'fieldVerified': False,
               'aliases': al, 'roles': p['roles'], 'kind': KIND, 'c': {d['id']: g['c'][d['id']] for d in datasets if d['id'] in g['c']},
               'm': g['m'], 's': g['s'], 'r': {}, 'hl': [], 'pairs': [], 'added': True, 'later': later,
               'gathering': {'on': p['admitted_on'], 'kinds': p['kinds'], **({'opened': True} if p['opened_held_code'] else {}), **({'partOf': p['part_of']} if p['part_of'] else {}),
                             **({'pieces': p['pieces']} if p['pieces'] > 1 else {}), **({'places': p['places']} if p.get('places') else {})}}
        if p.get('local_name_th'):
            row['local'] = p['local_name_th']
        if was.get('lodging'):                                      # what the lodging screen measured round the code stays with it, as in a data build
            row['lodging'] = was['lodging']
        if not poly.covers(Point(*p['reference_point'])):
            sys.exit(f"{x['id']}: the reference point is outside the outline")
        added.append(row)
    rows += added
    opened = {x['id'] for x in new if x['p']['opened_held_code']}
    # a code of the two screens that waited for an outline and has one now leaves their counts of codes without one
    by_screen = collections.Counter(p.get('screen') for p in nb['pending'] if p['id'] in opened)
    nb['pending'] = [p for p in nb['pending'] if p['id'] not in opened]
    for d in core + [d for d in datasets if d['id'] in points]:
        n = [r['c'].get(d['id'], 0) for r in added]
        d['inside'] += sum(n)
        d['neighbourhoodsWith'] += sum(1 for v in n if v)
    nb['pairs'] = comparisons(bd, datasets, rows)
    T = meta['totals']
    if by_screen['lodging']:
        T['lodgingUndrawn'] -= by_screen['lodging']
    if by_screen['commercial']:
        T['screenUndrawn'] -= by_screen['commercial']
        meta['screen']['undrawn'] -= by_screen['commercial']
        meta['screen']['drawnByGathering'] = meta['screen'].get('drawnByGathering', 0) + by_screen['commercial']
    T.update({'outlined': len(rows), 'held': T['held'] - len(opened), 'added': T['added'] + len(added), 'codes': T['codes'] + len(added) - len(opened), 'principal': T['principal'] + len(added) - len(opened),
              'areaKm2': round(sum(r['areaM2'] for r in rows) / 1e6, 2), 'provinces': len({r['province'] for r in rows}), 'insidePoints': T['insidePoints'] + sum(len(g['rec']) for g in got),
              'gatheringDrawn': T.get('gatheringDrawn', 0) + len(added), 'gatheringOpened': T.get('gatheringOpened', 0) + len(opened)})
    if T['outlined'] + T['held'] != T['principal']:
        sys.exit(f'totals do not add up: {T}')
    meta['registry'] = {**meta['registry'], 'principal': T['principal'], 'gathering': {'readOn': a.read_on, **({'exportSha256': a.registry_sha256} if a.registry_sha256 else {})}}
    meta['builtOn'] = a.built_on
    was, batch = meta.get('gathering') or {}, {'on': a.read_on, 'admitted': len(added), 'opened': len(opened), 'file': 'amendments/' + os.path.basename(a.outlines), 'sha256': bd.sha256_file(a.outlines)}
    batches = (was.get('batches') or ([{k: was[k] for k in batch}] if was else [])) + [batch]
    meta['gathering'] = {'on': a.read_on, 'admitted': sum(b['admitted'] for b in batches), 'opened': sum(b['opened'] for b in batches), 'batches': batches, 'countsOf': '2026-11-29',
                         'later': later, 'note': "places outside every outline of the registry where business gathers (at least three kinds of neighbourhoods, data/gatherings.json; or twenty places and a name people use, DATA_METHOD.md §33), "
                                                 "admitted at the owner's request; counted on the pinned files of the data build of 2026-11-29; the datasets named in `later` are counted with every neighbourhood in the next round"}
    # ---- the outlines the map draws: the release's, then the new ones as they were given
    disp['features'] += [{'type': 'Feature', 'properties': {'id': x['id'], 'kind': KIND}, 'geometry': x['geometry']} for x in new]
    disp['metadata']['features'] = len(disp['features'])
    chk = bd.check_display(disp)
    if chk['invalid'] or chk['pairsOver001m2']:
        sys.exit(f'the display outlines are not clean: {chk}')
    disp['metadata']['check'] = chk
    disp['metadata']['gathering'] = {'features': meta['gathering']['admitted'], 'files': [b['file'] for b in batches], 'note': 'kind=gathering: drawn and counted on the same line, never simplified'}
    def dump(name, obj):
        path = os.path.join(out, name)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, 'w', encoding='utf-8') as f:
            json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
        return {'file': name, 'bytes': os.path.getsize(path), 'sha256': bd.sha256_file(path)}
    files = [dump('neighborhoods.json', nb), dump('boundaries.geojson', disp)]
    for x, g in zip(new, got):
        dump(f"records/{x['id']}.json", {'id': x['id'], 'fields': meta['records']['fields'], 'rows': sorted(g['rec'], key=lambda r: (r[0], r[5], r[4]))})
    rep = read('data', 'build-report.json')
    rep['builtOn'], rep['totals'], rep['pairs'] = a.built_on, T, nb['pairs'][:20]
    rep['files'] = files + [f for f in rep['files'] if f['file'] not in ('neighborhoods.json', 'boundaries.geojson')]
    rep['datasets'] = [{k: d[k] for k in ('id', 'records', 'located', 'inside', 'neighbourhoodsWith', 'peers')} for d in datasets]
    dump('build-report.json', rep)
    print(json.dumps({'neighbourhoods': len(rows), 'new': len(added), 'opened': len(opened), 'records inside the new': sum(len(g['rec']) for g in got), 'totals': T, 'display': chk}, ensure_ascii=False))


if __name__ == '__main__':
    main()
