#!/usr/bin/env python3
"""
CityMETER · Commercial District — the residents of a neighbourhood by month (0.13.0; time-series plan TS-28, at the owner's
request: a neighbourhood's population over time is the registered population of the subdistricts it draws on, divided by
building floor area, his choice of 17 Dec 2026).

    python3 -I scripts/residents/build-residents-trend.py --repo . --cache <the residents cache> \
        --shares <file from build-residents.py --shares> [--built-on YYYY-MM-DD] [--check]

The same model as «ใครอยู่ตรงนี้»'s คนอยู่ (DATA_METHOD.md §15, variant A of «รอบศูนย์นี้»): each CityMETER Building V4
building takes its subdistrict's register in proportion to its floor area over production's floor area total of the
subdistrict. `build-residents.py --shares` writes, per outline, the part of every subdistrict's floor area that lies
inside it; this script multiplies those parts by each subdistrict's register month by month, January 2013 to the latest
month, with the five measures of Administrative Area's population packs (TS-13): the register's total and the people with
an age in it, 0–14, 15–59, 60 and over, and women aged 15–59.

It is a model, never a count of people living there: the buildings and their floor areas are today's, held fixed over
every month, so a neighbourhood's line moves only as the registers of its subdistricts move — a building that did not
exist yet in 2013 still takes its part then. A month in which any subdistrict the outline draws on has no register is
null, never 0, and the register's total changes its definition in October 2015 (Administrative Area's TOTAL_BREAK): the
page never reads a change across that month.

Reads only the residents cache (the subdistrict answers by URL, as crawl.py keeps them; nothing is fetched) and writes
data/residents/<id>.json for every neighbourhood and data/residents/meta.json; run scripts/pack-hoods.py after it.
"""
import argparse
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SCHEMA = 'citymeter-commercialdistrict-residents-trend/1'
TOTAL_BREAK = '2015-10'
MEASURES = {   # Administrative Area scripts/build-trend.py MEASURES (TS-13), the same reading of a register row
    'population': lambda r: r['tot'],
    'age-0-14': lambda r: sum(r['ms'][:15]) + sum(r['fs'][:15]),
    'age-15-59': lambda r: sum(r['ms'][15:60]) + sum(r['fs'][15:60]),
    'age-60-plus': lambda r: sum(r['ms'][60:]) + sum(r['fs'][60:]),
    'female-15-59': lambda r: sum(r['fs'][15:60]),
}


def args():
    ap = argparse.ArgumentParser()
    ap.add_argument('--repo', default='.')
    ap.add_argument('--cache', default='')
    ap.add_argument('--shares', required=True)
    ap.add_argument('--register', default='', help='(0.23.0) data/subdistricts of CityMETER · Population: add the neighbourhoods of --shares (scripts/residents/build-residents.py --table) to the release')
    ap.add_argument('--built-on', default=None)
    ap.add_argument('--check', action='store_true', help='build in memory and compare with the files in data/residents')
    return ap.parse_args()


BANDS = {'age-0-14': (0, 3), 'age-15-59': (3, 12), 'age-60-plus': (12, 21)}   # five-year groups of a pyramid: 21 of men, then 21 of women


def add_from_register(a, repo):
    """(0.23.0) The neighbourhoods a release adds, from the register CityMETER · Population publishes (data/subdistricts): the
    total of every month; the age bands only where it has a pyramid (each December and the newest month), null in the other
    months until the next full round. Every other neighbourhood keeps its series."""
    sh = json.load(open(a.shares, encoding='utf-8'))
    code, shares = sh['codes'], sh['shares']
    out = os.path.join(repo, 'data', 'residents')
    meta = json.load(open(os.path.join(out, 'meta.json'), encoding='utf-8'))
    have = {r['id']: r['province'] for r in json.load(open(os.path.join(repo, 'data', 'neighborhoods.json'), encoding='utf-8'))['rows']}
    months = months_between(meta['start'], meta['end'])
    areas, digest = {}, hashlib.sha256()
    for f in sorted(os.listdir(a.register)):
        if len(f) == 8 and f.endswith('.json'):
            raw = open(os.path.join(a.register, f), 'rb').read()
            doc = json.loads(raw)
            if doc['segments'][0]['from'] != meta['start'] or doc['segments'][-1]['to'] != meta['end']:
                sys.exit(f'{f}: the register runs over other months')
            digest.update(raw)
            areas.update({k.split('/S/')[1]: v for k, v in doc['areas'].items() if '/S/' in k})
    at = {f'{int(meta["start"][:4]) + k}-12': k for k in range(13)}
    at[meta['end']] = 13
    n = 0
    for i, sm in sorted(shares.items()):
        if i not in have:
            sys.exit(f'{i} is not in data/neighborhoods.json')
        w = [(areas[code[s]], v) for s, v in sm.items()]
        tot = [int(round(sum(v * x['tot'][k] for x, v in w))) if all(x['tot'][k] is not None for x, _ in w) else None for k in range(len(months))]
        series = {'population': tot}
        for band in ('age-0-14', 'age-15-59', 'age-60-plus', 'female-15-59'):
            lo, hi = BANDS.get(band) or BANDS['age-15-59']
            line = [None] * len(months)
            for m, k in at.items():
                if all(x['pyr'][k] for x, _ in w):
                    line[months.index(m)] = int(round(sum(v * (sum(x['pyr'][k][21 + lo:21 + hi]) + (0 if band.startswith('female') else sum(x['pyr'][k][lo:hi]))) for x, v in w)))
            series[band] = line
        with open(os.path.join(out, f'{i}.json'), 'w', encoding='utf-8', newline='\n') as f:
            f.write(dumps({'schema': SCHEMA, 'id': i, 'basis': 'modelled', 'start': months[0], 'end': months[-1], 'subdistricts': len(sm), 'series': series if sm else None}))
        n += bool(sm)
    meta['neighbourhoods'] = len(have)
    meta['withSeries'] += n
    meta['added'] = {'on': a.built_on, 'neighbourhoods': len(shares), 'register': 'montri-th/population data/subdistricts', 'registerSha256': digest.hexdigest(),
                     'buildings': {k: sh['meta'][k] for k in ('populationMonth', 'responses', 'responseCount')},
                     'note': 'the total of every month; the age bands of each December and the newest month only, null in between until the next full round'}
    with open(os.path.join(out, 'meta.json'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(dumps(meta))
    print(f'wrote data/residents: {n} neighbourhoods added · {months[0]} … {months[-1]}')


def month(r):
    return f"{r['y']:04d}-{r['m']:02d}"


def months_between(a, b):
    y, m = map(int, a.split('-'))
    out = []
    while f'{y:04d}-{m:02d}' <= b:
        out.append(f'{y:04d}-{m:02d}')
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    return out


def dumps(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + '\n'


def main():
    a = args()
    repo = os.path.abspath(a.repo)
    if a.register:
        return add_from_register(a, repo)
    if not a.cache:
        sys.exit('--cache is needed unless --register is given')
    for what, p in (('--cache', a.cache), ('--shares', a.shares)):
        if os.path.realpath(p).startswith(os.path.realpath(repo) + os.sep):
            sys.exit(f'{what} must be outside the repository')
    os.environ['RES_CACHE'] = os.path.abspath(a.cache)
    sys.path.insert(0, HERE)
    import crawl  # noqa: E402

    def cached(url):
        p = os.path.join(crawl.CACHE, hashlib.sha256(url.encode()).hexdigest() + '.json')
        if not os.path.exists(p):
            sys.exit(f'not in the cache (this script reads no network): {url.split("?")[0].rsplit("/", 1)[-1]}')
        b = open(p, 'rb').read()
        return json.loads(b), hashlib.sha256(b).hexdigest(), url

    sh = json.load(open(a.shares, encoding='utf-8'))
    shares, latest = sh['shares'], sh['meta']['populationMonth']
    nb = json.load(open(os.path.join(repo, 'data', 'neighborhoods.json'), encoding='utf-8'))
    rows = {r['id']: r for r in nb['rows']}
    if set(shares) != set(rows):
        sys.exit(f'shares for {len(shares)} outlines, data/neighborhoods.json has {len(rows)}: run build-residents.py --shares again')
    lv0, _, _ = cached(f'{crawl.API}/base/info/lv0')
    pid = {p['abbrEn']: p['id'] for p in lv0['value']['provinceInfos']}
    need = sorted({rows[i]['province'] for i, s in shares.items() if s})
    # the subdistricts' registers, by production's subdistrict id; the province answers of the residents run
    reg, reads = {}, []
    for ab in need:
        v, digest, url = cached(f'{crawl.API}/population/info/lv1/{pid[ab]}?currentDetailType=S')
        reads.append(digest)
        for sid, body in v['value']['subdistrictDatas'].items():
            reg[sid] = {month(r): r for r in body['rows']}
    # an outline may take people from a subdistrict of the next province (build-residents reads every province's tables)
    missing = sorted({s for sm in shares.values() for s in sm if s not in reg})
    for ab in sorted(set(pid) - set(need)):
        if not missing:
            break
        v, digest, url = cached(f'{crawl.API}/population/info/lv1/{pid[ab]}?currentDetailType=S')
        if any(s in v['value']['subdistrictDatas'] for s in missing):
            reads.append(digest)
            for sid, body in v['value']['subdistrictDatas'].items():
                reg[sid] = {month(r): r for r in body['rows']}
            missing = [s for s in missing if s not in reg]
    if missing:
        sys.exit(f'{len(missing)} subdistricts with a share have no register in the cache')
    first = min(m for by in reg.values() for m in by)
    months = months_between(first, latest)

    files, nulls = {}, {}
    for i in sorted(rows):
        sm = shares[i]
        doc = {'schema': SCHEMA, 'id': i, 'basis': 'modelled', 'start': months[0], 'end': months[-1],
               'subdistricts': len(sm), 'series': None}
        if sm:
            series = {}
            for mid, get in MEASURES.items():
                line = []
                for p in months:
                    if all(p in reg[s] for s in sm):
                        line.append(int(round(sum(w * get(reg[s][p]) for s, w in sm.items()))))
                    else:
                        line.append(None)
                        nulls[p] = nulls.get(p, 0) + (mid == 'population')
                series[mid] = line
            doc['series'] = series
        files[f'{i}.json'] = dumps(doc)

    meta = {
        'schema': SCHEMA + '#meta', 'builtOn': a.built_on, 'basis': 'modelled', 'start': months[0], 'end': months[-1],
        'neighbourhoods': len(rows), 'withSeries': sum(1 for s in shares.values() if s),
        'measures': {
            'population': {'th': 'คนในทะเบียน', 'en': 'Registered population', 'breaks': [TOTAL_BREAK]},
            'age-0-14': {'th': 'คนอายุ 0–14 ปี', 'en': 'People aged 0–14', 'breaks': []},
            'age-15-59': {'th': 'คนอายุ 15–59 ปี', 'en': 'People aged 15–59', 'breaks': []},
            'age-60-plus': {'th': 'คนอายุ 60 ปีขึ้นไป', 'en': 'People aged 60 and over', 'breaks': []},
            'female-15-59': {'th': 'ผู้หญิงอายุ 15–59 ปี', 'en': 'Women aged 15–59', 'breaks': []},
        },
        'method': {
            'th': ('แบบจำลอง: คนในทะเบียนบ้านของแขวง/ตำบลแต่ละเดือน แบ่งลงอาคาร CityMETER Building V4 ตามพื้นที่อาคาร '
                   'แล้วรวมเฉพาะอาคารในขอบย่าน แบบเดียวกับคนอยู่ใน «ใครอยู่ตรงนี้» · อาคารและพื้นที่อาคารเป็นของปัจจุบัน '
                   'ใช้ค่าเดียวทุกเดือน เส้นของย่านจึงเปลี่ยนตามทะเบียนของแขวง/ตำบลที่ย่านคาบอยู่เท่านั้น ไม่ใช่คนที่อาศัยอยู่จริง'),
            'en': ('A model: each month’s registered population of a subdistrict spread over CityMETER Building V4 by floor '
                   'area and summed over the buildings inside the outline, as «Who is here» models residents · the buildings '
                   'and floor areas are today’s, held fixed over every month, so the line moves only with the registers of '
                   'the subdistricts the outline draws on; not the people who actually live there'),
        },
        'source': {
            'name': 'CityMETER production · population (ทะเบียนราษฎร) · CityMETER Building V4',
            'endpoint': 'population/info/lv1/{province}?currentDetailType=S',
            'reads': len(reads), 'sha256': hashlib.sha256('\n'.join(sorted(reads)).encode()).hexdigest(),
            'buildings': {'populationMonth': latest, 'responses': sh['meta']['responses'], 'responseCount': sh['meta']['responseCount']},
        },
        'boundary': {'th': 'ขอบย่านที่หน้านี้วาด (ภายในขอบเท่านั้น)', 'en': 'the outline this page draws (inside only)'},
        'nullMonths': {p: n for p, n in sorted(nulls.items())},
    }
    files['meta.json'] = dumps(meta)
    out = os.path.join(repo, 'data', 'residents')
    if a.check:
        # the neighbourhood files live in data/hood/<id>.json (part 'residents') once scripts/pack-hoods.py has run
        def shipped(n):
            if n == 'meta.json':
                p = os.path.join(out, n)
                return open(p, encoding='utf-8').read() if os.path.exists(p) else None
            p = os.path.join(repo, 'data', 'hood', n)
            return dumps(json.load(open(p, encoding='utf-8')).get('residents')) if os.path.exists(p) else None
        bad = [n for n, t in files.items() if shipped(n) != t]
        if bad:
            sys.exit(f'{len(bad)} files differ, e.g. {bad[0]}')
        print(f'residents trend: {len(files)} files as built')
        return
    os.makedirs(out, exist_ok=True)
    for n, t in files.items():
        with open(os.path.join(out, n), 'w', encoding='utf-8', newline='\n') as f:
            f.write(t)
    print(f'wrote data/residents: {len(files) - 1} neighbourhoods ({meta["withSeries"]} with a series) · {months[0]} … {months[-1]}')


if __name__ == '__main__':
    main()
