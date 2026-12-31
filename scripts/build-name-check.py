#!/usr/bin/env python3
"""What is known about the name of every neighbourhood: data/name-check.json (schema `citymeter-name-check/1`).

The names of the registry were made in the research work. Between 27 November and 31 December 2026 each of them was looked up on public
pages, and the result stands in the registry's sheet. This script takes the result out of an export of that sheet (the
export stays outside the repository) and writes, for every neighbourhood of this page:

  id      the code, the only join key; a name is for searching
  state   confirmed  a page uses the name, or the market, road or place in it, at this spot
          changed    pages call the spot by another name, given in `found`
          unclear    nothing found that settles it
  found   the name as the pages write it ('' when unclear)
  whole   1 the whole name of the registry was found · 0 only a part of it, or another name · null nothing found
  what    what the found name is a name of: area, market, road, soi, junction, station, coast, temple, centre, place
  seen    the best kind of page it was seen on: agency (a government body, a state enterprise, a public organisation),
          research (a university or a journal), news, page (a listing, a shop, a travel page), map
  on      the day it was looked up

A name found on pages is not a name confirmed by people of the place: nobody local has checked any of them.

  python3 -I scripts/build-name-check.py --registry <export.xlsx> [--check]
"""
import argparse
import collections
import json
import pathlib
import re
import sys
from urllib.parse import urlparse

HERE = pathlib.Path(__file__).resolve().parent.parent
OUT = HERE / 'data/name-check.json'
NEWS = set('''matichon.co.th mgronline.com naewna.com thairath.co.th dailynews.co.th banmuang.co.th bangkokbiznews.com nationtv.tv
 thansettakij.com medias.thansettakij.com amarintv.com pptvhd36.com sanook.com posttoday.com chiangmainews.co.th innews.news news1live.com
 thaipost.net siamrath.co.th komchadluek.net thaipbs.th koratdaily.com fm91bkk.com news.trueid.net chiangraitimes.com hatyaifocus.com
 brickinfotv.com news.gimyong.com khonkaenlink.info korat360.com tlhr2014.com brandthink.me sakhononline.com'''.split())
AGENCY = re.compile(r'(\.(go|or|mi)\.th$)|(^(mrta|srtet|bts|railway|airportthai|nha|pea|mea|exat|bem|pwa)\.co\.th$)|(^(mrta-purplelinesouth|thai\.tourismthailand|tourismthailand|amazingthailand|tatstar)\.(com|org)$)')
STUDY = re.compile(r'(\.ac\.th$)|(tci-thaijo\.org$)|(^doi\.)')
MAPS = {'download.geofabrik.de', 'openstreetmap.org', 'openmapth.com', 'map.longdo.com', 'mapcarta.com', 'waze.com', 'moovitapp.com'}
KIND = [('area', r'^(ย่าน|ชุมชน|เมืองเก่า|ถนนคนเดิน)'), ('market', r'ตลาด|กาด'), ('road', r'^(ถนน|ถ\.)'), ('soi', r'^(ซอย|ซ\.)'), ('junction', r'^(สี่แยก|แยก|วงเวียน|ห้าแยก|สามแยก)'),
        ('station', r'^(สถานี|BTS|MRT)'), ('coast', r'^(หาด|อ่าว|เกาะ|แหลม|ท่าเรือ)'), ('temple', r'^(วัด|พระธาตุ|ศาลเจ้า)'),
        ('centre', r'^(ศูนย์การค้า|ห้าง|เซ็นทรัล|โลตัส|บิ๊กซี|โรบินสัน)')]
ORDER = ['agency', 'research', 'news', 'page', 'map']


def host(url):
    return urlparse(url).netloc.replace('www.', '') if url else ''


def kind_of(url):
    h = host(url)
    if not h:
        return ''
    return 'map' if h in MAPS else 'agency' if AGENCY.search(h) else 'research' if STUDY.search(h) else 'news' if h in NEWS else 'page'


def plain(name):
    return re.sub(r'^(ย่าน)|[\s\-–—·.]+', '', name.strip()).lower()


def table(book, tab):
    rows = []
    for r in book[tab].iter_rows(values_only=True):
        r = ['' if c is None else str(c).strip() for c in r]
        if any(r):
            rows.append(r)
    head = rows[0]
    return [dict(zip(head, r + [''] * (len(head) - len(r)))) for r in rows[1:]]


def build(export):
    import openpyxl
    book = openpyxl.load_workbook(export, read_only=True, data_only=True)
    found = {}
    for r in table(book, '01_NEIGHBOURHOODS'):
        if r['local_name_status']:
            found[r['รหัสกลาง']] = (r['local_name_status'], r['local_name_th'], [r['local_name_evidence_url_1'], r['local_name_evidence_url_2']], r['local_name_checked_at'][:10])
    for r in table(book, '33_NAME_CHECK_20261231'):
        if r['local_name_status']:
            found[r['รหัสกลาง']] = (r['local_name_status'], r['local_name_th'], [r['evidence_url_1'], r['evidence_url_2']], r['checked_at'][:10])
    page = json.loads((HERE / 'data/neighborhoods.json').read_text(encoding='utf-8'))
    out, count, seen = [], collections.Counter(), collections.Counter()
    for h in page['rows']:
        if h['id'] not in found:
            sys.exit(f'no name check for {h["id"]}')
        state, name, urls, on = found[h['id']]
        assert state in ('confirmed', 'changed', 'unclear') and re.fullmatch(r'20\d\d-\d\d-\d\d', on), (h['id'], state, on)
        name = '' if state == 'unclear' else re.sub(r'\s+', ' ', name)
        assert state == 'unclear' or name, h['id']
        kinds = sorted({kind_of(u) for u in urls} - {''}, key=ORDER.index)
        what = next((k for k, rule in KIND if re.search(rule, name)), 'place') if name else ''
        whole = None if not name else int(plain(name) == plain(h['name']))
        best = kinds[0] if kinds and state != 'unclear' else ''
        out.append([h['id'], state, name, whole, what, best, on])
        count[state] += 1
        seen[best or 'none'] += 1
    firm = sum(1 for r in out if r[1] == 'confirmed' and r[3] == 1 and r[5] in ('agency', 'research', 'news'))
    return {
        'schema': 'citymeter-name-check/1', 'checkedOn': max(r[6] for r in out),
        'read': {
            'th': 'ผลค้นชื่อย่านจากหน้าเว็บสาธารณะ ไม่ใช่การถามคนในพื้นที่ · confirmed = พบชื่อนี้ หรือตลาด ถนน สถานที่ที่อยู่ในชื่อ ณ จุดนี้ · changed = หน้าเว็บเรียกที่นี่ด้วยชื่ออื่นในช่อง found · unclear = ยังไม่พบหลักฐานที่ชี้ขาด · จับคู่ด้วย id เท่านั้น ชื่อใช้ค้น',
            'en': 'Names of neighbourhoods looked up on public pages; nobody local was asked. confirmed = the name, or the market, road or place in it, is used at this spot · changed = pages call the spot by the name in `found` · unclear = nothing settles it. Join on id only; a name is for searching.'},
        'counts': {'neighbourhoods': len(out), **{k: count[k] for k in ('confirmed', 'changed', 'unclear')}, 'wholeNameOnAnAgencyNewsOrResearchPage': firm, 'seen': {k: seen[k] for k in [*ORDER, 'none']}},
        'cols': ['id', 'state', 'found', 'whole', 'what', 'seen', 'on'], 'rows': out}


def text(d):
    head = {k: v for k, v in d.items() if k != 'rows'}
    s = json.dumps(head, ensure_ascii=False, indent=1)
    return s[:-2] + ',\n "rows": [\n' + ',\n'.join('  ' + json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in d['rows']) + '\n ]\n}\n'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--registry', required=True)
    ap.add_argument('--check', action='store_true')
    a = ap.parse_args()
    d = build(a.registry)
    s = text(d)
    if a.check:
        same = OUT.exists() and OUT.read_text(encoding='utf-8') == s
        print('same bytes' if same else 'differs')
        sys.exit(0 if same else 1)
    OUT.write_text(s, encoding='utf-8')
    print(json.dumps(d['counts'], ensure_ascii=False), len(s.encode()))


if __name__ == '__main__':
    main()
