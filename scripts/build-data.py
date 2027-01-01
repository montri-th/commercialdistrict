#!/usr/bin/env python3
"""CityMETER · Commercial District — build the demo's data from the central neighbourhood registry and the 16 demos.

    python3 -I scripts/build-data.py --bundle <unzipped registry bundle> --registry <registry .xlsx export>
        --repos <folder with the 16 demo clones> --commits <commits.json> --mapshaper <path to mapshaper>
        [--condo <condominium research master .xlsx export>] [--lodging <current lodging review folder of the bundle>]
        [--prev-canonical <the canonical outlines of the previous data release>] --out data

Read only. Inputs:
  bundle    the owner's bundle «CityMETER • ทะเบียนย่าน ขอบเขต และหลักฐานล่าสุด.zip» unzipped: national-gis/canonical-
            boundaries.geojson (2026-11-17-commercial-recovery-9: 370 canonical codes, 358 closed draft outlines, 2 held,
            10 collections) and its revision summary. Since 2026-11-18 the bundle stores that file as a lossless byte alias
            (scripts/restore-bundle-member.py restores it, every SHA-256 checked; gis/revision-summary.json is its revision summary). The outlines are drawn as they are (no
            edit); the display copy is simplified with shared edges kept.
  lodging   (0.2.0) the bundle's current lodging review (lodging-held78-recovery-2026-11-18): decision-ledger.json (268
            proposals screened from 30,730 lodging records by walking 400/800 m, model only) and boundaries/current-
            all268-review-drafts.geojson (130 review drafts). Owner 2026-11-18: option 2 and inclusion as registered neighbourhoods:
            the 79 new lodging areas are neighbourhoods of this demo — the 37 with a review draft are drawn and counted
            like the registry's outlines, the 42 without one are searchable only. (0.2.1) At the owner's request, 2026-11-18, the registry admitted all 79 as central codes the same day
            (tab ชื่อกลาง, code CMN-TH-<the proposal's hex> for LP-NEW-<hex>; --admitted is the read-back of those rows,
            checked by SHA-256 against the sheet); the 37 drafts stay draft outlines, the 42 are held codes. The review's
            walking figures are published per neighbourhood (status, lodging reached, reported rooms/units, services
            reached); its origins, evidence names, links, reviewers and field questions are not.
  registry  the central neighbourhood registry (Google Sheet, internal) exported as .xlsx: aliases (ชื่อกลาง) and the
            roles it proposes from its evidence rows (หลักฐานบทบาท). Its internal working fields (field questions, source
            ids, merge notes, outline policy versions) are not published (owner 2026-11-16).
  repos     the public demo repositories; each demo's own data file, read with the demo's own default scope.
  condo     (0.1.3) CityMETER Condominium Thailand — Research Master (Google Sheet, internal) exported as .xlsx: tab
            07_PRODUCTION, the points the CityMETER condominium appraisal map draws. Shown on the map only, never counted
            in a neighbourhood (its own spatial policy: a display point does not make an area membership).

Outputs (data/): neighborhoods.json (registry rows + per-dataset counts and comparisons), boundaries.geojson (display
outlines), records/<neighbourhood id>.json (0.1.3: the located records inside one outline, with the key, name and
figure each demo publishes — loaded when the neighbourhood opens), condo/ (0.1.3: the condominium display points in
0.1° cells, condo/index.json lists the cells), build-report.json.

Rules (DATA_METHOD.md):
  * A record counts in a neighbourhood when its point lies inside the outline (covers: an edge point belongs to the
    first outline in canonical order). Records without a point are never placed; the coverage is printed per dataset.
  * A dataset covers a province when at least one of its located records lies in the province (CityMETER production
    outlines, data/provinces.geojson). In a province it does not cover, a neighbourhood's value is "out of scope",
    never 0.
  * Counts of different datasets are never added together; each dataset keeps its own unit.
  * Density = records / area (km²) with the registry's own area_m2 (metric CRS of the registry, never recomputed).
  * A neighbourhood is ranked for a dataset when it holds at least MIN_COUNT records (the peers are the neighbourhoods
    of the covered provinces that also hold MIN_COUNT); the rank is by density, ties share the better rank.
"""
import argparse, hashlib, html, json, math, os, re, subprocess, sys, tempfile
from types import SimpleNamespace
from collections import Counter, defaultdict
from datetime import date

import openpyxl
from shapely.geometry import shape, Point, box, mapping
from shapely.strtree import STRtree
from shapely.prepared import prep

MIN_COUNT = 3          # records a neighbourhood needs before it is ranked for a dataset
TOP_SHARE = 0.10       # the best tenth of the ranked peers is a highlight ("หนาแน่นอันดับต้น")
MIN_PEERS = 10         # a rank highlight needs at least this many ranked peers
# (0.25.0) a set drawn on one sheet of a map, [west, south, east, north], not in whole provinces: where the sheet does not reach there is no figure, never 0
SHEETS = {'restaurant': (100.333, 13.482, 100.932, 13.959)}
RARE_SHARE = 0.15      # present in at most this share of the covered neighbourhoods is a highlight ("มีไม่กี่ย่าน")
NATIONAL_SHARE = 0.05  # holding at least this share of the dataset's located records is a highlight
PAIR_MIN_BOTH = 8      # a co-location pair needs this many neighbourhoods holding both
STRENGTH_MIN = 0.75    # a comparison counts as a strength from the top quarter of its peers
MAX_HIGHLIGHTS = 4
PAIR_MIN_RHO = 0.35
PAIR_MAX_SAME = 0.1    # (0.25.0) two sets that hold the same shops (MR. D.I.Y. sells furniture and gifts) are no pair: at most this share of the smaller one

TH_BOX = (97.0, 5.3, 106.0, 20.8)

DATASETS = [
    # id, demo path, repo, file in repo, English menu name, Thai name, group (registry), unit th/en
    ('hotel', 'hotel', 'hotel', 'data/hotels.json', 'Hotel', 'ที่พัก', 'Land', 'แห่ง', 'places'),
    ('industrialestate', 'industrialestate', 'factory', 'industrialestate/data/estates.json', 'Industrial Estate', 'นิคมอุตสาหกรรม', 'Land', 'แห่ง', 'estates'),
    ('office', 'office', 'office', 'data/offices.json', 'Office', 'สำนักงาน', 'Land', 'รายการ', 'records'),
    ('shoppingcenter', 'shoppingcenter', 'shoppingcenter', 'data/venues.json', 'Shopping Center', 'ศูนย์การค้าและตลาด', 'Land', 'แห่ง', 'places'),
    ('camera', 'camera', 'camera', 'data/camera.json', 'Camera Shops', 'ร้านกล้อง', 'Location', 'สาขา', 'outlets'),
    ('factory', 'factory', 'factory', 'data/factories.json', 'Factory', 'โรงงาน', 'Location', 'ทะเบียน', 'registrations'),
    ('fitness', 'fitness', 'fitness', 'data/fitness.json', 'Fitness', 'ฟิตเนส', 'Location', 'สาขา', 'branches'),
    ('grocery', 'grocery', 'grocery', 'data/grocery.json', 'Grocery', 'ร้านค้าปลีกของใช้', 'Location', 'ร้าน', 'stores'),
    ('luxurybrands', 'luxurybrands', 'luxurybrands', 'data/luxury.json', 'Luxury Brands', 'แบรนด์หรู', 'Location', 'จุดขาย', 'points of sale'),
    ('pharmacy', 'pharmacy', 'pharmacy', 'data/pharmacies.json', 'Pharmacy', 'ร้านยา', 'Location', 'ร้าน', 'pharmacies'),
    ('restaurant', 'restaurant', 'restaurant', 'data/restaurants.json', 'Restaurants', 'ร้านอาหาร', 'Location', 'ร้าน', 'restaurants'),
    ('governmentoffice', 'governmentoffice', 'governmentoffice', 'data/offices.json', 'Government Office', 'หน่วยงานรัฐ', 'Living', 'แห่ง', 'places'),
    ('hospital', 'hospital', 'hospital', 'data/hospitals.json', 'Hospital', 'สถานพยาบาล', 'Living', 'แห่ง', 'facilities'),
    ('school', 'school', 'school', 'data/schools.json', 'School', 'สถานศึกษา', 'Living', 'แห่ง', 'schools'),
    ('transit', 'transit', 'transit', 'data/transit.json', 'Transit', 'สถานีราง', 'Living', 'สถานี–สาย', 'station-line records'),
    ('university', 'university', 'university', 'data/universities.json', 'University', 'มหาวิทยาลัย', 'Living', 'แห่ง', 'sites'),
    # (0.8.0) the two demos the family added after 0.1.0, as the dataset registry groups them (owner 2026-11-28 20:12)
    ('housingestate', 'housingestate', 'housingestate', 'data/records.json', 'Housing Estate', 'บ้านจัดสรร', 'Land', 'ใบอนุญาต', 'permits'),
    ('tourism', 'touristdestination', 'touristdestination', 'data/tourism.json', 'Tourism', 'แหล่งท่องเที่ยว', 'Location', 'แห่ง', 'attractions'),
    # (0.25.0) the registers that were counted only until their demos were released: read from the demo, by the demo's own count rule
    ('chain', 'restaurant', 'restaurant', 'data/chains.json', 'Chain restaurants', 'ร้านอาหารเครือ', 'Location', 'สาขา', 'branches'),
    ('bank', 'bank', 'bank', 'data/shops.json', 'Banks', 'ธนาคาร', 'Location', 'สาขา', 'branches'),
    ('salon', 'salonbarber', 'salonbarber', 'data/shops.json', 'Hair salons and barbers', 'ร้านทำผมและตัดผม', 'Location', 'ร้าน', 'shops'),
    ('nail', 'nail', 'nail', 'data/shops.json', 'Nail salons', 'ร้านทำเล็บ', 'Location', 'ร้าน', 'salons'),
    ('pet', 'pet', 'pet', 'data/shops.json', 'Pet shops and services', 'ร้านและบริการสัตว์เลี้ยง', 'Location', 'แห่ง', 'places'),
    ('car', 'carservice', 'carservice', 'data/shops.json', 'Car services', 'บริการรถยนต์', 'Location', 'แห่ง', 'places'),
    ('furniture', 'furniture', 'furniture', 'data/shops.json', 'Furniture, home and DIY', 'เฟอร์นิเจอร์ ของแต่งบ้าน และ DIY', 'Location', 'ร้าน', 'stores'),
    ('gold', 'goldshops', 'goldshops', 'data/shops.json', 'Gold shops', 'ร้านทอง', 'Location', 'ร้าน', 'shops'),
    ('apparel', 'apparel', 'apparel', 'data/shops.json', 'Apparel shops', 'ร้านเสื้อผ้า', 'Location', 'ร้าน', 'stores'),
    ('beauty', 'beautystores', 'beautystores', 'data/shops.json', 'Beauty stores', 'ร้านเครื่องสำอางและความงาม', 'Location', 'จุดขาย', 'points of sale'),
    ('sport', 'sportstores', 'sportstores', 'data/shops.json', 'Sport shops', 'ร้านกีฬา', 'Location', 'ร้าน', 'stores'),
    ('hobby', 'hobbystores', 'hobbystores', 'data/shops.json', 'Gifts, books and hobbies', 'ร้านของขวัญ หนังสือ และงานอดิเรก', 'Location', 'ร้าน', 'stores'),
    ('clinic', 'beautyclinic', 'beautyclinic', 'data/shops.json', 'Beauty clinics', 'คลินิกความงาม', 'Location', 'สาขา', 'branches'),
    ('massage', 'massagespa', 'massagespa', 'data/shops.json', 'Massage, spa and onsen', 'นวด สปา และออนเซ็น', 'Location', 'แห่ง', 'places'),
    ('playground', 'playground', 'playground', 'data/shops.json', 'Play and family entertainment', 'สนามเด็กเล่นและเกมเซ็นเตอร์', 'Location', 'แห่ง', 'places'),
    ('cinema', 'cinematheatre', 'cinematheatre', 'data/shops.json', 'Cinemas and theatres', 'โรงภาพยนตร์และโรงละคร', 'Location', 'แห่ง', 'sites'),
    ('arts', 'artsedutainment', 'artsedutainment', 'data/arts-edutainment.json', 'Museums, arts and learning', 'พิพิธภัณฑ์ ศิลปะ และแหล่งเรียนรู้', 'Living', 'แห่ง', 'places'),
]
SHOPS = ('bank', 'salon', 'nail', 'pet', 'car', 'furniture', 'gold', 'apparel', 'beauty', 'sport', 'hobby', 'clinic', 'massage', 'playground', 'cinema')
# The registers that hold a point for a part of their records only, and say of the rest in which province they are: under 90 %
# placed such a set keeps its star and gives no highlight, no share and no level (rule D-4, DATA_METHOD.md §20)
PARTIAL = (*SHOPS, 'arts', 'chain')

# The `e` kind each demo's address opens a record with (the demo's own createCodec `items`, read 2026-11-16 at the
# commits in commits.json): a record link is <demo>/?e=<kind>:<key>.
ITEM_KIND = {
    'hotel': 'hotel', 'industrialestate': 'estate', 'office': 'office', 'shoppingcenter': 'venue', 'camera': 'store',
    'factory': 'factory', 'fitness': 'store', 'grocery': 'store', 'luxurybrands': 'store', 'pharmacy': 'store',
    'restaurant': 'store', 'governmentoffice': 'office', 'hospital': 'facility', 'school': 'school', 'transit': 'station',
    'university': 'site', 'housingestate': 'record', 'tourism': 'attraction',
    **{k: 'store' for k in SHOPS}, 'arts': 'place', 'chain': 'outlet',
}

# (0.8.0) The registry's research datasets that have no demo web yet, and public parks from OpenStreetMap — owner
# 2026-11-28 20:12: use all 44 linked datasets as fully as possible for neighbourhood insights, including those without demos. Their points come from
# scripts/build-registry-points.py (each master by its own count rule), scripts/build-parks.py (ไร่ of park ground,
# 40 m squares) and scripts/build-worship.py (places of worship of OpenStreetMap: the temple register has no point yet;
# owner 21:21 approval to download the temple register on downloading its tab) and stay outside the repository: the masters' rights gate keeps their geometry from being redistributed,
# so these datasets are counted (inside, kinds, coverage, ranks, highlights, pairs) but never written to the records
# shards; data/around.json reads their inside membership from the private file --members-out (DATA_METHOD.md §20).
# (0.25.0) Sixteen of them have a demo now and are read from it like every other (DATASETS, above). Counted only, still: parks
# and places of worship (OpenStreetMap), optical shops (their demo publishes its points packed, for its own map only:
# scripts/build-demo-points.py reads them) and the services register, which has no demo.
AGGREGATE = ['park', 'optical', 'services', 'temple']

# Condominium display points (0.1.3, owner 2026-11-16 show condominium points from the dataset listed in the registry): the registry's condominium dataset (group Land), tab 07_PRODUCTION of its research master. Only the points the
# source marks as observed in the production map and whose search area is not held for a conflict are drawn; held,
# duplicate and pointless rows are counted in the report and never drawn. Never counted in a neighbourhood.
CONDO_SHOWN = 'observed_in_provider_tile_not_independent_site_confirmation'
CONDO_CELL = 0.1  # degrees: the map loads the cells in view

# Lodging screen of the registry (0.2.0): status codes of its ledger → short codes, in reading order. Thai labels come
# from the ledger itself, unchanged; the English ones are this demo's rendering.
LODGING_STATUS = {'A_compact5_and_services400': 'A', 'B_compact3_and_services400': 'B', 'C_extended800_and_services': 'C',
                  'H_lodging_access_evidence': 'HL', 'H_support_access_evidence': 'HS', 'H_unknown_origin': 'HO'}
LODGING_STATUS_ORDER = ['A', 'B', 'C', 'HS', 'HL', 'HO']
LODGING_STATUS_EN = {'A': 'Dense lodging core with services reached within 400 m', 'B': 'Small lodging core with services reached within 400 m',
                     'C': 'Lodging and services reached within 800 m; continuity still to check',
                     'HS': 'Held: services reached on foot not yet complete', 'HL': 'Held: fewer than 3 lodging places reached on foot',
                     'HO': 'Held: start point or walking network unknown'}
LODGING_BOUNDARY_EN = {
    'คงขอบเดิม: ยังไม่มีหลักฐานตำแหน่งใหม่เพียงพอ': 'Outline kept: not enough new location evidence',
    'คงขอบเดิม: ส่วนต่อเนื่องยังขาดช่วง': 'Outline kept: the continuation still has a gap',
    'คงขอบเดิม: แนวจริงยังปิดไม่ลง': 'Outline kept: the real edges do not close yet',
    'คงขอบเดิมและพักการขยาย': 'Outline kept; extension held',
    'คงร่างขอบเดิม: ยังไม่มีหลักฐานตำแหน่งใหม่เพียงพอ': 'Draft outline kept: not enough new location evidence',
    'คงร่างขอบเดิม: ส่วนที่จะขยายยังระบุแนวตรวจไม่ชัด': 'Draft outline kept: the edge of the extension is not yet clear',
    'พัก: ขอบ campus หรือบริบทยังไม่ลงตัว': 'Held: the campus or context edge is not settled',
    'พัก: ขอบcampusยังไม่ลงตัว': 'Held: the campus edge is not settled',
    'พัก: ขอบหลายก้อนยังเชื่อมไม่ชัด': 'Held: the parts are not yet clearly joined',
    'พัก: ทับย่านเดิม ต้องทบทวนร่วมกัน': 'Held: overlaps an existing neighbourhood, to review together',
    'พัก: ส่วนต่อเนื่องทับกับข้อเสนออื่น': 'Held: the continuation overlaps another proposal',
    'พัก: หลักฐานทางเดินยังไม่รองรับ': 'Held: the walking evidence does not support it yet',
    'พัก: แนวจริงยังปิดไม่ลง': 'Held: the real edges do not close yet',
    'พักการปิดขอบ: ยังไม่มีหลักฐานตำแหน่งใหม่เพียงพอ': 'Outline held: not enough new location evidence',
    'ร่างบริเวณใหม่ รอตรวจชื่อและขอบ': 'New-area draft; name and edges to check',
    'ร่างส่วนต่อเนื่อง รอตรวจในพื้นที่': 'Continuation draft; to check on site',
    'ใช้ขอบเดิม ตรวจเพิ่มบทบาทที่พัก': 'Existing outline used; the lodging role to check further',
}
LODGING_SERVICE_ORDER = ['food_drink', 'daily_supplies', 'health_care', 'daily_services', 'retail_centre', 'transport_reference']
LODGING_SERVICE_EN = {'food_drink': 'food and drink', 'daily_supplies': 'daily supplies', 'health_care': 'health', 'daily_services': 'daily services',
                      'retail_centre': 'shopping', 'transport_reference': 'transport reference'}

# The registry's functional roles (rules/functional-roles.json, citymeter-functional-roles-1) and the demo datasets whose
# records speak to each role. The registry's tab «8 บทบาทย่าน» names the evidence; the mapping of the demos onto it is
# this demo's (Inference, DATA_METHOD.md §6).
ROLES = [
    ('shopping_trade', 'จับจ่ายและการค้า', 'Shopping and trade', ['shoppingcenter', 'grocery', 'restaurant', 'luxurybrands', 'camera',
                                                                 'apparel', 'beauty', 'gold', 'optical', 'sport', 'hobby', 'furniture', 'services']),
    ('office_business', 'สำนักงานและธุรกิจ', 'Offices and business', ['office', 'bank']),
    ('living_daily', 'อยู่อาศัยและชีวิตประจำวัน', 'Living and daily life', ['grocery', 'pharmacy', 'fitness', 'park', 'bank', 'salon', 'nail', 'pet', 'car', 'temple']),
    ('stay_tourism_culture', 'ที่พัก ท่องเที่ยว และวัฒนธรรม', 'Stay, tourism and culture', ['hotel', 'arts', 'cinema', 'massage', 'temple']),
    ('education', 'การศึกษา', 'Education', ['school', 'university']),
    ('health_care', 'สุขภาพและการดูแล', 'Health and care', ['hospital', 'pharmacy', 'clinic']),
    ('industry_production', 'อุตสาหกรรมและการผลิต', 'Industry and production', ['industrialestate', 'factory']),
    ('government_public', 'ราชการและบริการสาธารณะ', 'Government and public services', ['governmentoffice']),
]


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def ok(lon, lat):
    return (isinstance(lon, (int, float)) and isinstance(lat, (int, float)) and math.isfinite(lon) and math.isfinite(lat)
            and TH_BOX[0] <= lon <= TH_BOX[2] and TH_BOX[1] <= lat <= TH_BOX[3])


def pos(v):
    return v if isinstance(v, (int, float)) and math.isfinite(v) and v > 0 else None


def txt(v):
    """A published name as one line of plain text ('' for none); a sign a web page wrote as a code («&amp;») is the sign again."""
    return ' '.join(html.unescape(str(v)).split()) if isinstance(v, str) and v.strip() else ''


# ---------------------------------------------------------------------------------------------------------------- read
def source_file(folder, d):
    """The file of a dataset (a row of data/neighborhoods.json `datasets`) in a folder of the demos' clones, or in a flat folder of pinned
    copies (<dataset id>.json; the estates and the permits in a folder of their own, with the file of their points beside them)."""
    at = os.path.join(folder, d['source']['repo'].split('/')[-1], d['source']['file'])
    if os.path.exists(at):
        return at
    return os.path.join(folder, {'industrialestate': 'industrialestate_dir/estates.json', 'housingestate': 'housingestate_dir/records.json'}.get(d['id'], f"{d['id']}.json"))


def grocery_rows(d, path):
    """The shops of the grocery page as that page builds them (its js/model.js): the map's rows, with the formats and shops its two
    reviews added, the branches they moved, renamed or retired. Returns rows as {id, lon, lat, type, brand, name} and the types."""
    F = {k: i for i, k in enumerate(d['fields'])}
    name_of = {b['id']: txt(b.get('name')) for b in d['brands']}
    types = list(d['types'])
    rows = [{'id': r[F['id']], 'lon': r[F['lon']], 'lat': r[F['lat']], 'type': d['types'][r[F['type']]]['id'], 'brand': d['brands'][r[F['brand']]]['id'], 'name': txt(r[F['name']])} for r in d['rows']]
    beside = lambda name: os.path.join(os.path.dirname(path), name)
    load = lambda name: json.load(open(beside(name), encoding='utf-8')) if os.path.exists(beside(name)) else None
    by = {r['id']: r for r in rows}
    one, two = load('retail-refresh.json'), load('register-refresh.json')
    if one:
        for x in one['existing']:
            if x['mapKey'] in by and x.get('brandId'):
                by[x['mapKey']]['brand'] = x['brandId']
        for b in one['brands']:
            name_of[b['id']] = txt(b.get('name'))
        rows += [{'id': x['key'], 'lon': x['longitude'], 'lat': x['latitude'], 'type': x['typeId'], 'brand': x['brandId'], 'name': txt(x['name'])} for x in one['supplemental']]
    if two:
        types += two['types']
        name_of.update({b['id']: txt(b.get('name')) for b in two['brands']})
        by = {r['id']: r for r in rows}
        for x in two['moved']:
            by[x['key']].update(lat=x['to'][0], lon=x['to'][1], name=txt(x.get('name')) or by[x['key']]['name'])
        for x in two['rebanner']:
            by[x['key']].update(brand=x['to'], name=txt(x.get('name')) or by[x['key']]['name'])
        gone, G = set(two['retired']), {k: i for i, k in enumerate(two['fields'])}
        rows = [r for r in rows if r['id'] not in gone]
        rows += [{'id': r[G['key']], 'lon': r[G['lon']], 'lat': r[G['lat']], 'type': r[G['type']], 'brand': r[G['brand']], 'name': txt(r[G['name']])} for r in two['rows']]
    for r in rows:
        r['brandName'] = name_of.get(r['brand'], '')
    return rows, types


RECORDS = ''   # a folder of rows read by CityMETER · Administrative Area's scripts/market/records.mjs, when a build is given one


def chain_groups(path):
    """The kinds of food of the restaurant page (data/restaurants.json), beside the register of chains or in the copy beside a pinned file."""
    for p in (os.path.join(os.path.dirname(path), 'restaurants.json'), path[:-5] + '.kinds.json'):
        if os.path.exists(p):
            return json.load(open(p, encoding='utf-8'))['groups']
    sys.exit(f'{path}: the kinds of food are not beside it')


def chain_kinds(path):
    """What kind of food each branch of a chain sells, as the restaurant page works it out (its js/model.js deriveChainGroups)."""
    p = os.path.join(RECORDS, 'restaurant.json') if RECORDS else ''
    if not p or not os.path.exists(p):
        return {}
    c = json.load(open(p, encoding='utf-8'))['cols']
    return {i: k for i, k, b in zip(c['id'], c['kind'], c['b']) if b == 'register'}


def shop_kinds(path):
    """The kinds a shop demo sorts its listings into, in its own words: its scripts/dataset.json, or the copy beside a pinned file."""
    for p in (os.path.join(os.path.dirname(os.path.dirname(path)), 'scripts', 'dataset.json'), path[:-5] + '.kinds.json'):
        if os.path.exists(p):
            return json.load(open(p, encoding='utf-8'))['segments']
    sys.exit(f'{path}: the kinds of this demo are not beside it')


def shops_at(pts):
    """The shops of a set by the 0.001 degree cell they stand in, each by the first letters of its name: to tell one shop listed in two sets."""
    out = defaultdict(list)
    for p in pts:
        k = re.sub(r'[^0-9a-z\u0e00-\u0e7f]', '', (p[5] or '').casefold())[:6]
        if k:
            out[(round(p[0], 3), round(p[1], 3))].append(k)
    return out


def same_shops(A, B):
    """How many shops of the smaller of two sets stand in the other one too, and its share."""
    size = lambda S: sum(len(v) for v in S.values())
    if size(A) > size(B):
        A, B = B, A
    n = 0
    for (x, y), names in A.items():
        near = {k for dx in (-.001, 0, .001) for dy in (-.001, 0, .001) for k in B.get((round(x + dx, 3), round(y + dy, 3)), ())}
        n += sum(1 for k in names if k in near)
    return n, (n / size(A) if size(A) else 0)


def shop_name(r):
    """The name a shop goes by here: its own, with the brand before it where the name alone does not say it (a branch is often called by its place)."""
    name, brand = txt(r.get('name')), txt(r.get('brand'))
    words = [w.strip() for w in brand.split(' / ') if w.strip()]
    flat = lambda v: re.sub(r'[^0-9a-z\u0e00-\u0e7f]', '', v.casefold())
    if not name or not words or any(flat(w) and flat(w) in flat(name) for w in words):
        return name or (words[0] if words else '')
    return f'{words[0]} {name}'


def extract(ds_id, path):
    """Return (scope dict, subgroups, measure or None, dates, points [(lon, lat, subgroup, measure, key, name, nameEn, sub)]).

    key: the record's id in its own demo (the demo opens it from `?e=<kind>:<key>`); name / nameEn: the names the demo
    publishes ('' when none); sub: a second line some datasets need (a station's line), ''."""
    d = json.load(open(path, encoding='utf-8'))
    m = d.get('meta', {})
    if ds_id == 'hotel':
        c = d['cols']
        pts = [(c['lon'][i], c['lat'][i], c['group'][i], pos(c['rooms'][i]), c['key'][i], txt(c['name'][i]), txt(c['nameEn'][i]), '')
               for i in range(len(c['key'])) if ok(c['lon'][i], c['lat'][i])]
        return ({'records': len(c['key']), 'th': 'ทุกรายการที่พักในชุดข้อมูล', 'en': 'every accommodation record of the dataset'},
                [{'id': g['id'], 'th': g['th'], 'en': g.get('en', '')} for g in d['groups']],
                {'id': 'rooms', 'th': 'ห้อง', 'en': 'rooms', 'noteTh': 'ห้องที่แหล่งบันทึก ไม่ใช่ห้องว่างต่อคืน', 'noteEn': 'rooms the source records, not rooms available per night'},
                {'checkedOn': m.get('checkedOn'), 'builtOn': m.get('builtOn')}, pts)
    if ds_id == 'office':
        c = d['cols']
        # the demo's name is the building's own (often English) name; `alt` is the Thai one when it has it
        pts = [(c['lon'][i], c['lat'][i], c['group'][i], None, c['key'][i], txt(c['alt'][i]) or txt(c['name'][i]), txt(c['name'][i]), '')
               for i in range(len(c['key'])) if ok(c['lon'][i], c['lat'][i])]
        return ({'records': len(c['key']), 'th': 'ทุกรายการสำนักงาน หนึ่งรายการอาจเป็นบางชั้นของอาคาร', 'en': 'every office record; a record can be a few floors of a building'},
                [{'id': g['id'], 'th': g['th'], 'en': g.get('en', '')} for g in d['groups']], None,
                {'readOn': m.get('readOn'), 'checkedOn': m.get('checkedOn')}, pts)
    if ds_id == 'shoppingcenter':
        groups = [('mall', 'ศูนย์การค้า', 'Shopping mall'), ('community', 'คอมมูนิตี้มอลล์', 'Community mall'), ('market', 'ตลาด', 'Market'),
                  ('hoststore', 'ห้างที่มีร้านเช่า', 'Host store with tenants'), ('outlet', 'เอาท์เล็ท', 'Outlet'),
                  ('fuel', 'สถานีบริการที่มีร้านค้า', 'Fuel station with shops'), ('other', 'พื้นที่ค้าปลีกอื่น', 'Other retail place'),
                  ('component', 'พื้นที่ค้าปลีกในโครงการ', 'Retail component')]
        gi = {g[0]: i for i, g in enumerate(groups)}
        rows = [r for r in d['rows'] if r.get('countable') and r.get('status') == 'supply']
        pts = [(r['lon'], r['lat'], gi.get(r.get('group'), gi['other']), None, r['id'], txt(r.get('name')), txt(r.get('nameEn')), '')
               for r in rows if r.get('located') and ok(r.get('lon'), r.get('lat'))]
        return ({'records': len(rows), 'th': 'สถานที่ค้าปลีกที่นับได้และแหล่งยังระบุว่าเปิด (ศูนย์การค้า ตลาด ห้าง และสถานีบริการที่มีร้านค้า)', 'en': 'countable retail places the source still lists as operating (malls, markets, stores and fuel stations with shops)'},
                [{'id': a, 'th': b, 'en': e} for a, b, e in groups], None, {'asOf': m.get('asOf')}, pts)
    if ds_id == 'industrialestate':
        bnd = json.load(open(os.path.join(os.path.dirname(path), 'boundaries.geojson'), encoding='utf-8'))
        byid = {e['id']: e for e in d['estates']}
        pts = []
        for f in bnd['features']:
            e = byid.get(f['properties']['id'])
            if e:
                p = shape(f['geometry']).representative_point()
                if ok(p.x, p.y):
                    pts.append((p.x, p.y, e.get('type', 0), None, e['id'], txt(e.get('name')), txt(e.get('nameEn')), ''))
        return ({'records': len(d['estates']), 'th': 'นิคม สวน และเขตอุตสาหกรรมที่มีขอบในเดโม ใช้จุดภายในขอบ', 'en': 'industrial estates, parks and zones with an outline in the demo, placed by a point inside the outline'},
                [{'id': t['id'], 'th': t['th'], 'en': t['en']} for t in d['types']], None,
                {'catalogCheckedOn': m.get('catalogCheckedOn'), 'builtOn': m.get('builtOn')}, pts)
    if ds_id == 'camera':
        th = {'multibrand_camera': 'ร้านกล้องหลายแบรนด์', 'manufacturer_brand_store': 'ร้านของแบรนด์ผู้ผลิต', 'adjacent_retail_channel': 'ร้านค้าปลีกที่ขายกล้องด้วย',
              'imaging_equipment_specialist': 'ร้านอุปกรณ์ถ่ายภาพเฉพาะทาง', 'used_film_specialist': 'ร้านกล้องมือสองและฟิล์ม'}
        en = {'multibrand_camera': 'Multi-brand camera shop', 'manufacturer_brand_store': 'Manufacturer brand store', 'adjacent_retail_channel': 'Adjacent retail channel',
              'imaging_equipment_specialist': 'Imaging equipment specialist', 'used_film_specialist': 'Used and film specialist'}
        rows = [r for r in d['rows'] if r.get('role') == 'retail_outlet_listing']
        segs = list(dict.fromkeys(r.get('segment') for r in rows))
        pts = [(r['longitude'], r['latitude'], segs.index(r.get('segment')), None, r['id'], txt(r.get('name')), '', '')
               for r in rows if ok(r.get('longitude'), r.get('latitude'))]
        return ({'records': len(rows), 'th': 'สาขาขายปลีกตามค่าเริ่มต้นของเดโม', 'en': 'retail outlet listings, the demo default'},
                [{'id': s, 'th': th.get(s, s), 'en': en.get(s, s)} for s in segs], None, {'asOf': m.get('asOf'), 'checkedOn': m.get('checkedOn')}, pts)
    if ds_id == 'factory':
        c = d['cols']
        fam = d.get('families') or []
        pts = []
        for i in range(len(c['key'])):
            if ok(c['lon'][i], c['lat'][i]):
                g = c['group'][i]
                f = d['groups'][g]['family'] if isinstance(g, int) and 0 <= g < len(d['groups']) else len(fam) - 1
                # a natural person's name never reaches the demo's data (withheld at its build); the operator's name otherwise
                pts.append((c['lon'][i], c['lat'][i], f, pos(c['workers'][i]), c['key'][i], txt(c['name'][i]) or txt(c['op'][i]), '', ''))
        return ({'records': len(c['key']), 'th': 'ทะเบียนโรงงานทุกขนาด วางได้เฉพาะทะเบียนที่มีพิกัด', 'en': 'factory registrations of every size; only those with a point can be placed'},
                [{'id': str(i), 'th': f.get('th', '') if isinstance(f, dict) else str(f), 'en': f.get('en', '') if isinstance(f, dict) else ''} for i, f in enumerate(fam)],
                {'id': 'workers', 'th': 'คนงาน', 'en': 'workers', 'noteTh': 'คนงานตามทะเบียน กรอ. ไม่ใช่การจ้างงานปัจจุบัน', 'noteEn': 'workers the DIW register reports, not current employment'},
                {'checkedOn': m.get('checkedOn'), 'builtOn': m.get('builtOn')}, pts)
    if ds_id == 'fitness':
        c = d['cols']
        own = {p[0]: (p[2], p[1]) for p in d['points']}
        listed = [i for i in range(len(c['key'])) if d['vocab']['status'][c['status'][i]] == 'listed']
        pts = []
        for i in listed:
            lon = lat = None
            if i in own:
                lon, lat = own[i]
            elif isinstance(c['venue'][i], int) and c['venue'][i] >= 0:
                v = d['venues'][c['venue'][i]]
                lon, lat = v.get('longitude'), v.get('latitude')
            if ok(lon, lat):
                pts.append((lon, lat, c['group'][i], None, c['key'][i], txt(c['name'][i]), '', ''))
        return ({'records': len(listed), 'th': 'สาขาที่แหล่งยังระบุ ณ วันตรวจ ใช้จุดของสาขา หรือจุดของอาคารที่ตั้ง', 'en': 'branches the source still lists on the check date, at the branch point or its host building point'},
                [{'id': g['id'], 'th': g['th'], 'en': g.get('en', '')} for g in d['groups']], None,
                {'asOf': m.get('asOf'), 'checkedOn': m.get('checkedOn')}, pts)
    if ds_id == 'grocery':
        # the branch name is the place (ถนนอัษฎางค์); the banner comes first, as people say it (7-Eleven ถนนอัษฎางค์)
        rows, types = grocery_rows(d, path)
        gi = {x['id']: k for k, x in enumerate(types)}
        said = lambda r: r['name'] if r['brandName'] and r['name'].casefold().startswith(r['brandName'].casefold()) else ' '.join(x for x in (r['brandName'], r['name']) if x)
        pts = [(r['lon'], r['lat'], gi[r['type']], None, r['id'], said(r), '', '') for r in rows if ok(r['lon'], r['lat'])]
        n = len({r['brand'] for r in rows})
        return ({'records': len(rows), 'th': f'จุดร้านของ {n} แบรนด์ จากแผนที่ของ CityMETER และทะเบียนวิจัยที่ตรวจเพิ่ม ไม่ใช่การสำรวจ', 'en': f'store points of {n} banners, from the CityMETER map and the reviewed research register, not a survey'},
                [{'id': x['id'], 'th': x['th'], 'en': x['en']} for x in types], None, {'asOf': m.get('asOf')}, pts)
    if ds_id == 'luxurybrands':
        th = {'luxury_designer': 'แฟชั่นแบรนด์หรู', 'beauty_fragrance': 'ความงามและน้ำหอม', 'watches': 'นาฬิกา', 'fine_jewelry': 'เครื่องประดับ',
              'premium_extension': 'แบรนด์พรีเมียม', 'upscale_streetwear': 'สตรีทแวร์ระดับบน', 'thai_designer': 'ดีไซเนอร์ไทย', 'curated_retailer': 'ร้านคัดสรรหลายแบรนด์'}
        en = {'luxury_designer': 'Luxury designer', 'beauty_fragrance': 'Beauty and fragrance', 'watches': 'Watches', 'fine_jewelry': 'Fine jewellery',
              'premium_extension': 'Premium extension', 'upscale_streetwear': 'Upscale streetwear', 'thai_designer': 'Thai designer', 'curated_retailer': 'Curated retailer'}
        rows = [r for r in d['rows'] if r.get('origin') == 'market_refresh' and r.get('status') == 'source_listed']
        segs = list(dict.fromkeys(r.get('segment') for r in rows))
        pts = [(r['longitude'], r['latitude'], segs.index(r.get('segment')), None, r['id'], txt(r.get('name')), '', '')
               for r in rows if ok(r.get('longitude'), r.get('latitude'))]
        return ({'records': len(rows), 'th': 'จุดขายจากรอบ refresh ที่แหล่งยังระบุ ค่าเริ่มต้นของเดโม', 'en': 'points of sale of the refresh round that the source still lists, the demo default'},
                [{'id': s, 'th': th.get(s, s), 'en': en.get(s, s)} for s in segs], None, {'asOf': m.get('asOf')}, pts)
    if ds_id == 'pharmacy':
        c = d['cols']
        pm = {p[0]: (p[2], p[1]) for p in d['points']}
        lic = [i for i in range(len(c['key'])) if d['vocab']['evidence'][c['evidence'][i]] == 'licensed']
        pts = [(pm[i][0], pm[i][1], c['group'][i], None, c['key'][i], txt(c['name'][i]), '', '') for i in lic if i in pm and ok(*pm[i])]
        return ({'records': len(lic), 'th': 'ร้านที่มีใบอนุญาต ขย1 ค่าเริ่มต้นของเดโม วางได้เฉพาะร้านที่มีจุด', 'en': 'pharmacies holding a type-1 (Khor Yor 1) licence, the demo default; only those with a point can be placed'},
                [{'id': g['id'], 'th': g['th'], 'en': g.get('en', '')} for g in d['groups']], None,
                {'asOf': m.get('asOf'), 'checkedOn': m.get('checkedOn')}, pts)
    if ds_id == 'restaurant':
        # (0.25.0) the restaurants of the CityMETER map, where its sheet reaches; a branch of a chain the register holds is counted there
        # (`chain`) and left out here, as on the restaurant page
        c = d['cols']
        grid = 4194304
        unspec = next(i for i, g in enumerate(d['groups']) if g['id'] == 'unspecified')
        moved = {r[0] if isinstance(r, list) else r for r in d.get('register') or []}
        pts, n = [], 0
        for i in range(len(c['key'])):
            if i in moved:
                continue
            n += 1
            lon = c['gx'][i] / grid * 360 - 180
            lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * c['gy'][i] / grid))))
            t = c['type'][i]
            if ok(lon, lat):
                pts.append((lon, lat, d['typeGroup'][t] if isinstance(t, int) and t >= 0 else unspec, None, c['key'][i], txt(c['name'][i]), '', ''))
        return ({'records': n, 'th': 'ร้านในแผนที่ร้านอาหารของ CityMETER แผ่นเดียวรอบกรุงเทพฯ ที่คลุมเจ็ดจังหวัดไม่เต็มทุกจังหวัด ไม่รวมสาขาของร้านเครือที่อยู่ในชุดร้านอาหารเครือ ตำแหน่งแสดงผลจาก tile ไม่ใช่พิกัดสำรวจ', 'en': 'restaurants of the CityMETER map, one sheet round Bangkok that reaches into seven provinces, without the branches of chains counted in the set of chain restaurants; display positions decoded from tiles, not surveyed'},
                [{'id': g['id'], 'th': g['th'], 'en': g.get('en', '')} for g in d['groups']], None,
                {'asOf': m.get('asOf'), 'checkedOn': m.get('checkedOn')}, pts)
    if ds_id == 'chain':
        # (0.25.0) the branches of restaurant chains in every province: the register the restaurant page adds to its map, at the point the
        # brand, another source or the place they are in gives; the kind of food as that page works it out (beside the file, or in its rows)
        c, groups = d['cols'], chain_groups(path)
        kind_of, gi = chain_kinds(path), {g['id']: k for k, g in enumerate(groups)}
        pts, rest, by = [], Counter(), Counter()
        for i in range(len(c['id'])):
            how = c['geo'][i]
            b = d['brands'][c['brand'][i]] if isinstance(c['brand'][i], int) and c['brand'][i] >= 0 else {}
            if isinstance(how, int) and how >= 0 and ok(c['lon'][i], c['lat'][i]):
                pts.append((c['lon'][i], c['lat'][i], gi.get(kind_of.get(c['id'][i]), gi['unspecified']), None, c['id'][i], shop_name({'name': c['name'][i], 'brand': b.get('name')}), '', ''))
                by[m['geometry'][how]['id']] += 1
            else:
                p_ = c['prov'][i]
                rest[d['provinces'][p_]['code'] if isinstance(p_, int) and p_ >= 0 else ''] += 1
        return ({'records': len(c['id']), 'th': 'สาขาของร้านอาหารเครือในทะเบียนวิจัย รวมครัวเดลิเวอรีและรถเข็นที่แยกสถานะแล้ว ยังไม่ครบทุกสาขาของทุกแบรนด์', 'en': 'branches of restaurant chains in the research register, delivery kitchens and carts among them; not every branch of every brand', 'unplaced': rest, 'placedBy': dict(sorted(by.items()))},
                [{'id': g['id'], 'th': g['th'], 'en': g.get('en', '')} for g in groups], None, {'asOf': m.get('checkedTo'), 'checkedOn': m.get('checkedTo')}, pts)
    if ds_id == 'governmentoffice':
        c = d['cols']
        types = d['types']
        pts = []
        for i in range(len(c['key'])):
            if ok(c['lon'][i], c['lat'][i]):
                t = c['type'][i]
                pts.append((c['lon'][i], c['lat'][i], types[t]['group'] if isinstance(t, int) and 0 <= t < len(types) else len(d['groups']) - 1, pos(c['staff'][i]),
                            c['key'][i], txt(c['name'][i]), '', ''))
        return ({'records': len(c['key']), 'th': 'ทุกจุดของชุดข้อมูลหน่วยงานรัฐ ทุกหมวด ค่าเริ่มต้นของเดโม', 'en': 'every point of the government-office dataset, all groups, the demo default'},
                [{'id': g['id'], 'th': g['th'], 'en': g.get('en', '')} for g in d['groups']],
                {'id': 'staff', 'th': 'บุคลากรที่บันทึก', 'en': 'recorded staff', 'noteTh': 'เฉพาะประเภทที่บันทึกบุคลากรรายแห่ง', 'noteEn': 'only types that record staff per office'},
                {'readOn': m.get('readOn'), 'checkedOn': m.get('checkedOn')}, pts)
    if ds_id == 'hospital':
        c = d['cols']
        pts = [(c['lon'][i], c['lat'][i], c['group'][i], pos(c['beds'][i]), c['key'][i], txt(c['name'][i]) or txt(c['nameOff'][i]), '', '')
               for i in range(len(c['key'])) if ok(c['lon'][i], c['lat'][i])]
        return ({'records': len(c['key']), 'th': 'สถานพยาบาลทุกประเภทในชุดข้อมูล วางได้เฉพาะที่มีจุด', 'en': 'health facilities of every type in the dataset; only those with a point can be placed'},
                [{'id': g['id'], 'th': g['th'], 'en': g.get('en', '')} for g in d['groups']],
                {'id': 'beds', 'th': 'เตียง', 'en': 'beds', 'noteTh': 'เตียงที่ทะเบียน HCODE รายงาน ไม่ใช่เตียงว่าง', 'noteEn': 'beds the HCODE register reports, not available beds'},
                {'readOn': m.get('readOn'), 'checkedOn': m.get('checkedOn')}, pts)
    if ds_id == 'school':
        c = d['cols']
        closed = d.get('closed') or {}
        idx = [i for i in range(len(c['key'])) if str(i) not in closed and c['key'][i] not in closed]
        pts = [(c['lon'][i], c['lat'][i], c['group'][i], pos(c['students'][i]), c['key'][i], txt(c['name'][i]), txt(c['nameEn'][i]), '')
               for i in idx if ok(c['lon'][i], c['lat'][i])]
        return ({'records': len(idx), 'th': 'สถานศึกษาทุกสังกัดในฐานปี 2569 วางได้เฉพาะที่มีจุด', 'en': 'schools of every affiliation in the 2026 baseline; only those with a point can be placed'},
                [{'id': g['id'], 'th': g['th'], 'en': g.get('en', '')} for g in d['groups']],
                {'id': 'students', 'th': 'นักเรียน', 'en': 'students', 'noteTh': 'นักเรียนที่บันทึกปี 2569 ไม่ใช่ที่นั่งที่รับได้', 'noteEn': 'students recorded for 2026, not seats'},
                {'readOn': m.get('readOn'), 'checkedOn': m.get('checkedOn')}, pts)
    if ds_id == 'transit':
        rows = [s for s in d['stations'] if s.get('status') in ('operating', 'construction')]
        lines = {ln['id']: ln for ln in d['lines']}
        line_of = lambda s, k: ' · '.join(txt(lines[x].get(k)) for x in (s.get('lineIds') or []) if x in lines)
        # one record per station and line: the line is the second line of the record, in both languages ("th|en")
        pts = [(s['lng'], s['lat'], 0 if s['status'] == 'operating' else 1, None, s['id'], txt(s.get('name')), txt(s.get('nameEn')),
                f"{line_of(s, 'name')}|{line_of(s, 'nameEn')}") for s in rows if ok(s.get('lng'), s.get('lat'))]
        return ({'records': len(rows), 'th': 'สถานีราง หนึ่งรายการต่อหนึ่งสาย สถานีเปลี่ยนสายนับตามจำนวนสาย ไม่รวมสถานีที่ยังยืนยันไม่ได้', 'en': 'rail stations, one record per line (an interchange counts once per line); unverified stations left out'},
                [{'id': 'operating', 'th': 'เปิดให้บริการ', 'en': 'Operating'}, {'id': 'construction', 'th': 'กำลังก่อสร้าง', 'en': 'Under construction'}], None,
                {'asOf': m.get('asOf'), 'release': m.get('release')}, pts)
    if ds_id == 'university':
        s = d['sites']
        types = [('autonomous', 'มหาวิทยาลัยในกำกับ', 'Autonomous university'), ('public', 'มหาวิทยาลัยรัฐ', 'Public university'),
                 ('rajabhat', 'มหาวิทยาลัยราชภัฏ', 'Rajabhat university'), ('rmut', 'มหาวิทยาลัยเทคโนโลยีราชมงคล', 'Rajamangala University of Technology'),
                 ('private', 'มหาวิทยาลัยเอกชน', 'Private university'), ('private_other', 'สถาบันเอกชนอื่น', 'Other private institution'),
                 ('open', 'มหาวิทยาลัยเปิด', 'Open university'), ('outside', 'สถาบันนอกสังกัด อว.', 'Institution outside MHESI')]
        ti = {k: i for i, (k, _, _) in enumerate(types)}
        unis = d['universities']
        pts = []
        for i in range(len(s['key'])):
            if ok(s['lon'][i], s['lat'][i]):
                u = unis[s['uni'][i]] if isinstance(s['uni'][i], int) and 0 <= s['uni'][i] < len(unis) else {}
                pts.append((s['lon'][i], s['lat'][i], ti.get(u.get('type'), ti['outside']), None, s['key'][i], txt(s['name'][i]), '', ''))
        return ({'records': len(s['key']), 'th': 'วิทยาเขตและพื้นที่ของมหาวิทยาลัยที่ทีมวิจัยตรวจ นับเป็นแห่ง ไม่แบ่งนักศึกษาตามจุด', 'en': 'university campuses and sites the research team checked, counted as places; students are not split by point'},
                [{'id': a, 'th': b, 'en': e} for a, b, e in types], None, {'readOn': m.get('readOn'), 'checkedOn': m.get('checkedOn')}, pts)
    if ds_id == 'housingestate':
        # (0.8.0) the DOL land-allocation records of the production snapshot, at the point production draws for each
        # (data/record-points.json: degrees × 100,000, the demo's own decoding); plots are the record's reported total;
        # the records the demo holds (`held`) stay out; kinds by the plot type that holds most of a record's plots
        pp = json.load(open(os.path.join(os.path.dirname(path), 'record-points.json'), encoding='utf-8'))
        c = d['cols']
        held = set(d.get('held') or [])
        if len(pp['x']) != len(c['id']):
            raise SystemExit('housingestate: record-points.json and records.json differ in length')
        types = [('detached', 'บ้านเดี่ยว', 'Detached houses'), ('twin', 'บ้านแฝด', 'Semi-detached houses'), ('row', 'บ้านแถว', 'Row houses'),
                 ('commercial', 'อาคารพาณิชย์', 'Shophouses'), ('land', 'ที่ดินเปล่า', 'Vacant plots'), ('other', 'อื่น ๆ', 'Other')]
        pts = []
        keep = [i for i in range(len(c['id'])) if i not in held]
        alt = d.get('alt') or {}
        for i in keep:
            lon, lat = pp['x'][i] / 1e5, pp['y'][i] / 1e5
            t = c['t'][i] or [0] * 6
            g = max(range(len(t)), key=lambda k: t[k]) if any(t) else 5
            # the record's own name, else the other name the demo shows for it (a government or extension name)
            a_ = alt.get(str(i)) or {}
            nm = txt(c['name'][i]) or txt(a_.get('gov')) or txt(a_.get('ext')) or txt(a_.get('alt'))
            if ok(lon, lat):
                pts.append((lon, lat, g, pos(c['n'][i]), c['id'][i], nm, '', ''))
        return ({'records': len(keep), 'th': 'ใบอนุญาตจัดสรรที่ดินของกรมที่ดินในฐาน production ที่จุดซึ่ง production วาด ไม่ใช่จำนวนหมู่บ้าน', 'en': 'DOL land-allocation permits of the production snapshot, at the point production draws; not a count of villages'},
                [{'id': a_, 'th': b_, 'en': e_} for a_, b_, e_ in types],
                {'id': 'plots', 'th': 'แปลง', 'en': 'plots', 'noteTh': 'แปลงที่ใบอนุญาตรายงาน ไม่ใช่บ้านที่สร้างแล้วหรือคนอยู่', 'noteEn': 'plots the permit reports, not houses built or people living'},
                {'readOn': m.get('readOn')}, pts)
    if ds_id == 'tourism':
        # (0.8.0) the attractions of CityMETER · Tourism (kind 0): places; its dated activities and tourism communities are
        # other grains and stay in that demo
        c = d['cols']
        groups = [g for g in d['groups'] if g['kind'] == 'attraction']
        gi = {d['groups'].index(g): k for k, g in enumerate(groups)}
        rows_ = [i for i in range(len(c['key'])) if c['kind'][i] == 0]
        pts = [(c['lon'][i], c['lat'][i], gi.get(c['group'][i], len(groups) - 1), None, c['key'][i], txt(c['name'][i]), txt(c['nameEn'][i]), '')
               for i in rows_ if ok(c['lon'][i], c['lat'][i])]
        return ({'records': len(rows_), 'th': 'แหล่งท่องเที่ยวรายแห่งของทะเบียนการท่องเที่ยว ไม่รวมกิจกรรมตามวันที่และชุมชนท่องเที่ยว', 'en': 'attractions of the tourism register, one per place; dated activities and tourism communities left out'},
                [{'id': g['id'], 'th': g['th'], 'en': g['en']} for g in groups], None,
                {'readOn': m.get('readOn'), 'checkedOn': m.get('checkedOn')}, pts)
    if ds_id in SHOPS:
        # (0.25.0) a shop demo: the listings that pass its own count rule, at the point it draws as verified — the shop's own, or
        # that of the centre or the place it is in; the others are counted in their province (`unplaced`)
        kinds = shop_kinds(path)
        gi = {k['key']: n for n, k in enumerate(kinds)}
        rows = [r for r in d['rows'] if r.get('cohort') == 'listed']
        pts, rest, by = [], Counter(), Counter()
        for r in rows:
            if r.get('placed') in ('own', 'venue', 'host') and ok(r.get('longitude'), r.get('latitude')):
                pts.append((r['longitude'], r['latitude'], gi.get(r.get('segment'), len(kinds) - 1), None, r['id'], shop_name(r), '', ''))
                by[r['placed']] += 1
            else:
                rest[txt(r.get('province'))] += 1
        return ({'records': len(rows), 'th': m['countRuleTh'], 'en': m['countRule'], 'unplaced': rest, 'placedBy': dict(sorted(by.items()))},
                [{'id': k['key'], 'th': k['th'], 'en': k['en']} for k in kinds], None, {'asOf': m.get('asOf'), 'readOn': m.get('readOn')}, pts)
    if ds_id == 'arts':
        # (0.25.0) the places to learn that pass the register's count rule, at a point the register cites, matched or took from the place
        # they are in; a point as a source gave it (`raw`) waits for a check
        c, V = d['cols'], d['vocab']['point']
        keep = [i for i in range(len(c['key'])) if d['kinds'][c['kind'][i]]['id'] == 'listed']
        pts, rest, by = [], Counter(), Counter()
        for i in keep:
            how = V[c['point'][i]]
            if how in ('own', 'cited', 'venue') and ok(c['lon'][i], c['lat'][i]):
                pts.append((c['lon'][i], c['lat'][i], c['group'][i], None, c['key'][i], txt(c['name'][i]), '', ''))
                by[how] += 1
            else:
                p_ = c['province'][i]
                rest[d['provinces'][p_] if isinstance(p_, int) and 0 <= p_ < len(d['provinces']) else ''] += 1
        return ({'records': len(keep), 'th': m['countRuleTh'], 'en': m['countRule'], 'unplaced': rest, 'placedBy': dict(sorted(by.items()))},
                [{'id': g['id'], 'th': g['th'], 'en': g['en']} for g in d['groups']], None, {'asOf': m.get('asOf'), 'checkedOn': m.get('checkedOn')}, pts)
    raise SystemExit(f'unknown dataset {ds_id}')


def utm_area(geom):
    """Area in m² in UTM 47N (west of 102°E) or 48N, the metric CRS the registry names for its own areas."""
    from pyproj import Transformer
    from shapely.ops import transform
    zone = 32647 if geom.centroid.x < 102 else 32648
    return transform(Transformer.from_crs(4326, zone, always_xy=True).transform, geom).area


# The registry's tabs were renamed on 2026-11-25 to the layout of the other research sheets of the Dataset
# Registry (its 00_README holds the table of contents, old name beside new; the gids did not change). The build
# reads a tab by its new name or by its old one, never both, so an export from before the rename still builds.
REGISTRY_TABS = {'ชื่อกลาง': '01_NEIGHBOURHOODS', 'หลักฐานบทบาท': '08_ROLE_EVIDENCE', 'ย่านที่พัก 268': '19_LODGING_SCREEN'}
REGISTRY_TABS_RENAMED_ON = '2026-11-25'
REGISTRY_TAB_READ = {}  # old name -> the tab name this export has (recorded in the data's provenance)


# The columns the build reads by position, checked against their header (the registry's own column names, read from
# the sheet on 2026-11-25): a moved or renamed column stops the build instead of being read as another field.
# (0.5.0) the name source of the codes the registry admitted from its commercial screen (2026-11-25 and 26)
SCREEN_NAME_SOURCE = 'ร่างชื่อจากผลคัดย่านการค้า'

REGISTRY_COLUMNS = {
    'ชื่อกลาง': {1: 'ชื่อย่านกลาง', 2: 'จังหวัด', 3: 'ที่มาของชื่อ', 7: 'บทบาทที่เสนอจากหลักฐาน', 9: 'รหัสย่านใช้งานปัจจุบัน',
                 10: 'ชื่อย่านใช้งานปัจจุบัน', 11: 'สถานะรหัสเดิม'},
    'หลักฐานบทบาท': {0: 'รหัสย่านกลาง', 3: 'บทบาทย่าน', 4: 'สถานะ'},
}


def registry_tab_on(old, on):
    """The registry tab's name on a date (ISO YYYY-MM-DD, checked): the old name before the rename, the new one from
    that day."""
    return REGISTRY_TABS[old] if date.fromisoformat(on) >= date.fromisoformat(REGISTRY_TABS_RENAMED_ON) else old


def registry_tables(xlsx):
    wb = openpyxl.load_workbook(xlsx, read_only=True, data_only=True)
    def rows(name):
        new = REGISTRY_TABS.get(name)
        found = [n for n in (new, name) if n and n in wb.sheetnames]
        if len(found) != 1:
            renamed = f' (renamed {new!r} on {REGISTRY_TABS_RENAMED_ON})' if new else ''
            sys.exit(f'registry export: tab {name!r}{renamed}: found {found or "neither"}')
        REGISTRY_TAB_READ[name] = found[0]
        ws = wb[found[0]]
        out = [['' if v is None else v for v in r] for r in ws.iter_rows(values_only=True)]
        width = max(len(r) for r in out)
        out = [r + [''] * (width - len(r)) for r in out]
        for i, want in REGISTRY_COLUMNS.get(name, {}).items():
            got = str(out[0][i]).strip() if i < len(out[0]) else ''
            if got != want:
                sys.exit(f'registry export: tab {found[0]!r} column {i + 1} is headed {got!r}; the build reads it as {want!r}')
        return out[0], out[1:]
    return rows


def spearman(x, y):
    n = len(x)
    def ranks(v):
        order = sorted(range(n), key=lambda i: v[i])
        r = [0.0] * n
        i = 0
        while i < n:
            j = i
            while j + 1 < n and v[order[j + 1]] == v[order[i]]:
                j += 1
            avg = (i + j) / 2 + 1
            for k in range(i, j + 1):
                r[order[k]] = avg
            i = j + 1
        return r
    rx, ry = ranks(x), ranks(y)
    mx, my = sum(rx) / n, sum(ry) / n
    sxy = sum((a - mx) * (b - my) for a, b in zip(rx, ry))
    sxx = sum((a - mx) ** 2 for a in rx)
    syy = sum((b - my) ** 2 for b in ry)
    return sxy / math.sqrt(sxx * syy) if sxx > 0 and syy > 0 else 0.0


def share_rank(items, key):
    """Rank items by key descending; equal values share the better rank (1, 2, 2, 4)."""
    order = sorted(items, key=lambda i: -key(i))
    out = {}
    for n, i in enumerate(order):
        out[i] = n + 1 if n == 0 or key(order[n - 1]) != key(i) else out[order[n - 1]]
    return out


# --------------------------------------------------------------------------------------------------------------- build
# (0.8.0) The registry's national review of 2026-11-28 (owner 2026-11-28 19:36: use the updated records ChatGPT added to the sheet): national-commercial-district-review.geojson of CityMETER-commercial-district-173-boundaries.zip, the
# registry's folder in Drive (one feature per principal code: 828 outlines it checked, 173 it holds for the owner's
# review). Its states, and the gates it puts on its own outlines, decide what this demo draws and counts:
REVIEW_SERVED_STATES = {'published_draft': 'base', 'qa_outline_accepted': 'outline', 'qa_site_outline_accepted': 'site',
                        'qa_physical_draft_needs_scope': 'physical'}
REVIEW_HELD_STATES = {'pending_owner_review_commercial_polygon': 'owner', 'reference_ready_pending_outline': 'outline'}
MERGED_STATE = 'merged_into_other_code'   # (0.10.0) rule MERGE of the registry: the code joined another, its alias
REVIEW_GATES_FALSE = ('production_count_eligible', 'count_eligible', 'counts_within_boundary_eligible', 'release_eligible',
                      'commercial_counts_eligible', 'operational_boundary_eligible')
REVIEW_GATES_SET = ('release_gate', 'publication_gate', 'source_publication_gate', 'publication_state')
REVIEW_OVERLAP_M2 = 1.0   # a seam sliver below this is the registry's own rounding (its file: none over 0.000001 m²)


def check_display(fc):
    """(0.10.3) The display outlines as the map draws them: shapes that cross themselves, and pairs that overlap by more
    than 0.01 m² (UTM 47N)."""
    import shapely, pyproj, numpy as np
    from shapely.geometry import shape
    tf = pyproj.Transformer.from_crs('EPSG:4326', 'EPSG:32647', always_xy=True)
    geoms = [shapely.transform(shape(f['geometry']), lambda c: np.column_stack(tf.transform(c[:, 0], c[:, 1]))) for f in fc['features']]
    invalid = sum(1 for g in geoms if not g.is_valid)
    fixed = [shapely.make_valid(g) for g in geoms]
    tree, pairs, worst = shapely.STRtree(fixed), 0, 0.0
    for i, g in enumerate(fixed):
        for j in tree.query(g, predicate='intersects'):
            if j > i:
                ov = g.intersection(fixed[j]).area
                worst = max(worst, ov)
                pairs += ov > 0.01
    return {'invalid': invalid, 'pairsOver001m2': int(pairs), 'maxOverlapM2': round(worst, 4)}
# the registry's column «role_check» (01_NEIGHBOURHOODS, 2026-11-27/28): the form of the commercial place, read where it
# names one ('อื่น' names none)
FORMS = {'ตลาด': 'market', 'ถนนการค้า': 'street', 'ถนนคนเดิน': 'walking', 'ไนท์มาร์เก็ต': 'night', 'ย่านศูนย์การค้า': 'centre'}
CODE_STATUS = {'รหัสย่านหลักใช้งาน': 'principal', 'รหัสเดิมอ้างย่านหลัก ไม่วาดรูปซ้ำ': 'alias', 'ชื่อกว้าง/มุมมองรวม': 'collection',
               'คัดออกตามคำตัดสินเจ้าของ': 'removed',
               # (0.10.0) rule MERGE of the review's r11: the code joined the active code in column «รหัสหลัก», like an alias
               'รวมเข้ารหัสย่านใช้งาน': 'alias'}


def owner_on(p, default):
    """The day the owner approved an outline after his own document and field check (owner_decision 'approved_<date>')."""
    d = str(p.get('owner_decision') or '')
    return d.split('_', 1)[1] if d.startswith('approved_') and len(d) == len('approved_2026-11-28') else default


def review_gates(p):
    """The serving and counting gates the review set puts on one of its outlines (none open: the outline is served)."""
    out = ['not_for_public_serving'] if p.get('not_for_public_serving') is True else []
    out += [k for k in REVIEW_GATES_FALSE if p.get(k) is False]
    out += [f'{k}={p[k]}' for k in REVIEW_GATES_SET if p.get(k) is not None]
    return out


def assemble_delivered(a, prov, dopa, province_of):
    """(0.8.0) The neighbourhoods of the base release (its rows, in its order, on its exact counting outlines) with the
    outlines the registry's national review updates or adds, every gate of the review kept. A base outline the review
    leaves as published stays byte for byte the base release's; one it replaces takes the review's outline; a code it
    adds is drawn when its outline passes every gate, else it is a held code (searchable, never counted)."""
    base = json.load(open(a.base, encoding='utf-8'))
    bgeo = {f['properties']['canonical_id']: f for f in json.load(open(a.base_outlines, encoding='utf-8'))['features']}
    rv = json.load(open(a.review, encoding='utf-8'))
    review = {f['properties']['canonical_id']: f for f in rv['features']}
    brow = {r['id']: r for r in base['rows']}
    bpend = {p['id']: p for p in base['pending']}
    if set(bgeo) != set(brow):
        sys.exit(f'{a.base_outlines}: {len(bgeo)} outlines for {len(brow)} rows of the base release')
    hdr_c, central = registry_tables(a.registry)('ชื่อกลาง')
    reg, status = {}, {}
    for r in central:
        code = str(r[0]).strip()
        if not code.startswith('CMN-TH-'):
            continue
        st = CODE_STATUS.get(str(r[11]).strip())
        if st is None:
            sys.exit(f'{code}: code status {str(r[11])!r} is not one the build reads')
        reg[code], status[code] = r, st
    principal = [c for c in reg if status[c] == 'principal']
    collections = [c for c in reg if status[c] == 'collection']
    removed = [c for c in reg if status[c] == 'removed']
    alias_codes = {c: str(reg[c][9]).strip() for c in reg if status[c] == 'alias'}
    # (0.10.0) a code the review merged into another (rule MERGE: state merged_into_other_code, merged_into the code that
    # stays) keeps its feature in the review and becomes an alias of that code: never principal, never drawn or counted
    merged = {c: str(f['properties'].get('merged_into') or '').strip() for c, f in review.items()
              if f['properties'].get('state') == MERGED_STATE}
    for c, into in merged.items():
        if into not in review or into in merged:
            sys.exit(f'{c}: merged into {into!r}, which is not a code the review keeps')
        if c in alias_codes and alias_codes[c] != into:
            sys.exit(f'{c}: merged into {into} by the review but an alias of {alias_codes[c]} in the registry')
        alias_codes[c] = into
    # (0.10.1) a principal code the registry admitted after the review was cut has no feature in it yet: with
    # --allow-unreviewed it is a held name (searchable, never drawn or counted) until a delivery carries it
    unreviewed = sorted(set(principal) - set(review))
    if set(review) - set(merged) - set(principal) or (unreviewed and not a.allow_unreviewed):
        sys.exit(f'{a.review}: {len(set(review) - set(merged) - set(principal))} codes not principal in the registry, '
                 f'{len(unreviewed)} principal codes missing' + (' (--allow-unreviewed holds them as names)' if unreviewed else ''))
    bad_alias = [c for c, p in alias_codes.items() if p not in review]
    if bad_alias:
        sys.exit(f'{bad_alias[0]}: an alias code points to {alias_codes[bad_alias[0]]!r}, not a principal code')
    if set(collections) != {p['id'] for p in base['pending'] if p['status'] == 'collection'}:
        sys.exit('the registry\'s collection names are not the base release\'s')
    by_name = {f['properties']['name']: f['properties']['id'] for f in prov['features']}
    name_of = lambda c: str(reg[c][1]).strip()
    prov_of_reg = lambda c: by_name.get(str(reg[c][2]).strip(), '')

    # (0.8.2) the owner keeps the base outline of these codes where the review drew another (review-overrides)
    ov = json.load(open(a.review_overrides, encoding='utf-8')) if a.review_overrides else {}
    keep_base = {x['id'] for x in ov.get('keepBase', [])}
    for x in ov.get('keepBase', []) + ov.get('keepReview', []):
        if x['id'] not in brow:
            sys.exit(f"{a.review_overrides}: {x['id']} is not a row of the base release")
    # (0.9.1) the day the review served this very outline: its previous delivery's when that one served the same geometry
    # (by the feature's geometry_sha256) with every gate open, otherwise this delivery's — so the page dates each outline
    # by when the registry first served it, not by the latest file
    prior = {}
    if a.review_prior:
        for f_ in json.load(open(a.review_prior, encoding='utf-8'))['features']:
            q = f_['properties']
            prior[q['canonical_id']] = (q.get('state'), q.get('geometry_sha256'), review_gates(q), bool(f_['geometry']))
    def served_on(code, p):
        q = prior.get(code)
        if q and q[0] in REVIEW_SERVED_STATES and not q[2] and q[3] and q[1] and q[1] == p.get('geometry_sha256'):
            return a.review_prior_on
        return a.review_on
    closed, revised, served_new, mismatch, base_merged, base_held = [], [], [], [], [], []
    for r in base['rows']:
        f = review[r['id']]
        p = f['properties']
        if r['id'] in merged:
            base_merged.append(r['id'])
            continue
        if r['id'] not in keep_base and (p['state'] not in REVIEW_SERVED_STATES or review_gates(p) or not f['geometry']):
            if not a.allow_base_held:
                sys.exit(f"{r['id']}: an outline of the base release is {p['state']} in the review {review_gates(p)} "
                         f"(--allow-base-held makes it a held name)")
            base_held.append(r['id'])
            continue
        if r['id'] in keep_base:
            p = {**p, 'state': 'published_draft'}   # served as the base release served it, on the owner's word
        gates = review_gates(p)
        if p['state'] not in REVIEW_SERVED_STATES or gates or not f['geometry']:
            sys.exit(f"{r['id']}: an outline of the base release is {p['state']} in the review {gates}")
        props = {'canonical_id': r['id'], 'name_th': name_of(r['id']), 'source_province_codes': [],
                 'name_status': r['nameStatus'], 'field_verified': r['fieldVerified'], '_kind': r.get('kind') or 'registry',
                 '_base': r, '_province': r['province'], '_role_th': str(reg[r['id']][7])}
        if p['state'] == 'published_draft':
            bp = bgeo[r['id']]['properties']
            area = bp.get('registry_area_m2')
            if area is None or round(area, 2) != r['areaM2']:
                area = r['areaM2']
            closed.append({'type': 'Feature', 'geometry': bgeo[r['id']]['geometry'], 'properties': {
                **props, 'area_m2': area, 'neighbourhood_reference_point': r['ref']}})
        else:
            geom = shape(f['geometry'])
            ref = [float(v) for v in p['reference_point_lon_lat']]
            rev_ = {'on': served_on(r['id'], p), 'scope': REVIEW_SERVED_STATES[p['state']], 'prevAreaM2': r['areaM2'],
                    'scopeTh': (p.get('scope_th') or '').strip(),
                    **({'owner': owner_on(p, a.review_on)} if p.get('field_attested_by_owner') else {})}
            closed.append({'type': 'Feature', 'geometry': f['geometry'], 'properties': {
                **props, 'area_m2': utm_area(geom), 'neighbourhood_reference_point': ref, '_revised': rev_}})
            revised.append(r['id'])
    held, gated = [(c, 'base') for c in base_held] + [(c, 'unreviewed') for c in unreviewed], {}
    for code, f in review.items():
        if code in brow or code in merged:
            continue
        p = f['properties']
        if p['state'] in REVIEW_HELD_STATES:
            held.append((code, REVIEW_HELD_STATES[p['state']]))
            continue
        if p['state'] not in REVIEW_SERVED_STATES or not f['geometry']:
            if p['state'] in REVIEW_SERVED_STATES or not a.allow_base_held:
                sys.exit(f"{code}: state {p['state']!r} without an outline the build reads")
            held.append((code, p['state']))
            continue
        gates = review_gates(p)
        if gates:
            held.append((code, 'gated'))
            gated[code] = gates
            continue
        ref = [float(v) for v in p['reference_point_lon_lat']]
        pid = prov_of_reg(code) or province_of(*ref)
        if prov_of_reg(code) and province_of(*ref) and province_of(*ref) != prov_of_reg(code):
            mismatch.append(code)
        bp = bpend.get(code) or {}
        closed.append({'type': 'Feature', 'geometry': f['geometry'], 'properties': {
            'canonical_id': code, 'name_th': name_of(code), 'area_m2': utm_area(shape(f['geometry'])),
            'neighbourhood_reference_point': ref, 'source_province_codes': [],
            'name_status': 'draft_pending_local_name_validation', 'field_verified': False, '_kind': 'review',
            '_province': pid, '_role_th': str(reg[code][7]), '_lodging': bp.get('lodging'),
            '_review': {'on': served_on(code, p), 'scope': REVIEW_SERVED_STATES[p['state']], 'scopeTh': (p.get('scope_th') or '').strip(),
                        **({'was': bp['screen']} if bp.get('screen') else {}),
                        **({'owner': owner_on(p, a.review_on)} if p.get('field_attested_by_owner') else {})}}})
        served_new.append(code)
    # the review's own topology check is on its own outlines; here the base release's outlines meet the new ones
    shp = [shape(f['geometry']) for f in closed]
    tree = STRtree(shp)
    over, worst = 0, 0.0
    first_new = len(base['rows']) - len(base_merged) - len(base_held)   # the base rows the page still draws come first
    for i in range(len(closed)):
        if i < first_new and closed[i]['properties'].get('_revised') is None:
            continue
        for k in tree.query(shp[i]):
            k = int(k)
            if k == i or (k < i and (k >= first_new or closed[k]['properties'].get('_revised') is not None)):
                continue
            both = shp[i].intersection(shp[k])
            if both.is_empty:
                continue
            m2 = utm_area(both)
            if m2 >= REVIEW_OVERLAP_M2:
                sys.exit(f"{closed[i]['properties']['canonical_id']} overlaps {closed[k]['properties']['canonical_id']} by {m2:.2f} m²")
            if m2 > 0:
                over += 1
                worst = max(worst, m2)
    # the held codes: the base release's pending entries first (as they were), then the review's other codes
    pend, still = [], {c for c, _ in held}
    why = dict(held)
    for code in base_held:
        r_ = brow[code]
        pend.append({'id': code, 'name': name_of(code), 'province': r_['province'], 'status': 'held', 'related': [], 'review': 'base'})
    for p_ in base['pending']:
        if p_['status'] == 'collection':
            pend.append({**p_, 'name': name_of(p_['id'])})
        elif p_['id'] in still:
            pend.append({**p_, 'name': name_of(p_['id']), 'review': why[p_['id']]})
    for code in principal:
        if code in still and code not in bpend and code not in base_held:
            pv = prov_of_reg(code) or (province_of(*review[code]['properties']['reference_point_lon_lat']) if code in review else '')
            if not pv:
                sys.exit(f'{code}: a held code without a province the build can name')
            # an unreviewed code is the registry's own held name, not the review's (the kind filter reads `review`)
            pend.append({'id': code, 'name': name_of(code), 'province': pv, 'status': 'held', 'related': [],
                         **({} if why[code] == 'unreviewed' else {'review': why[code]})})
    lodging = {r['id']: r['lodging'] for r in base['rows'] if r.get('lodging')}
    lodging.update({p_['id']: p_['lodging'] for p_ in base['pending'] if p_.get('lodging')})
    states = Counter(f['properties']['state'] for f in review.values())
    gate_names = Counter(g.split('=')[0] for gs in gated.values() for g in gs)
    print(f"review            base={len(base['rows'])} (merged {len(base_merged)} · held {len(base_held)}) merged={len(merged)} revised={len(revised)} new={len(served_new)} held={len(held)} "
          f"(owner {sum(1 for _, w in held if w == 'owner')} · outline {sum(1 for _, w in held if w == 'outline')} · gated {len(gated)}) "
          f"slivers={over} max={worst:.3f} m2 provinceMismatch={len(mismatch)} unreviewed={len(unreviewed)}", file=sys.stderr)
    extra = {
        'principal': len(principal), 'collections': len(collections), 'removed': len(removed), 'aliasCodes': dict(sorted(alias_codes.items())),
        'base': len(base['rows']), 'revised': revised, 'new': served_new, 'held': held, 'baseMeta': base['meta'],
        'merged': dict(sorted(merged.items())), 'baseMerged': base_merged, 'baseHeld': base_held,
        'review': {
            'title': 'ผลตรวจขอบย่านการค้าของทะเบียน 1,001 รหัส (รอบ 4)', 'titleEn': "The registry's review of commercial neighbourhood outlines, 1,001 codes (round 4)",
            'on': a.review_on, 'file': os.path.basename(a.review), 'sha256': sha256_file(a.review),
            **({'prior': {'file': os.path.basename(a.review_prior), 'sha256': sha256_file(a.review_prior), 'on': a.review_prior_on,
                          'note': 'an outline the prior delivery served with the same geometry keeps its day'}} if a.review_prior else {}),
            'baseGeometrySha256': rv.get('base_geometry_sha256'), 'releaseGate': rv.get('release_gate'),
            'states': dict(sorted(states.items())), 'served': first_new + len(served_new), 'servedNew': len(served_new),
            'revised': len(revised), 'gated': len(gated), 'gates': dict(sorted(gate_names.items())),
            'heldOwner': sum(1 for _, w in held if w == 'owner'), 'heldOutline': sum(1 for _, w in held if w == 'outline'),
            'unreviewed': len(unreviewed),
            'baseOutlines': {'file': os.path.basename(a.base_outlines), 'sha256': sha256_file(a.base_outlines),
                             'release': base['meta'].get('release') or '0.7.10',
                             'check': 'the base release\'s counts, subgroups, figures and records shards recounted on these outlines: equal byte for byte'},
            'slivers': {'count': over, 'maxM2': round(worst, 3), 'limitM2': REVIEW_OVERLAP_M2},
            'provinceMismatch': len(mismatch),
            **({'ownerOverrides': {'file': os.path.basename(a.review_overrides), 'sha256': sha256_file(a.review_overrides),
                                   'on': ov['owner']['on'], 'keepBase': sorted(keep_base),
                                   'keepReview': sorted(x['id'] for x in ov.get('keepReview', []))}} if ov else {}),
        },
    }
    m = base['meta']
    # (0.8.0) the commercial screen's codes that the registry's review drew (their review row says the code was the screen's)
    # are counted apart from the ones it left without an outline, so the screen's codes still add up
    screen_meta = dict(m.get('screen') or {})
    if screen_meta:
        by_review = sum(1 for f in closed if (f['properties'].get('_review') or {}).get('was') == 'commercial')
        screen_meta['drawnByReview'] = by_review
        screen_meta['undrawn'] = screen_meta.get('undrawn', 0) - by_review
    gone = set(base_merged) | set(base_held)
    return SimpleNamespace(closed=closed, pending=[], feats=[], n_registry=sum(1 for r in base['rows'] if (r.get('kind') or 'registry') == 'registry' and r['id'] not in gone),
                           lodging=lodging, lod_pending=[], lod_meta=m.get('lodging'), admit=(m.get('lodging') or {}).get('aliases') or {},
                           admitted_sha=((m.get('registry') or {}).get('admitted') or {}).get('rowsSha256', ''),
                           scr_pending=[], scr_meta=screen_meta or None, scr_codes=[], amendments=((m.get('amendments') or {}).get('items') or []),
                           prev_closed=set(), canon_path=None, revision=None, pend=pend, extra=extra)


def assemble_current(a):
    """(0.9.0) The neighbourhoods of the current release (its rows, in its order) on their exact counting outlines, to count
    the datasets again without touching an outline: names, kinds, areas, reference points, the registry's fields and the
    held codes stay as the release has them. --current-outlines is private (one feature per row); it must reproduce the
    release's counts of every dataset whose input did not change (checked by the build's caller before a release)."""
    cur = json.load(open(a.current, encoding='utf-8'))
    geo = {f['properties']['canonical_id']: f for f in json.load(open(a.current_outlines, encoding='utf-8'))['features']}
    if set(geo) != {r['id'] for r in cur['rows']}:
        sys.exit(f'{a.current_outlines}: {len(geo)} outlines for {len(cur["rows"])} rows of the current release')
    closed = []
    for r in cur['rows']:
        props = {'canonical_id': r['id'], 'name_th': r['name'], 'area_m2': r['areaM2'], 'neighbourhood_reference_point': r['ref'],
                 'source_province_codes': [], 'name_status': r.get('nameStatus', ''), 'field_verified': r.get('fieldVerified', False),
                 '_kind': r.get('kind') or 'registry', '_base': r, '_province': r['province'], '_role_th': ''}
        if r.get('review'):
            props['_review'] = r['review']
        if r.get('revised'):
            props['_revised'] = r['revised']
        closed.append({'type': 'Feature', 'geometry': geo[r['id']]['geometry'], 'properties': props})
    m = cur['meta']
    return SimpleNamespace(closed=closed, pending=[], feats=[], n_registry=(m.get('totals') or {}).get('closed', 0),
                           lodging={}, lod_pending=[], lod_meta=m.get('lodging'), admit=(m.get('lodging') or {}).get('aliases') or {},
                           admitted_sha=((m.get('registry') or {}).get('admitted') or {}).get('rowsSha256', ''),
                           scr_pending=[], scr_meta=m.get('screen'), scr_codes=[], amendments=((m.get('amendments') or {}).get('items') or []),
                           prev_closed=set(), canon_path=None, revision=None, pend=list(cur['pending']), extra=None, current=cur)


def assemble_bundle(a, prov, dopa, province_of):
    """The neighbourhoods of the registry bundle, its lodging screen, the commercial screen and the owner's amendments
    (releases 0.1.0 … 0.7.10): the assembly every release up to 0.7.10 was built with."""
    canon_path = os.path.join(a.bundle, 'national-gis', 'canonical-boundaries.geojson')
    canon = json.load(open(canon_path, encoding='utf-8'))
    revision = json.load(open(os.path.join(a.bundle, 'national-gis', 'revision-summary.json'), encoding='utf-8'))
    # ----- neighbourhoods (closed draft outlines in canonical order)
    feats = canon['features']
    closed = [f for f in feats if f['geometry']]
    pending = [f for f in feats if not f['geometry']]
    n_registry = len(closed)
    for f in closed:
        f['properties']['_kind'] = 'registry'
    # ----- owner amendments (0.2.4): a registry outline the owner asked to change, drawn by the registry's own rules
    # (scripts/draw-outline-amendment.py, DATA_METHOD.md §2b). Applied only to the outline it was drawn from (its SHA-256),
    # only adding area and overlapping no other outline; the area is measured in UTM as the registry measures its own.
    # (0.3.0) Or redrawn by the owner's rule from the basemap (scripts/draw-outline-rule.browser.js, scripts/rule-outlines.py,
    # DATA_METHOD.md §2c): the same checks, and a lodging area's draft outline too, once the drafts have joined.
    amendments, deferred = [], []
    geometry_sha = lambda g: hashlib.sha256(json.dumps(g, sort_keys=True, separators=(',', ':')).encode()).hexdigest()

    def amend(am, f, others):
        ap_ = am['properties']
        if f is None or geometry_sha(f['geometry']) != ap_['registry_geometry_sha256']:
            sys.exit(f"{ap_['canonical_id']}: the registry outline is not the one the amendment was drawn from; redraw it")
        new, old = shape(am['geometry']), shape(f['geometry'])
        lost = old.difference(new)
        if not lost.is_empty and utm_area(lost) >= 0.01:
            sys.exit(f"{ap_['canonical_id']}: the amendment would take area from the registry outline")
        for g in others:
            both = shape(g['geometry']).intersection(new) if g is not f else None
            if both is not None and not both.is_empty and utm_area(both) >= 0.1:
                sys.exit(f"{ap_['canonical_id']}: the amendment overlaps {g['properties']['canonical_id']}")
        f['geometry'] = am['geometry']
        f['properties']['area_m2'] = utm_area(new)
        f['properties']['_amended'] = ap_['amended_on']
        amendments.append({
            'id': ap_['canonical_id'], 'name': ap_['name_th'], 'on': ap_['amended_on'], 'by': 'owner',
            'registryAreaM2': ap_['registry_area_m2'], 'areaM2': round(f['properties']['area_m2'], 2),
            'includes': [{'th': x['name_th'], 'en': x['name_en'], 'osm': x['source_id']} for x in ap_['includes']],
            'rules': ap_['rules'], 'crossings': ap_['crossings'], 'osm': ap_['osm'],
            'statusTh': ap_['status_th'], 'statusEn': ap_['status_en'],
            **({'rule': ap_['rule']} if ap_.get('rule') else {}),
        })
        print(f"amended           {ap_['canonical_id']} {ap_['registry_area_m2']:.0f} → {f['properties']['area_m2']:.0f} m2", file=sys.stderr)

    if a.outline_amendments:
        by_code = {f['properties']['canonical_id']: f for f in closed}
        for am in json.load(open(a.outline_amendments, encoding='utf-8'))['features']:
            if am['properties']['canonical_id'] not in by_code and am['properties'].get('rule'):
                deferred.append(am)  # a lodging area's draft outline: amended once the drafts have joined
                continue
            amend(am, by_code.get(am['properties']['canonical_id']), closed)
    prev_closed = set()
    if a.prev_canonical:
        prev_closed = {f['properties']['canonical_id'] for f in json.load(open(a.prev_canonical, encoding='utf-8'))['features'] if f['geometry']}

    # ----- lodging review (0.2.0): the 268 proposals of the registry's lodging screen. The 79 new areas (LP-NEW) become
    # neighbourhoods of this demo (owner 2026-11-18); those with a review draft are appended after the registry's
    # outlines (none overlaps them: measured 0), the others are searchable. (0.2.1) The registry admitted all 79 as
    # central codes on 2026-11-18 (owner: include all 79): CMN-TH-<hex> replaces LP-NEW-<hex>, the old ids stay as aliases.
    lodging, lod_pending, lod_meta = {}, [], None
    admit, admitted_sha = {}, ''
    if a.admitted:
        spec = json.load(open(a.admitted, encoding='utf-8'))
        admit = {'LP-NEW-' + s_[0]: 'CMN-TH-' + s_[0] for s_ in spec['spec']}
        admitted_sha = spec['blockSha']
    if a.lodging:
        ledger = json.load(open(os.path.join(a.lodging, 'decision-ledger.json'), encoding='utf-8'))
        drafts = {f['properties']['proposal_group_id']: f for f in
                  json.load(open(os.path.join(a.lodging, 'boundaries', 'current-all268-review-drafts.geojson'), encoding='utf-8'))['features']}
        new_ids = {g['proposal_group_id'] for g in ledger if not g['existing_canonical_id']}
        if admit:  # the registry admitted exactly the screen's new areas, and drew the same 37
            assert set(admit) == new_ids, 'the registry admitted another set of lodging areas'
            assert {'LP-NEW-' + s_[0] for s_ in spec['spec'] if s_[4] < 0} == {gid for gid in new_ids if gid in drafts}
            assert not set(admit.values()) & {f['properties']['canonical_id'] for f in feats}, 'an admitted code collides'
        code_of = lambda gid: admit.get(gid, gid)
        _, lod_rows = registry_tables(a.registry)('ย่านที่พัก 268')
        lod_hdr = registry_tables(a.registry)('ย่านที่พัก 268')[0]
        lc = {h: k for k, h in enumerate(lod_hdr)}
        boundary_th = {str(r[lc['รหัสข้อเสนอ']]): str(r[lc['ผลทบทวนขอบ']]).strip() for r in lod_rows if r[lc['รหัสข้อเสนอ']]}
        blabels = sorted(set(boundary_th.values()))
        service_th = {}
        for g in ledger:
            for code, th in zip(g.get('support_positive_categories_800m') or [], g.get('support_category_labels_800m') or []):
                service_th.setdefault(code, th)
        status_th = {}
        whole = lambda v: int(v) if isinstance(v, (int, float)) and math.isfinite(v) else None
        for g in ledger:
            st = LODGING_STATUS[g['status']]
            status_th.setdefault(st, g['status_th'])
            gid = g['proposal_group_id']
            key = g['existing_canonical_id'] or code_of(gid)
            lodging[key] = {
                'st': st, 'h4': whole(g.get('hotel_count_400m_plus_review_allowance')), 'h8': whole(g.get('hotel_count_800m_plus_review_allowance')),
                'ru': whole(g.get('guarded_800_reported_room_units')), 'rx': whole(g.get('guarded_800_room_unknown_groups')),
                'sv4': list(g.get('support_positive_categories_400m') or []), 'sv8': list(g.get('support_positive_categories_800m') or []),
                'bd': blabels.index(boundary_th[gid]) if gid in boundary_th else None,
                'draft': gid in drafts,
            }
            if g['existing_canonical_id']:
                continue
            d = drafts.get(gid)
            if d is not None:
                geom = shape(d['geometry'])
                rp = geom.representative_point()
                area_m2 = d['properties'].get('draft_area_m2')
                if area_m2 is None:  # 11 retained drafts carry no area: measured in UTM 47N/48N as the registry does
                    area_m2 = utm_area(geom)
                closed.append({'type': 'Feature', 'geometry': d['geometry'], 'properties': {
                    'canonical_id': code_of(gid), 'name_th': g['name_th'], 'area_m2': area_m2,
                    'neighbourhood_reference_point': [rp.x, rp.y], 'source_province_codes': [],
                    'name_status': 'draft_pending_local_name_validation', 'field_verified': False, '_kind': 'lodging'}})
            else:
                lod_pending.append((code_of(gid), g['name_th'], (g.get('origin') or {}).get('xy'), g.get('province', '')))
        # (0.3.0) a lodging area's draft outline redrawn by the owner's rule, checked against every outline
        by_lodging = {f['properties']['canonical_id']: f for f in closed[n_registry:]}
        for am in deferred:
            amend(am, by_lodging.get(am['properties']['canonical_id']), closed)
        deferred = []
        # (0.2.4) an amended outline overlaps no lodging draft either
        for f in closed[n_registry:]:
            for am in amendments:
                if am['id'] not in by_code:
                    continue  # a lodging draft's own amendment, checked against every outline above
                both = shape(f['geometry']).intersection(shape(next(g for g in closed[:n_registry] if g['properties']['canonical_id'] == am['id'])['geometry']))
                if not both.is_empty and utm_area(both) >= 0.1:
                    sys.exit(f"{am['id']}: the amendment overlaps the lodging draft {f['properties']['canonical_id']}")
        lod_meta = {
            'title': 'ผลคัดย่านที่พัก', 'titleEn': 'Lodging neighbourhood screen',
            'source': f'ทะเบียนย่านกลาง CityMETER: แท็บ «{REGISTRY_TAB_READ.get("ย่านที่พัก 268", "ย่านที่พัก 268")}» และ lodging-held78-recovery-2026-11-18/decision-ledger.json ของ ZIP',
            'revision': json.load(open(os.path.join(a.lodging, 'implementation-contract.json'), encoding='utf-8')).get('revision', ''),
            'readOn': a.read_on, 'sourceRecords': 30730, 'proposals': len(ledger),
            'supported': sum(1 for g in ledger if not g['status'].startswith('H_')), 'held': sum(1 for g in ledger if g['status'].startswith('H_')),
            'onRegistry': sum(1 for g in ledger if g['existing_canonical_id']), 'newAreas': sum(1 for g in ledger if not g['existing_canonical_id']),
            'newAreasDrawn': sum(1 for g in ledger if not g['existing_canonical_id'] and g['proposal_group_id'] in drafts),
            'walkM': [400, 800], 'allowanceM': 50, 'admitted': len(admit), 'admittedOn': a.admitted_on if admit else None,
            'aliases': dict(sorted(admit.items())),
            'statuses': {k: {'th': status_th.get(k, ''), 'en': LODGING_STATUS_EN[k]} for k in LODGING_STATUS_ORDER},
            'boundaries': blabels, 'boundariesEn': [LODGING_BOUNDARY_EN.get(b, b) for b in blabels], 'services': {k: {'th': service_th.get(k, k), 'en': LODGING_SERVICE_EN.get(k, k)} for k in LODGING_SERVICE_ORDER},
            'boundaryTh': 'ระยะเดินตามข่ายทางเดินจากจุดเริ่มประเมินของทะเบียน นับเมื่อระยะเดินบวกเผื่อ 50 ม. ยังไม่เกิน 400 หรือ 800 ม.',
            'boundaryEn': 'walking distance on the path network from the registry\'s assessment start; counted when the walk plus a 50 m allowance stays within 400 or 800 m',
        }
    if deferred:
        sys.exit(f"{deferred[0]['properties']['canonical_id']}: no outline of that code to amend (a lodging draft's needs --lodging)")
    # ----- (0.5.0) the registry's commercial screen: the codes it admitted on 2026-11-25 and 26 (tab ชื่อกลาง, name source
    # SCREEN_NAME_SOURCE; owner 2026-11-25 01:04 use all 3 groups), with the outlines the owner's rule drew from each code's
    # reference point (owner 2026-11-26 06:09 proceed with all four recommended steps; scripts/rule-outlines.py new). An outline the rule
    # drew within 1 km of its seed is a neighbourhood of this demo (kind 'screen', drawn dotted, counted like the others);
    # a code with no outline yet (no buildings reached, a city's fabric, waiting for the owner's tick or his word) is
    # searchable only, like the registry's held codes.
    scr_pending, scr_meta, scr_codes = [], None, []
    if a.screen:
        sc = json.load(open(a.screen, encoding='utf-8'))
        _, central_ = registry_tables(a.registry)('ชื่อกลาง')
        scr_codes = [(str(r[0]), str(r[1]), str(r[2]), str(r[7])) for r in central_ if str(r[3]).strip() == SCREEN_NAME_SOURCE and str(r[0]).startswith('CMN-TH-')]
        drawn_ = {f['properties']['canonical_id']: f for f in sc['features']}
        known = {f['properties']['canonical_id'] for f in feats} | set(admit.values())
        clash = [c_ for c_, *_ in scr_codes if c_ in known]
        if clash:
            sys.exit(f'{clash[0]}: a code of the commercial screen is already a code of the bundle or of the lodging screen')
        stray = [k for k in drawn_ if k not in {c_ for c_, *_ in scr_codes}]
        if stray:
            sys.exit(f'{stray[0]}: an outline of {a.screen} has no row of the commercial screen in the registry')
        held_owner = set(a.screen_hold.split(',')) if a.screen_hold else set()
        # (0.7.8) a code the owner took off the commercial screen (the outline file's `removed`, his words with it): not a
        # commercial neighbourhood — neither drawn nor listed, counted apart so the registry's codes still add up
        removed_ = {r_['canonical_id']: r_ for r_ in sc.get('removed', [])}
        lost = [k for k in removed_ if k not in {c_ for c_, *_ in scr_codes}]
        if lost:
            sys.exit(f'{lost[0]}: removed in {a.screen} but no row of the commercial screen in the registry')
        tally = Counter()
        for code, name, prov_th, role_th in scr_codes:
            f = drawn_.get(code)
            if code in held_owner:
                tally['heldOwner'] += 1
                continue
            if code in removed_:
                tally['removedOwner'] += 1
                continue
            if f is not None and f['properties']['status'] == 'apply':
                if f['properties']['name_th'] and f['properties']['name_th'] != name:
                    sys.exit(f'{code}: the outline file names it {f["properties"]["name_th"]!r}, the registry {name!r}')
                geom = shape(f['geometry'])
                for g in closed:
                    both = shape(g['geometry']).intersection(geom)
                    if not both.is_empty and utm_area(both) >= 0.1:
                        sys.exit(f"{code}: the drawn outline overlaps {g['properties']['canonical_id']}")
                closed.append({'type': 'Feature', 'geometry': f['geometry'], 'properties': {
                    'canonical_id': code, 'name_th': name, 'area_m2': utm_area(geom),
                    'neighbourhood_reference_point': f['properties']['reference_point'], 'source_province_codes': [],
                    'name_status': 'draft_pending_local_name_validation', 'field_verified': False, '_kind': 'screen',
                    '_screen': {'on': f['properties']['outlined_on'], 'reachM': f['properties']['reach_m'], 'role': role_th,
                                # (0.6.1) drawn on the owner's word of 2026-11-26 10:02 over CityMETER Building V4 footprints
                                'cm': ((f['properties'].get('buildings') or {}).get('cm') or 0) > 0,
                                # (0.7.8) his tick of 2026-11-27 when it changed the drawing (narrow arms off, cut to 1 km)
                                'tick': (f['properties'].get('ticked') or {}).get('choice'),
                                'tickedOn': ((f['properties'].get('ticked') or {}).get('on') or '')[:10] or None}}})
                tally['drawn'] += 1
            else:
                why = (f['properties']['status'] if f is not None else 'none')
                tally['review' if why == 'review' else 'undrawn'] += 1
                scr_pending.append((code, name, prov_th, 'review' if why == 'review' else 'undrawn', role_th))
        scr_meta = {
            'title': 'ผลคัดย่านการค้า', 'titleEn': 'Commercial neighbourhood screen',
            'source': f'ทะเบียนย่านกลาง CityMETER: แท็บ «{REGISTRY_TAB_READ.get("ชื่อกลาง", "ชื่อกลาง")}» แถวที่มาของชื่อ “{SCREEN_NAME_SOURCE}”',
            'admitted': len(scr_codes), 'admittedOn': ['2026-11-25', '2026-11-26'], 'drawn': tally['drawn'], 'review': tally['review'],
            'undrawn': tally['undrawn'], 'heldOwner': tally['heldOwner'], 'removedOwner': tally['removedOwner'], 'outlinedOn': a.screen_on,
            'outlines': {'file': os.path.relpath(a.screen), 'sha256': sha256_file(a.screen), 'drawing': sc.get('drawing')},
            'reviewM': 1000,
        }
        print(f"screen            admitted={len(scr_codes)} drawn={tally['drawn']} review={tally['review']} undrawn={tally['undrawn']} heldOwner={tally['heldOwner']} removedOwner={tally['removedOwner']}", file=sys.stderr)
    return SimpleNamespace(closed=closed, pending=pending, feats=feats, n_registry=n_registry, lodging=lodging,
                           lod_pending=lod_pending, lod_meta=lod_meta, admit=admit, admitted_sha=admitted_sha,
                           scr_pending=scr_pending, scr_meta=scr_meta, scr_codes=scr_codes, amendments=amendments,
                           prev_closed=prev_closed, canon_path=canon_path, revision=revision, pend=None, extra=None)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--bundle', default='', help='the registry bundle unzipped (releases up to 0.7.10); or --base (0.8.0)')
    ap.add_argument('--bundle-zip', default='')
    ap.add_argument('--registry', default='', help='the registry export (.xlsx); not read with --current')
    ap.add_argument('--repos', required=True)
    ap.add_argument('--commits', required=True)
    ap.add_argument('--mapshaper', default='', help='path to mapshaper (the display outlines); not used with --current')
    ap.add_argument('--current', default='', help='(0.9.0) data/neighborhoods.json of the current release: count every dataset again on its outlines')
    ap.add_argument('--current-outlines', default='', help='(0.9.0) the exact counting outlines of that release, one feature per row (private)')
    ap.add_argument('--carry', default='', help="(0.9.0) with --current: comma-separated counted-only datasets copied from the current release "
                    "(their private points are not at hand and their input did not change)")
    ap.add_argument('--provinces', default='data/provinces.geojson')
    ap.add_argument('--out', default='data')
    ap.add_argument('--read-on', default='2026-11-18')
    ap.add_argument('--condo', default='', help='condominium research master .xlsx export (0.1.3)')
    ap.add_argument('--condo-read-on', default='2026-11-16')
    ap.add_argument('--lodging', default='', help='current lodging review folder of the bundle (0.2.0)')
    ap.add_argument('--prev-canonical', default='', help='canonical-boundaries.geojson of the previous data release (marks the outlines new since)')
    ap.add_argument('--admitted', default='', help='read-back of the lodging areas the registry admitted (0.2.1): {spec: [[hex, name, province, status, review]], blockSha}')
    ap.add_argument('--admitted-on', default='2026-11-18')
    ap.add_argument('--outline-amendments', default='', help='owner amendments of registry outlines (0.2.4): amendments/outline-amendments.geojson')
    ap.add_argument('--screen', default='', help="(0.5.0) outlines the owner's rule drew for the commercial screen's codes: amendments/outline-new-<date>.geojson")
    ap.add_argument('--screen-on', default='2026-11-26')
    ap.add_argument('--screen-hold', default='', help='comma-separated codes of the commercial screen held until the owner decides (neither drawn nor listed)')
    ap.add_argument('--base', default='', help='(0.8.0) data/neighborhoods.json of the release the delivered outlines build on')
    ap.add_argument('--base-outlines', default='', help='(0.8.0) the exact counting outlines of that release, one feature per row (checked: they reproduce its counts)')
    ap.add_argument('--review', default='', help="(0.8.0) the registry's national review set (national-commercial-district-review.geojson)")
    ap.add_argument('--review-on', default='2026-11-28')
    ap.add_argument('--former-names', default='', help="(0.10.3) the previous release's data/neighborhoods.json: a code the registry renamed since keeps its former name as a search term")
    ap.add_argument('--built-on', default='', help='(0.10.3) the day the build stamps (default: today), as the other build scripts')
    ap.add_argument('--search-words', default='', help="(0.10.3) the owner's search words by central code (amendments/search-words-<date>.json): searchable only, never a name")
    ap.add_argument('--review-overrides', default='', help="(0.8.2) the owner's choices between a review's redrawn outline and the base one (amendments/review-overrides-*.json)")
    ap.add_argument('--review-prior', default='', help="(0.9.1) the review's previous delivery: an outline it already served with the same geometry keeps that delivery's day")
    ap.add_argument('--review-prior-on', default='2026-11-28')
    ap.add_argument('--allow-unreviewed', action='store_true', help="(0.10.1) a principal code of the registry the review does not carry "
                    "yet (admitted after the review was cut) becomes a held name instead of stopping the build")
    ap.add_argument('--allow-base-held', action='store_true', help="(0.10.0) a base outline the review holds, or a code in a state the build "
                    "does not read, becomes a held name instead of stopping the build (report it to the owner)")
    ap.add_argument('--registry-points', default='', help='(0.8.0) folder of the private points of scripts/build-registry-points.py and scripts/build-parks.py')
    ap.add_argument('--osm-file', default='', help="(0.8.2) the OpenStreetMap extract parks and places of worship were counted from (Geofabrik's thailand-YYMMDD.osm.pbf): its SHA-256 must be theirs; the page names the file's day as their date")
    ap.add_argument('--members-out', default='', help='(0.8.0) private file: the keys of those datasets inside each outline (read by scripts/build-around.py)')
    ap.add_argument('--records', default='', help="(0.25.0) a folder of rows read by CityMETER · Administrative Area's scripts/market/records.mjs: the kind of food of the branches of chains")
    a = ap.parse_args()
    global RECORDS
    RECORDS = a.records
    if a.current and not a.current_outlines:
        sys.exit('--current needs --current-outlines')
    if not a.current and not (a.registry and a.mapshaper):
        sys.exit('--registry and --mapshaper are needed unless --current is given')
    carry = set(x for x in a.carry.split(',') if x) if a.current else set()

    if sum(map(bool, (a.bundle, a.base, a.current))) != 1:
        sys.exit('give one of --bundle (the registry bundle), --base with --base-outlines and --review (0.8.0), '
                 'or --current with --current-outlines (0.9.0)')
    if a.base and not (a.base_outlines and a.review):
        sys.exit('--base needs --base-outlines and --review')
    commits = json.load(open(a.commits, encoding='utf-8'))
    prov = json.load(open(a.provinces, encoding='utf-8'))
    dopa = {f['properties']['code']: f['properties']['id'] for f in prov['features']}
    prov_shapes = [(f['properties']['id'], prep(shape(f['geometry'])), shape(f['geometry'])) for f in prov['features']]
    prov_tree = STRtree([s for _, _, s in prov_shapes])

    def province_of(lon, lat):
        pt = Point(lon, lat)
        for k in prov_tree.query(pt):
            if prov_shapes[k][1].covers(pt):
                return prov_shapes[k][0]
        return ''

    def nearest_province(lon, lat, max_deg=0.05):
        k = prov_tree.query_nearest(Point(lon, lat), max_distance=max_deg)
        return prov_shapes[int(k[0])][0] if len(k) else ''

    X = (assemble_current(a) if a.current else assemble_delivered(a, prov, dopa, province_of) if a.base
         else assemble_bundle(a, prov, dopa, province_of))
    closed, pending, feats, n_registry, lodging = X.closed, X.pending, X.feats, X.n_registry, X.lodging
    lod_pending, lod_meta, admit, admitted_sha = X.lod_pending, X.lod_meta, X.admit, X.admitted_sha
    scr_pending, scr_meta, scr_codes, amendments = X.scr_pending, X.scr_meta, X.scr_codes, X.amendments
    prev_closed, canon_path, revision = X.prev_closed, X.canon_path, X.revision

    polys = [shape(f['geometry']) for f in closed]
    prepared = [prep(p) for p in polys]
    tree = STRtree(polys)
    ids = [f['properties']['canonical_id'] for f in closed]
    area = [f['properties']['area_m2'] for f in closed]
    nprov = []
    for f in closed:
        if f['properties'].get('_province'):  # (0.8.0) the base release's province, or the registry's for a new code
            nprov.append(f['properties']['_province'])
            continue
        codes = f['properties'].get('source_province_codes') or []
        p = dopa.get(str(codes[0])) if codes else ''
        ref = f['properties'].get('neighbourhood_reference_point')
        if not p and ref:
            p = province_of(*ref)
        nprov.append(p)

    # ----- registry tables: aliases, proposed roles, field question
    role_th_to_id = {th: rid for rid, th, _, _ in ROLES}
    if a.current:
        # (0.9.0) the registry is not read again: every name, alias, role, local name and form stays as the release has it
        cur_rows = {r['id']: r for r in X.current['rows']}
        aliases = defaultdict(list, {k: list(r.get('aliases') or []) for k, r in cur_rows.items()})
        for p_ in X.current['pending']:
            if p_.get('aliases'):
                aliases[p_['id']] = list(p_['aliases'])
        proposed = defaultdict(list, {k: list(r.get('roles') or []) for k, r in cur_rows.items()})
        local = {k: r['local'] for k, r in cur_rows.items() if r.get('local')}
        form = {k: r['form'] for k, r in cur_rows.items() if r.get('form')}
        central, roles_ev = [], []
    else:
        rows = registry_tables(a.registry)
        hdr_c, central = rows('ชื่อกลาง')
        aliases = defaultdict(list)
    for r in central:
        if r[9] and r[1] and r[11] != 'รหัสย่านหลักใช้งาน' and r[1] != r[10]:
            aliases[r[9]].append(str(r[1]))
    # (0.8.0) the name people use there, as the registry checked it on 2026-11-27/28 (local_name_th, its status changed or
    # confirmed: searchable, shown beside the registry's name), and the form of the place it names (role_check)
    lcol = {} if a.current else {str(h).strip(): k for k, h in enumerate(hdr_c) if str(h).strip() in ('local_name_th', 'local_name_status', 'role_check')}
    if not a.current:
        local, form = {}, {}
    if len(lcol) == 3:
        for r in central:
            code, ln = str(r[0]).strip(), str(r[lcol['local_name_th']]).strip()
            if ln and str(r[lcol['local_name_status']]).strip() in ('changed', 'confirmed') and ln != str(r[1]).strip():
                local[code] = ln
                if ln not in aliases[code]:
                    aliases[code].append(ln)
            if FORMS.get(str(r[lcol['role_check']]).strip()):
                form[code] = FORMS[str(r[lcol['role_check']]).strip()]
    # (0.10.3) a neighbourhood the registry renamed keeps the name it had in the previous release searchable (registry rule
    # CD-ID-04: the old name stays a search term, its code and links unchanged); --former-names is that release's
    # data/neighborhoods.json
    renamed = {}
    if a.former_names and not a.current:
        fm = json.load(open(a.former_names, encoding='utf-8'))
        before = {r['id']: r['name'] for r in fm['rows']}
        before.update({p_['id']: p_['name'] for p_ in fm['pending']})
        for r in central:
            code, now_name = str(r[0]).strip(), str(r[1]).strip()
            old = before.get(code)
            if code.startswith('CMN-TH-') and old and old != now_name and str(r[11]).strip() == 'รหัสย่านหลักใช้งาน':
                renamed[code] = [old, now_name]
                if old not in aliases[code]:
                    aliases[code].append(old)
        print(f"renamed           {len(renamed)} " + ' · '.join(f'{c}: {o} → {n}' for c, (o, n) in sorted(renamed.items())))
    # (0.10.3) the search words of the owner's own proposal (PR #69's name_aliases_th), keyed by the central code the registry
    # issued for each outline: searchable beside the registry's alias names, local names and former names, never a name
    search_words, sw_source = {}, None
    if a.search_words and not a.current:
        sw = json.load(open(a.search_words, encoding='utf-8'))
        principal_codes = {str(r[0]).strip() for r in central if str(r[11]).strip() == 'รหัสย่านหลักใช้งาน'}
        for code, words in sorted(sw['codes'].items()):
            if code not in principal_codes:
                sys.exit(f'{a.search_words}: {code} is not a principal code of the registry')
            for w in words:
                if w not in aliases[code]:
                    aliases[code].append(w)
            search_words[code] = list(words)
        sw_source = sw['source']
        print(f"search words      {sum(len(v) for v in search_words.values())} on {len(search_words)} codes · {sw_source['url']} @ {sw_source['commit'][:7]}")
    if not a.current:
        _, roles_ev = rows('หลักฐานบทบาท')
        proposed = defaultdict(list)
    for r in roles_ev:
        if r[0] and r[3] and str(r[4]).startswith('เสนอจากหลักฐาน'):
            rid = role_th_to_id.get(str(r[3]).strip())
            if rid and rid not in proposed[r[0]]:
                proposed[r[0]].append(rid)

    # ----- datasets: extract, place in provinces (coverage) and in neighbourhoods
    datasets, per = [], {}
    inside_points = []
    stands = {}   # dataset → shops_at, for the sets of shops
    records = defaultdict(list)  # neighbourhood index → [dataset, lon, lat, subgroup, key, name, nameEn, measure, sub]
    # (0.8.0) every dataset in the order of its group, Land · Location · Living, each group in its order of old (the demos,
    # then Housing Estate and Tourism, then parks and the registry's research datasets without a demo web, AGGREGATE): the
    # page reads them in this order (the fingerprint, the matrix, the tables). The counted-only ones are never written to
    # the shards; their points stay private and data/around.json reads their inside membership from --members-out.
    members = defaultdict(dict)
    # a register names a province in Thai, in English or by its code
    prov_by_th = {str(f['properties'][k]).strip().casefold(): f['properties']['id'] for f in prov['features'] for k in ('name', 'nameEn', 'id')}
    prov_by_th.update({'กรุงเทพฯ': prov_by_th['กรุงเทพมหานคร'], 'กทม.': prov_by_th['กรุงเทพมหานคร'], 'bangkok metropolis': prov_by_th['กรุงเทพมหานคร']})
    province_id = lambda label: prov_by_th.get(re.sub(r'^(จังหวัด|จ\.)\s*', '', str(label or '').strip()).casefold(), '-')
    GROUP_ORDER = {'Land': 0, 'Location': 1, 'Living': 2}
    agg_meta = {}
    cur_ds = {d['id']: d for d in X.current['datasets']} if a.current else {}
    for ds_id in AGGREGATE:
        if ds_id in carry:
            if ds_id not in cur_ds:
                sys.exit(f'--carry {ds_id}: the current release has no such dataset')
            agg_meta[ds_id] = {'meta': {'group': cur_ds[ds_id]['group']}, 'carry': True}
            continue
        src = os.path.join(a.registry_points, f'{ds_id}.json') if a.registry_points else ''
        if src and os.path.exists(src):
            agg_meta[ds_id] = json.load(open(src, encoding='utf-8'))
    # (0.8.2) the counted-only datasets of OpenStreetMap (parks, places of worship) name OpenStreetMap and the extract's
    # day, never CityMETER (DV-25 of the registry's 30_DEMO_DATAVIZ_METHODS): the file must be the one they were counted from
    osm_info = None
    if a.osm_file:
        m_ = re.search(r'-(\d{2})(\d{2})(\d{2})\.osm\.pbf$', os.path.basename(a.osm_file))
        if not m_:
            sys.exit(f'--osm-file: not a Geofabrik extract name (…-YYMMDD.osm.pbf): {a.osm_file}')
        osm_info = {'file': os.path.basename(a.osm_file), 'sha256': sha256_file(a.osm_file), 'date': f'20{m_[1]}-{m_[2]}-{m_[3]}',
                    'by': 'Geofabrik', 'licence': 'ODbL 1.0', 'datasets': []}
        for ds_id, A_ in agg_meta.items():
            if A_['meta'].get('osmSha256') and A_['meta']['osmSha256'] != osm_info['sha256']:
                sys.exit(f'{ds_id} was counted from another OpenStreetMap file ({A_["meta"]["osmSha256"][:12]}…), not {osm_info["file"]}')
    def by_province(rest):
        out = Counter()
        for label, n in rest.items():
            out[province_id(label)] += n
        return out
    specs = [(GROUP_ORDER[spec[6]], k, 'core', spec) for k, spec in enumerate(DATASETS)]
    specs += [(GROUP_ORDER[agg_meta[x]['meta']['group']], len(DATASETS) + k, 'agg', x) for k, x in enumerate(AGGREGATE) if x in agg_meta]
    if cur_ds:                                     # the page reads its datasets in the order the release has them
        place = {k: n for n, k in enumerate(cur_ds)}
        specs = [(g, place.get(s[0] if kind == 'core' else s, 1000 + k), kind, s) for g, k, kind, s in specs]
    for _g, _k, kind_, spec in sorted(specs, key=lambda s: s[:3]):
        if kind_ == 'core':
            di = len(datasets)
            (ds_id, path_, repo, rel, name, name_th, group, unit_th, unit_en) = spec
            file_path = os.path.join(a.repos, repo, rel)
            scope, subgroups, measure, dates, pts = extract(ds_id, file_path)
            if group == 'Location':
                stands[ds_id] = shops_at(pts)
            nsub = max(1, len(subgroups))
            counts = [0] * len(ids)
            sub = [[0] * nsub for _ in ids]
            msum = [0.0] * len(ids)
            mknown = [0] * len(ids)
            covered = Counter()
            for lon, lat, sg, mv, key, nm, nm_en, sub_ in pts:
                pr = province_of(lon, lat)
                if pr:
                    covered[pr] += 1
                pt = Point(lon, lat)
                hit = -1
                for k in sorted(tree.query(pt)):
                    if prepared[k].covers(pt):
                        hit = int(k)
                        break
                if hit < 0:
                    continue
                s = sg if isinstance(sg, int) and 0 <= sg < nsub else nsub - 1
                counts[hit] += 1
                sub[hit][s] += 1
                if mv is not None:
                    msum[hit] += mv
                    mknown[hit] += 1
                inside_points.append([di, hit, round(lon, 6), round(lat, 6), s])
                records[hit].append([di, round(lon, 6), round(lat, 6), s, str(key), nm, nm_en if nm_en != nm else '',
                                     round(mv) if mv is not None else None, sub_])
            per[ds_id] = {'counts': counts, 'sub': sub, 'msum': msum, 'mknown': mknown, 'covered': set(covered)}
            if ds_id in SHEETS:
                per[ds_id]['beyond'] = {i for i, f in enumerate(closed) if not box(*SHEETS[ds_id]).contains(shape(f['geometry']))}
            datasets.append({
                'id': ds_id, 'path': path_, 'item': ITEM_KIND[ds_id], 'name': name, 'nameTh': name_th, 'group': group, 'unitTh': unit_th, 'unitEn': unit_en,
                'scope': {'th': scope['th'], 'en': scope['en']}, 'records': scope['records'], 'located': len(pts), 'inside': sum(counts),
                'neighbourhoodsWith': sum(1 for c in counts if c > 0),
                'byProvince': dict(sorted(covered.items())),
                **({'partial': True, 'unplaced': dict(sorted(by_province(scope['unplaced']).items())), 'placedBy': scope['placedBy']} if ds_id in PARTIAL else {}),
                **({'sheet': list(SHEETS[ds_id])} if ds_id in SHEETS else {}),
                'subgroups': subgroups, 'measure': measure, 'dates': {k: v for k, v in dates.items() if v},
                'source': {'repo': f'montri-th/{repo}', 'file': rel, 'commit': commits[repo]['commit'], 'committed': commits[repo]['committed'],
                           'sha256': sha256_file(file_path)},
            })
            print(f"{ds_id:<17} records={scope['records']:>6} located={len(pts):>6} inside={sum(counts):>5} provinces={len(covered):>2}", file=sys.stderr)
            continue
        ds_id = spec
        R = agg_meta[ds_id]
        if R.get('carry'):
            # (0.9.0) copied from the current release, row by row, in its order (its private points are not at hand)
            D = cur_ds[ds_id]
            nsub = max(1, len(D['subgroups']))
            crow = X.current['rows']
            per[ds_id] = {'counts': [r['c'].get(ds_id, 0) for r in crow], 'sub': [list(r['s'].get(ds_id) or [0] * nsub) for r in crow],
                          'msum': [0.0] * len(ids), 'mknown': [0] * len(ids), 'covered': set(D['byProvince'])}
            datasets.append({k: v for k, v in D.items() if k != 'peers'})
            print(f"{ds_id:<17} carried from the current release (inside={D['inside']:>5})", file=sys.stderr)
            continue
        M, subgroups = R['meta'], R['groups']
        nsub = max(1, len(subgroups))
        counts, sub, covered = [0] * len(ids), [[0] * nsub for _ in ids], Counter()
        for lon, lat, g, key, _placed in R['points']:
            # a point just off the drawn province (an island or a coast; data/provinces.geojson is simplified for the map)
            # takes the nearest province within about 5 km, as the people build places lodging
            pr = province_of(lon, lat) or nearest_province(lon, lat)
            if pr:
                covered[pr] += 1
            pt = Point(lon, lat)
            hit = -1
            for k in sorted(tree.query(pt)):
                if prepared[k].covers(pt):
                    hit = int(k)
                    break
            if hit < 0:
                continue
            s_ = g if isinstance(g, int) and 0 <= g < nsub else nsub - 1
            counts[hit] += 1
            sub[hit][s_] += 1
            members[ds_id].setdefault(ids[hit], []).append(key)
        unplaced = Counter()
        for pth, n in R['unplaced'].items():
            unplaced[province_id(pth)] += n
        per[ds_id] = {'counts': counts, 'sub': sub, 'msum': [0.0] * len(ids), 'mknown': [0] * len(ids), 'covered': set(covered)}
        datasets.append({
            'id': ds_id, 'path': M.get('path'), 'item': None, 'aggregate': True, 'partial': True, 'name': M['en'], 'nameTh': M['th'], 'group': M['group'],
            'unitTh': M['unit'][0], 'unitEn': M['unit'][1], 'scope': {'th': M['ruleTh'], 'en': M['ruleEn']},
            'records': M['records'], 'located': len(R['points']), 'inside': sum(counts), 'neighbourhoodsWith': sum(1 for c in counts if c > 0),
            'byProvince': dict(sorted(covered.items())), 'unplaced': dict(sorted(unplaced.items())), 'placedBy': M.get('placedBy', {}),
            'subgroups': subgroups, 'measure': None,
            # (0.8.2) an OpenStreetMap dataset's date is the extract's day (dsDate reads asOf first)
            'dates': {'asOf': osm_info['date'], 'builtOn': M['builtOn']} if osm_info and M.get('osmSha256') else {**({'asOf': M['asOf']} if M.get('asOf') else {}), 'builtOn': M['builtOn']},
            'source': {'registry': M['registry'], 'tab': M.get('tab') or 'OpenStreetMap leisure=park', 'sha256': M.get('exportSha256') or M.get('osmSha256'), **(M.get('demo') or {}),
                       'builtOn': M['builtOn'], **({'osm': {'file': osm_info['file'], 'date': osm_info['date']}} if osm_info and M.get('osmSha256') else {})},
        })
        if osm_info and M.get('osmSha256'):
            osm_info['datasets'].append({'id': ds_id, 'th': M['th'], 'en': M['en']})
        print(f"{ds_id:<17} records={M['records']:>6} located={len(R['points']):>6} inside={sum(counts):>5} provinces={len(covered):>2} (aggregate)", file=sys.stderr)
    if a.members_out:
        with open(a.members_out, 'w', encoding='utf-8') as f:
            json.dump({k: v for k, v in members.items()}, f, ensure_ascii=False, separators=(',', ':'))

    # ----- comparisons per dataset: count rank among the covered neighbourhoods, density rank among the ranked ones
    # (0.8.0) An outline the registry's review accepted for the trading site only (a market hall, a market's own area, a
    # mall's frontage — scope 'site') is another grain than a neighbourhood: its records are counted and read, but it is
    # nobody's peer and has none (no rank, highlight or pair), so a market hall never tops a neighbourhood's density.
    peer = [not ('site' in ((f['properties'].get('_review') or {}).get('scope', ''), (f['properties'].get('_revised') or {}).get('scope', '')))
            for f in closed]
    reached = lambda P, i: nprov[i] in P['covered'] and i not in P.get('beyond', ())     # its province holds the set, and its sheet of the map reaches it
    rank, crank, peers, rare = {}, {}, {}, {}
    for d in datasets:
        P = per[d['id']]
        cov = [reached(P, i) and peer[i] for i in range(len(ids))]
        elig = [i for i in range(len(ids)) if cov[i] and P['counts'][i] >= MIN_COUNT]
        dens = {i: P['counts'][i] / (area[i] / 1e6) for i in elig}
        rank[d['id']] = share_rank(elig, lambda i: dens[i])
        covered_idx = [i for i in range(len(ids)) if cov[i]]
        crank[d['id']] = share_rank(covered_idx, lambda i: P['counts'][i])
        peers[d['id']] = len(elig)
        covn = len(covered_idx)
        withany = sum(1 for i in covered_idx if P['counts'][i] > 0)
        rare[d['id']] = (withany, covn)
        d['peers'] = {'covered': covn, 'withAny': withany, 'ranked': len(elig)}

    # ----- national co-location of datasets (Spearman on density, neighbourhoods covered by both)
    pairs, same = [], []
    for x in range(len(datasets)):
        for y in range(x + 1, len(datasets)):
            A, B = datasets[x]['id'], datasets[y]['id']
            idx = [i for i in range(len(ids)) if peer[i] and reached(per[A], i) and reached(per[B], i)]
            both = sum(1 for i in idx if per[A]['counts'][i] > 0 and per[B]['counts'][i] > 0)
            if len(idx) < 30 or both < PAIR_MIN_BOTH:
                continue
            if A in stands and B in stands:
                n_same, share_same = same_shops(stands[A], stands[B])
                if share_same > PAIR_MAX_SAME:
                    same.append({'a': A, 'b': B, 'n': n_same, 'share': round(share_same, 3)})
                    continue
            va = [per[A]['counts'][i] / (area[i] / 1e6) for i in idx]
            vb = [per[B]['counts'][i] / (area[i] / 1e6) for i in idx]
            rho = spearman(va, vb)
            pairs.append({'a': A, 'b': B, 'rho': round(rho, 2), 'n': len(idx), 'both': both})
    pairs.sort(key=lambda p: -p['rho'])
    strong = {(p['a'], p['b']) for p in pairs if p['rho'] >= PAIR_MIN_RHO}

    # ----- rows
    out_rows = []
    for i, f in enumerate(closed):
        pr = f['properties']
        c, m, s, rk, hl = {}, {}, {}, {}, []
        for d in datasets:
            P = per[d['id']]
            if not reached(P, i):
                continue  # out of scope: no key at all
            n = P['counts'][i]
            c[d['id']] = n
            if n and d['measure'] and P['mknown'][i]:
                m[d['id']] = [round(P['msum'][i]), P['mknown'][i]]
            if n:
                s[d['id']] = P['sub'][i]
            if not peer[i]:
                continue  # (0.8.0) a trading site's own counts only: no rank or highlight among neighbourhoods
            ci = crank[d['id']].get(i)
            covn = rare[d['id']][1]
            entry = [ci or 0, covn]
            if i in rank[d['id']]:
                entry += [rank[d['id']][i], peers[d['id']]]
            if n:
                rk[d['id']] = entry
            # highlight candidates — each phrased by its own comparison, the strongest per dataset kept (percentile-like)
            if not n:
                continue
            # (0.8.0) a counted-only dataset that places under 90 % of its records offers none: its share of the country's
            # located records would be a share of a handful of points (js/model.js#highlightsOf does the same)
            if d.get('partial') and d['records'] and d['located'] / d['records'] < 0.9:
                continue
            share = n / d['located'] if d['located'] else 0
            withany = rare[d['id']][0]
            cands = []
            if share >= NATIONAL_SHARE:
                cands.append({'k': 'share', 'v': round(share, 4), 'p': 0.95 + min(share, 0.05)})
            if n >= MIN_COUNT and covn:
                cands.append({'k': 'count', 'v': ci, 'of': covn, 'p': 1 - (ci - 1) / covn})
            if i in rank[d['id']] and peers[d['id']] >= MIN_PEERS:
                rr = rank[d['id']][i]
                cands.append({'k': 'density', 'v': rr, 'of': peers[d['id']], 'p': 1 - (rr - 1) / peers[d['id']]})
            if covn and withany / covn <= RARE_SHARE:
                cands.append({'k': 'rare', 'v': withany, 'of': covn, 'p': 1 - withany / covn})
            if cands:
                b = max(cands, key=lambda x: x['p'])
                if b['p'] >= STRENGTH_MIN:
                    hl.append({'d': d['id'], **b, '_sh': share})
        # one highlight per dataset (the strongest), strongest first; equal strength: the larger share of the
        # dataset's located records nationwide first (18.6% of the country's luxury points before 5.1% of its camera shops)
        hls = sorted(hl, key=lambda h: (-round(h['p'], 3), -h['_sh']))[:MAX_HIGHLIGHTS]
        # in highlight order (a set's order changes with Python's string hashing from run to run; 0.1.3)
        best = [h['d'] for h in hls]
        together = [[a_, b_] for a_ in best for b_ in best if (a_, b_) in strong]
        row = {
            'id': pr['canonical_id'], 'name': pr['name_th'], 'province': nprov[i],
            'areaM2': round(pr['area_m2'], 2), 'ref': [round(v, 6) for v in pr['neighbourhood_reference_point']],
            'bbox': [round(v, 6) for v in polys[i].bounds],
            'nameStatus': pr.get('name_status', ''), 'fieldVerified': bool(pr.get('field_verified')),
            'aliases': sorted(set(aliases.get(pr['canonical_id'], [])) - {pr['name_th']}),
            'roles': proposed.get(pr['canonical_id'], []),
            'kind': pr['_kind'],
            **({'amended': pr['_amended']} if pr.get('_amended') else {}),
            'c': c, 'm': m, 's': s, 'r': rk,
            'hl': [{**{k: v for k, v in h.items() if k not in ('p', '_sh')}, 'p': round(h['p'], 3)} for h in hls],
            'pairs': together,
        }
        if not peer[i]:
            row['peer'] = False
        if a.current:
            # (0.9.0) the row as the current release has it, in its own key order; only the counted fields are new
            b = pr['_base']
            counted = ('bbox', 'c', 'm', 's', 'r', 'hl', 'pairs', 'peer')
            fresh = {k: (row[k] if k in counted else b[k]) for k in b if k not in counted or k in row} | {k: row[k] for k in counted if k in row and k not in b}
            if 'later' in fresh:                                  # the sets that waited for this round are counted now
                fresh['later'] = [x for x in fresh['later'] if x not in per]
                if not fresh['later']:
                    del fresh['later']
            out_rows.append(fresh)
            continue
        if a.base:
            # (0.8.0) a base row keeps what its release said of it; the review adds or replaces only the outline
            b = pr.get('_base') or {}
            for k in ('amended', 'added', 'screen', 'lodging'):
                if k in b:
                    row[k] = b[k]
            if pr['_kind'] == 'review':
                row['added'] = True  # first drawn after the data of 16 Nov 2026, as every row marked new since 0.2.0
                row['review'] = pr['_review']
                if pr.get('_lodging'):
                    row['lodging'] = pr['_lodging']
            if pr.get('_revised'):
                row['revised'] = pr['_revised']
                # the review's outline replaced the one the owner's rule had drawn: that amendment no longer describes it
                row.pop('amended', None)
            if not row['roles'] and row['kind'] in ('screen', 'review'):
                row['roles'] = [role_th_to_id[th] for th in (s_.strip() for s_ in pr.get('_role_th', '').split('·')) if th in role_th_to_id]
            if pr['canonical_id'] in local:
                row['local'] = local[pr['canonical_id']]
            if pr['canonical_id'] in form:
                row['form'] = form[pr['canonical_id']]
            out_rows.append(row)
            continue
        if pr['_kind'] in ('lodging', 'screen') or (prev_closed and pr['canonical_id'] not in prev_closed):
            row['added'] = True  # first drawn in this data release (0.2.0; the commercial screen's 0.5.0)
        if pr['_kind'] == 'screen':
            row['screen'] = {'on': pr['_screen']['on'], 'reachM': pr['_screen']['reachM'], **({'cm': True} if pr['_screen']['cm'] else {}),
                             **({'tick': pr['_screen']['tick'], 'tickedOn': pr['_screen']['tickedOn']} if pr['_screen']['tick'] in ('trimArms', 'cut1km') else {})}
            if not row['roles']:  # the roles the registry proposed for the code (ชื่อกลาง, “บทบาทที่เสนอจากหลักฐาน”, joined by ' · ')
                row['roles'] = [role_th_to_id[th] for th in (s_.strip() for s_ in pr['_screen']['role'].split('·')) if th in role_th_to_id]
        if pr['canonical_id'] in lodging:
            row['lodging'] = lodging[pr['canonical_id']]
        out_rows.append(row)

    pend = list(X.pend) if (a.base or a.current) else []
    if a.base:  # (0.8.0) the names the registry keeps without a served outline, with what holds each
        for p_ in pend:
            if p_['id'] in local:
                p_['local'] = local[p_['id']]
            if p_['id'] in form:
                p_['form'] = form[p_['id']]
            al = sorted(set(aliases.get(p_['id'], [])) - {p_['name']})
            if al:
                p_['aliases'] = al
    for f in pending:
        pr = f['properties']
        codes = pr.get('source_province_codes') or []
        p_ = {'id': pr['canonical_id'], 'name': pr['name_th'], 'province': dopa.get(str(codes[0]), '') if codes else '',
              'status': 'collection' if pr.get('geometry_role') == 'collection' else 'held',
              'related': pr.get('related_canonical_ids', []) or []}
        if pr['canonical_id'] in lodging:
            p_['lodging'] = lodging[pr['canonical_id']]
        pend.append(p_)
    # the new lodging areas without a review draft: searchable, never counted (their start point only places the province)
    # (a start point at the shore falls outside the simplified province outlines: the screen's display province then)
    by_name = {f['properties']['name']: f['properties']['id'] for f in prov['features']}
    for gid, name, xy, pname in sorted(lod_pending):
        # (0.2.1) admitted by the registry: a held code (no closed outline), like the registry's own held codes
        pend.append({'id': gid, 'name': name, 'province': (province_of(*xy) if xy else '') or by_name.get(pname, ''),
                     'status': 'held' if admit else 'lodging', 'screen': 'lodging', 'related': [], 'lodging': lodging[gid]})
    # (0.5.0) the commercial screen's codes without an outline yet: searchable, never counted
    for code, name, prov_th, wait, role_th in sorted(scr_pending):
        pend.append({'id': code, 'name': name, 'province': by_name.get(prov_th, ''), 'status': 'held', 'screen': 'commercial', 'wait': wait, 'related': []})

    # ----- display outlines: simplified with shared edges kept (mapshaper), 6 decimals
    # (0.9.0) with --current the outlines do not change: data/boundaries.geojson is kept as it is (display None)
    display = None
    if not a.current:
        with tempfile.TemporaryDirectory() as tmp:
            src = os.path.join(tmp, 'in.geojson')
            json.dump({'type': 'FeatureCollection', 'features': [
                {'type': 'Feature', 'properties': {'id': f['properties']['canonical_id'], 'kind': f['properties']['_kind']}, 'geometry': f['geometry']} for f in closed]},
                open(src, 'w', encoding='utf-8'))
            dst = os.path.join(tmp, 'out.geojson')
            # (0.10.3) -clean after -simplify: a shape simplified on its own could cross itself or a neighbour's edge (0.10.2:
            # 9 invalid shapes, 13 pairs over 1 m², found by the review of 29 Nov, PR #69); clean resolves both, gaps kept
            # rounded to 6 decimals first, then cleaned: rounding after the clean brings crossings back
            mid = os.path.join(tmp, 'mid.geojson')
            subprocess.run([a.mapshaper, src, '-simplify', 'interval=1.5', 'keep-shapes', '-o', 'precision=0.000001', mid],
                           check=True, capture_output=True)
            subprocess.run([a.mapshaper, mid, '-clean', 'gap-fill-area=0', '-o', 'precision=0.000001', dst],
                           check=True, capture_output=True)
            display = json.load(open(dst, encoding='utf-8'))
        display_check = check_display(display)
        print(f"display           invalid={display_check['invalid']} pairsOver001m2={display_check['pairsOver001m2']} "
              f"maxOverlapM2={display_check['maxOverlapM2']}")
        if display_check['invalid'] or display_check['pairsOver001m2']:
            sys.exit(f'the display outlines are not clean: {display_check}')
        display['metadata'] = {
            'source': 'CityMETER central neighbourhood registry — national-gis/canonical-boundaries.geojson of the owner bundle; kind=lodging: review drafts of its lodging screen (boundaries/current-all268-review-drafts.geojson); the registry admitted these areas as central codes on ' + a.admitted_on + ' (tab ' + registry_tab_on('ชื่อกลาง', a.admitted_on) + '), the outlines stay drafts' if admit else 'CityMETER central neighbourhood registry — national-gis/canonical-boundaries.geojson of the owner bundle; kind=lodging: review drafts of its lodging screen (boundaries/current-all268-review-drafts.geojson), not admitted by the registry',
            'features': len(display['features']),
            **({'amended': {'ids': [x['id'] for x in amendments], 'note': "owner's amendments of outlines (amendments/outline-amendments.geojson): drawn by the registry's rules (0.2.4) or redrawn by the owner's rule from the basemap (0.3.0, `rule`); every count uses them"}} if amendments else {}),
            'simplification': 'mapshaper -simplify interval=1.5 keep-shapes -clean gap-fill-area=0 (display only; shared edges kept, no shape crosses itself or a neighbour); every count uses the delivered outline',
            'check': display_check,
            'status': 'draft outlines pending local confirmation; not an administrative boundary or a title',
            'license': '© OpenStreetMap contributors, ODbL 1.0 (roads, waterways and footprints used to draw the outlines)',
        }
        if a.base:
            display['metadata']['source'] = (f"release {X.extra['baseMeta'].get('release') or '0.7.10'}'s outlines (the registry bundle, its lodging and commercial screens and the owner's "
                                             f"amendments, exact counting geometry {os.path.basename(a.base_outlines)}); kind=review and rows[].revised: the registry's national review "
                                             f"of {a.review_on} ({os.path.basename(a.review)}), the outlines that pass every gate it sets")

    # ----- records inside each outline (for the map, its pins and cards), one file per neighbourhood (0.1.3)
    REC_FIELDS = ['dataset', 'lon', 'lat', 'subgroup', 'key', 'name', 'nameEn', 'measure', 'sub']
    shards = {}
    for i, f in enumerate(closed):
        rows_ = sorted(records.get(i, []), key=lambda r: (r[0], r[5], r[4]))
        shards[f['properties']['canonical_id']] = {'id': f['properties']['canonical_id'], 'fields': REC_FIELDS, 'rows': rows_}

    # ----- condominium display points (0.1.3): never counted, drawn in 0.1° cells round the open neighbourhood
    condo_meta, condo_cells = None, {}
    if a.condo:
        wb = openpyxl.load_workbook(a.condo, read_only=True, data_only=True)
        ws = wb['07_PRODUCTION']
        it = ws.iter_rows(values_only=True)
        hdr = next(it)
        ix = {h: k for k, h in enumerate(hdr) if h}
        need = ['ชื่อไทยใน production', 'จังหวัดของพื้นที่ค้น', 'พื้นที่ค้นตามแหล่ง', 'สถานะหมุดตามแหล่ง', 'ลองจิจูดตามแหล่ง', 'ละติจูดตามแหล่ง',
                'สถานะตรวจพื้นที่', 'จำนวนอาคารตามแหล่ง', 'จำนวนชั้นตามแหล่ง', 'ราคาประเมิน P25 บาท/ตร.ม.', 'ราคาประเมิน P50 บาท/ตร.ม.',
                'ราคาประเมิน P75 บาท/ตร.ม.', 'ตรวจเมื่อ']
        missing = [h for h in need if h not in ix]
        if missing:
            raise SystemExit(f'condo export lacks {missing}')
        def fnum(v):
            try:
                x = float(v)
            except (TypeError, ValueError):
                return None
            return x if math.isfinite(x) else None
        tally, checked = Counter(), Counter()
        for r in it:
            if not r or all(v in (None, '') for v in r):
                continue
            status, geo = str(r[ix['สถานะหมุดตามแหล่ง']] or ''), str(r[ix['สถานะตรวจพื้นที่']] or '')
            lon, lat = fnum(r[ix['ลองจิจูดตามแหล่ง']]), fnum(r[ix['ละติจูดตามแหล่ง']])
            if status != CONDO_SHOWN or geo.startswith('held') or not ok(lon, lat):
                tally['held' if status.startswith('held') or geo.startswith('held') else 'noPoint'] += 1
                continue
            tally['shown'] += 1
            checked[str(r[ix['ตรวจเมื่อ']] or '')[:10]] += 1
            whole = lambda v: int(round(v)) if v is not None else None
            row = [round(lon, 6), round(lat, 6), txt(r[ix['ชื่อไทยใน production']]), whole(fnum(r[ix['จำนวนอาคารตามแหล่ง']])),
                   whole(fnum(r[ix['จำนวนชั้นตามแหล่ง']])), whole(fnum(r[ix['ราคาประเมิน P25 บาท/ตร.ม.']])),
                   whole(fnum(r[ix['ราคาประเมิน P50 บาท/ตร.ม.']])), whole(fnum(r[ix['ราคาประเมิน P75 บาท/ตร.ม.']])),
                   txt(r[ix['พื้นที่ค้นตามแหล่ง']]), txt(r[ix['จังหวัดของพื้นที่ค้น']])]
            cell = f'{math.floor(lon / CONDO_CELL)}_{math.floor(lat / CONDO_CELL)}'
            condo_cells.setdefault(cell, []).append(row)
        for rows_ in condo_cells.values():
            rows_.sort(key=lambda r: (r[0], r[1], r[2]))
        condo_meta = {
            'id': 'condo', 'name': 'Condominium', 'nameTh': 'คอนโดมิเนียม', 'group': 'Land',
            'title': 'CityMETER Condominium Thailand — Research Master', 'kind': 'Google Sheet (internal)', 'tab': '07_PRODUCTION',
            'readOn': a.condo_read_on, 'checkedOn': max(checked) if checked else '', 'exportSha256': sha256_file(a.condo),
            'shown': tally['shown'], 'held': tally['held'], 'noPoint': tally['noPoint'], 'cell': CONDO_CELL, 'cells': sorted(condo_cells),
            'fields': ['lon', 'lat', 'name', 'buildings', 'floors', 'p25', 'p50', 'p75', 'area', 'province'],
            'unitTh': 'รายการ', 'unitEn': 'records',
            'scope': {'th': 'จุดของรายการอาคารชุดในฐานราคาประเมินที่แผนที่ CityMETER วาด ยังไม่ยืนยันพิกัดรายโครงการ ไม่นับเข้าย่าน',
                      'en': 'points of the condominium appraisal records the CityMETER map draws; not a confirmed project location; never counted in a neighbourhood'},
        }
        print(f"condo             shown={tally['shown']:>6} held={tally['held']:>4} noPoint={tally['noPoint']:>4} cells={len(condo_cells):>4}", file=sys.stderr)

    if condo_meta is None and a.current:
        condo_meta = X.current['meta'].get('condo')   # (0.9.0) no new condominium export: data/condo/ is not rewritten
    if condo_meta is None and a.base and (X.extra or {}).get('baseMeta', {}).get('condo'):
        # (0.8.0) no new condominium export: the release keeps the base's display points (data/condo/ is not rewritten)
        condo_meta = X.extra['baseMeta']['condo']
    totals = {
        'closed': n_registry, 'lodgingDrawn': sum(1 for f in closed if f['properties']['_kind'] == 'lodging'), 'outlined': len(closed),
        'held': sum(1 for p in pend if p['status'] == 'held'), 'collections': sum(1 for p in pend if p['status'] == 'collection'),
        'lodgingUndrawn': sum(1 for p in pend if p.get('screen') == 'lodging'), 'added': sum(1 for r in out_rows if r.get('added')),
        'addedRegistry': sum(1 for r in out_rows if r.get('added') and r['kind'] == 'registry'),
        'screenDrawn': sum(1 for f in closed if f['properties']['_kind'] == 'screen'), 'screenUndrawn': len(scr_pending),
        'screenHeld': sum(1 for c_, *_ in scr_codes if c_ in (set(a.screen_hold.split(',')) if a.screen_hold else set())),
        'screenRemoved': (scr_meta or {}).get('removedOwner', 0),
        'codes': len(feats) + len(admit) + len(scr_codes), 'admitted': len(admit), 'areaKm2': round(sum(area) / 1e6, 2), 'provinces': len(set(nprov)),
        'thailandKm2': round(sum(f['properties']['areaSqm'] for f in prov['features']) / 1e6, 1), 'insidePoints': len(inside_points),
    }
    if a.current:
        # (0.9.0) the codes and outlines are the current release's: its totals, with the points counted inside recomputed
        old = dict(X.current['meta']['totals'])
        totals = {**old, 'insidePoints': len(inside_points), 'areaKm2': totals['areaKm2'], 'outlined': totals['outlined'],
                  'provinces': totals['provinces'], 'thailandKm2': totals['thailandKm2']}
        for k in ('areaKm2', 'outlined', 'provinces', 'thailandKm2'):
            if totals[k] != old[k]:
                sys.exit(f'totals.{k}: {totals[k]} counted on the outlines, {old[k]} in the current release')
    elif a.base:
        # (0.8.0) the registry's principal codes are drawn or held; its collection names and the one the owner removed
        # are counted apart, as before; its alias codes point to a principal code (searchable, never a neighbourhood)
        E = X.extra
        totals.update({
            'base': E['base'], 'reviewDrawn': len(E['new']), 'revised': len(E['revised']),
            'heldOwner': sum(1 for _, w in E['held'] if w == 'owner'), 'heldOutline': sum(1 for _, w in E['held'] if w == 'outline'),
            'heldGated': sum(1 for _, w in E['held'] if w == 'gated'), 'principal': E['principal'], 'removed': E['removed'],
            'aliasCodes': len(E['aliasCodes']), 'codes': E['principal'] + E['collections'] + E['removed'],
            'screenRemoved': (E['baseMeta'].get('totals') or {}).get('screenRemoved', 0),
            'lodgingUndrawn': sum(1 for p in pend if p.get('screen') == 'lodging'),
            'screenUndrawn': sum(1 for p in pend if p.get('screen') == 'commercial'), 'screenHeld': 0,
        })
        if totals['outlined'] + totals['held'] != totals['principal'] or totals['collections'] != E['collections']:
            sys.exit(f'totals do not add up: {totals}')
    elif totals['closed'] + totals['lodgingDrawn'] + totals['screenDrawn'] + totals['held'] + totals['collections'] + totals['screenHeld'] + totals['screenRemoved'] != totals['codes']:
        sys.exit(f'totals do not add up: {totals}')
    meta = {
        'dataset': 'CityMETER Commercial District', 'datasetTh': 'ย่านกลางและสิ่งที่อยู่ในย่าน', 'builtOn': a.built_on or date.today().isoformat(),
        # Owner 2026-11-16: the registry's internal working fields (field questions, source ids, merge notes, outline
        # policy versions) are not published — the registry is known here by its read date and export hash only.
        'registry': {'title': 'ทะเบียนย่านกลาง CityMETER', 'kind': 'Google Sheet (internal)', 'readOn': a.read_on,
                     'exportSha256': sha256_file(a.registry) if a.registry else '',
                     # (0.2.1) the rows added after that export, read back from the sheet and checked by SHA-256
                     'admitted': {'on': a.admitted_on, 'tab': registry_tab_on('ชื่อกลาง', a.admitted_on), 'codes': len(admit), 'rowsSha256': admitted_sha} if admit else None},
        'bundle': {'title': 'CityMETER • ทะเบียนย่าน ขอบเขต และหลักฐานล่าสุด.zip', 'sha256': sha256_file(a.bundle_zip) if a.bundle_zip else '',
                   'boundaries': 'national-gis/canonical-boundaries.geojson', 'boundariesSha256': sha256_file(canon_path) if canon_path else '',
                   'revision': ({k: revision.get(k) for k in ('policy_version', 'canonical_codes', 'closed_neighbourhoods', 'pending_without_closed_geometry', 'collection_codes')}
                                | {'positive_area_overlap_pairs': next((v['positive_area_overlap_pairs'] for v in revision.values() if isinstance(v, dict) and 'positive_area_overlap_pairs' in v), None)}) if revision else None},
        'rules': {'minCount': MIN_COUNT, 'topShare': TOP_SHARE, 'strengthMin': STRENGTH_MIN, 'maxHighlights': MAX_HIGHLIGHTS, 'minPeers': MIN_PEERS, 'rareShare': RARE_SHARE, 'nationalShare': NATIONAL_SHARE,
                  'pairMinBoth': PAIR_MIN_BOTH, 'pairMinRho': PAIR_MIN_RHO, 'pairMaxSame': PAIR_MAX_SAME, 'pairsSame': sorted(same, key=lambda s: -s['share']), 'density': 'records per km² of the outline: the registry area_m2, or the area of an owner-amended outline measured in UTM 47N (meta.amendments)'},
        'totals': totals,
        'records': {'dir': 'records', 'fields': REC_FIELDS},
        'condo': condo_meta,
        'lodging': lod_meta,
        # (0.5.0) the registry's commercial screen: codes admitted 2026-11-25 and 26, outlines drawn by the owner's rule
        'screen': scr_meta,
        # (0.2.4) owner amendments of registry outlines, until the registry's next release carries them
        'amendments': {'file': 'amendments/outline-amendments.geojson', 'sha256': sha256_file(a.outline_amendments), 'items': amendments} if amendments and a.outline_amendments else None,
        'added': {'since': 'ข้อมูลรุ่น 16 พ.ย. 2569 (343 ขอบปิด)', 'sinceEn': 'the data of 16 Nov 2026 (343 closed outlines)'} if prev_closed else None,
        'attribution': 'ขอบย่าน: ทะเบียนย่านกลาง CityMETER (ฉบับร่าง) · ถนน แนวน้ำ และอาคารที่ใช้วาดขอบ © OpenStreetMap contributors (ODbL)',
        # (0.8.2) the extract the OpenStreetMap datasets were counted from: the provenance lines name it and its day
        'osm': osm_info if osm_info and osm_info['datasets'] else None,
    }
    if a.current:
        # (0.9.0) the release's own record of its registry, outlines and screens; the datasets are counted again
        cm = X.current['meta']
        # the sets whose file is the one of the release before must count the same: how many cells do
        still = [d['id'] for d in datasets if d['id'] in cur_ds and d['source']['sha256'] == cur_ds[d['id']]['source']['sha256']]
        was = {r['id']: r['c'] for r in X.current['rows']}
        cells = [(r['c'].get(k), was[r['id']].get(k)) for r in out_rows for k in still if k in r['c'] and k in was[r['id']]]
        meta = {**cm, 'rules': {**cm['rules'], **{k: meta['rules'][k] for k in ('pairMaxSame', 'pairsSame')}}, 'builtOn': meta['builtOn'], 'totals': totals, 'records': meta['records'], 'condo': condo_meta,
                'recount': {'on': meta['builtOn'], 'outlines': os.path.basename(a.current_outlines), 'outlinesSha256': sha256_file(a.current_outlines),
                            'check': {'datasets': still, 'cells': len(cells), 'equal': sum(1 for x, y in cells if x == y),
                                      'note': 'counts of the sets whose file did not change, against the release before: an outline is counted as the map draws it'},
                            'carried': sorted(carry)}}
        if meta.get('gathering'):
            meta['gathering'] = {**{k: v for k, v in meta['gathering'].items() if k != 'later'}, 'countsOf': meta['builtOn'],
                                 'note': "places outside every outline of the registry where business gathers (at least three kinds of neighbourhoods, data/gatherings.json; or twenty places and a name people use, "
                                         "DATA_METHOD.md §33), admitted at the owner's request; counted with every other neighbourhood in the round of " + meta['builtOn']}
    if a.base:
        E, bm = X.extra, X.extra['baseMeta']
        meta['registry'] = {**meta['registry'], 'admitted': (bm.get('registry') or {}).get('admitted'),
                            'principal': E['principal'], 'aliasCodes': len(E['aliasCodes'])}
        meta['bundle'] = {**(bm.get('bundle') or {}), 'note': 'the outlines of release ' + (bm.get('release') or '0.7.10') + ' came from this bundle (with the lodging and commercial screens and the owner\'s amendments); 0.8.0 adds and replaces outlines from meta.review'}
        meta['amendments'] = bm.get('amendments')
        meta['added'] = bm.get('added')
        meta['review'] = E['review']
        meta['aliasCodes'] = E['aliasCodes']
        if renamed:
            meta['renamed'] = {'note': "codes the registry renamed since the previous release; the former name stays searchable (CD-ID-04)",
                               'codes': dict(sorted(renamed.items()))}
        if search_words:
            meta['searchWords'] = {'note': "search words of the owner's proposal by central code; searchable only, the name and outline stay the registry's",
                                   'source': sw_source, 'codes': search_words}
    roles = [{'id': rid, 'th': th, 'en': en, 'datasets': ds} for rid, th, en, ds in ROLES]
    doc = {'meta': meta, 'datasets': datasets, 'roles': roles, 'pairs': pairs, 'rows': out_rows, 'pending': pend}

    os.makedirs(a.out, exist_ok=True)
    def dump(name, obj):
        p = os.path.join(a.out, name)
        with open(p, 'w', encoding='utf-8') as f:
            json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
        return {'file': name, 'bytes': os.path.getsize(p), 'sha256': sha256_file(p)}
    files = [dump('neighborhoods.json', doc)] + ([dump('boundaries.geojson', display)] if display is not None else [])
    # shards: rewritten whole (a neighbourhood or a cell that is gone leaves no file behind)
    def shard_dir(name, items):
        folder = os.path.join(a.out, name)
        if os.path.isdir(folder):
            for old in os.listdir(folder):
                if old.endswith('.json'):
                    os.remove(os.path.join(folder, old))
        os.makedirs(folder, exist_ok=True)
        out = [dump(f'{name}/{k}.json', v) for k, v in sorted(items.items())]
        return {'dir': name, 'files': len(out), 'bytes': sum(x['bytes'] for x in out),
                'sha256': hashlib.sha256(''.join(x['file'] + x['sha256'] for x in out).encode()).hexdigest()}
    shard_report = [shard_dir('records', shards)]
    if condo_meta and condo_cells:   # (0.8.0) only when a condominium export was read: the base's shards stay as they are
        shard_report.append(shard_dir('condo', {k: {'cell': k, 'fields': condo_meta['fields'], 'rows': v} for k, v in condo_cells.items()}))
        files.append(dump('condo/index.json', {k: condo_meta[k] for k in ('id', 'readOn', 'checkedOn', 'shown', 'cell', 'cells', 'fields')}))
    stale = os.path.join(a.out, 'points.json')
    if os.path.exists(stale):
        os.remove(stale)  # replaced by records/ (0.1.3)
    report = {'builtOn': meta['builtOn'], 'files': files, 'shards': shard_report, 'totals': totals,
              'datasets': [{k: d[k] for k in ('id', 'records', 'located', 'inside', 'neighbourhoodsWith', 'peers')} for d in datasets],
              'pairs': pairs[:20]}
    dump('build-report.json', report)
    for f_ in files:
        print(f"{f_['file']:<22} {f_['bytes']:>9} bytes", file=sys.stderr)
    for f_ in shard_report:
        print(f"{f_['dir'] + '/':<22} {f_['bytes']:>9} bytes in {f_['files']} files", file=sys.stderr)


if __name__ == '__main__':
    main()
