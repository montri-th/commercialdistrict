#!/usr/bin/env node
/**
 * (0.19.0 · VP-07) data/lens-cards.json — the evidence a neighbourhood's panel files under opportunities, obstacles and
 * risks.
 *
 *   node scripts/build-lens-cards.mjs --admin ../administrativearea [--check] [--built-on YYYY-MM-DD]
 *
 * At the owner's request of 25 Dec 2026 (09:27: point out opportunities, obstacles and risks; 11:40: use proxies from
 * every dataset we hold to the full; 13:55 the same again). The lenses are the Location Intelligence Profile's (LDS
 * 0.9.7): categorical evidence, no score, no gradient, no probability. A card is one measured or modelled fact of one
 * CityMETER dataset — this page's, or a sibling demo's read by scripts/build-nearby-proxies.mjs — filed under a lens by
 * a fixed rule written in this file's `rules` (DATA_METHOD §28).
 *
 * Read from the page's own files: the levels of «ใครอยู่ตรงนี้» at 1 km (data/hood/<id>.json people, mid-rank among the
 * reference neighbourhoods), what the neighbourhood stands out for (data/neighborhoods.json `hl`, the page's rule),
 * the modelled residents inside it and the place history by the shared trend rule (flat within ±2 %), the district's
 * registered population (Administrative Area's packs) and the province among the 77 provinces (its province figures);
 * the price level (data/profile.json) and the rail stations at hand (data/around.json). Roads, rail and roads being
 * built, expropriation decrees and the district's firms come from data/nearby-proxies.json through
 * scripts/nearby-cards.mjs, the same in Shopping Center.
 * The same shape as Shopping Center's file; js/lens-cards.js (the same bytes in both) only fills the slots.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath, pathToFileURL} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = k => args.includes(k);
const opt = (k, d = '') => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const ADMIN = path.resolve(ROOT, opt('--admin', '../administrativearea')), SHOPPING = path.resolve(ROOT, opt('--shopping', '../shoppingcenter'));
const OUT = path.join(ROOT, 'data/lens-cards.json');
process.chdir(ROOT);
const readJSON = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const prior = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
const builtOn = opt('--built-on') || (prior ? JSON.parse(prior).builtOn : new Date().toISOString().slice(0, 10));
const sha = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

const {placeDoc, validPlacesMeta} = await import('../js/place-history.js');
const {residentsDoc} = await import('../js/residents-trend.js');
const {direction, trendFromPack, periodLabel} = await import('../js/shell/trend.js');
const {provinceLeads, validProvinceFigures} = await import('../js/province-context.js');
const {withoutLate} = await import('./late-figures.mjs');
const {decodeData, setProvinces} = await import('../js/model.js');
const {PRICE_WORDS, priceStep} = await import('../js/personas.js');
const {nearbyRules, aheadRules, peerRules, incomeRules, tightRules, swingRules, wentRules, metresToArea, accessRules, floodRules} = await import('./nearby-cards.mjs');
const {ADMIN_UNITS_SCHEMA} = await import('../js/admin-units.js');

/* ---------- the fixed rule (DATA_METHOD §28) ---------- */
const REACH = '1000';                         // in the neighbourhood and within 1 km of its outline
const HIGH = 80, LOW = 20;                    // the top fifth and the bottom fifth of the reference neighbourhoods
const TOP = 0.9, MAX_TOP = 3;                 // the page's «เด่นเรื่อง» rule: the first tenth of its peers
const TENTH = 0.1;
const PRICE_TOP = 4, PRICE_BOTTOM = 0;        // the page's five price steps: High (80 or more) and Budget (under 20)
const INSIDE_MIN = 100;                       // modelled residents inside the outline: fewer than this is too few to read a change from
const HISTORY = ['students-obec', 'uni-students', 'rail-riders'];
const YEAR_WORD = {'students-obec': ['ปีการศึกษา', 'academic year'], 'uni-students': ['ปีการศึกษา', 'academic year']};

/* ---------- inputs ---------- */
const hoods = readJSON('data/neighborhoods.json');
const pmeta = readJSON('data/people/meta.json');
const rmeta = readJSON('data/residents/meta.json');
const hmeta = readJSON('data/places/meta.json');
if (!validPlacesMeta(hmeta)) throw new Error('place-history meta');
const hd = readJSON('data/hood-districts.json');
const provinces = Object.fromEntries(readJSON('data/provinces.geojson').features.map(f => [f.properties.id, f.properties]));
const profile = readJSON('data/profile.json');
const around = readJSON('data/around.json');
const nearby = readJSON('data/nearby-proxies.json');
const figuresFile = path.join(ADMIN, 'data/context/province-figures.json');
const allFigures = readJSON(figuresFile);
if (!validProvinceFigures(allFigures)) throw new Error('province figures: schema');
// a source two rounds late before the next round ranks no province: its figure is in no card
const {figures, leftOut} = withoutLate(allFigures, readJSON(path.join(ADMIN, 'data/freshness.json')), builtOn);
const packs = new Map();
const packOf = code => {
  if (!packs.has(code)) { const f = path.join(ADMIN, `data/trend/population-pack/${code}.json`); packs.set(code, fs.existsSync(f) ? readJSON(f) : null); }
  return packs.get(code);
};
const projections = new Map();
const projectionOf = code => {
  if (!projections.has(code)) { const f = path.join(ADMIN, `data/trend/population-projection/${code}.json`); projections.set(code, fs.existsSync(f) ? readJSON(f) : null); }
  return projections.get(code);
};
// the market packs of Administrative Area, read with its own decoder
const marketPacks = new Map();
const market = {index: readJSON(path.join(ADMIN, 'data/market/index.json')), areaOf: (await import(pathToFileURL(path.join(ADMIN, 'scripts/market/decode.mjs')).href)).areaOf,
  packOf: code => { if (!marketPacks.has(code)) marketPacks.set(code, readJSON(path.join(ADMIN, `data/market/areas/${code}.json`))); return marketPacks.get(code); }};
const ds = Object.fromEntries(hoods.datasets.map(d => [d.id, d]));
// what the page shows under «เด่นเรื่อง»: the page's own model (datasets with points for 90 % or more, peers only)
setProvinces(readJSON('data/provinces.geojson'));
const shown = new Map(decodeData(structuredClone(hoods)).rows.map(r => [r.id, r.hl || []]));

/* ---------- words ---------- */
const MONTHS_TH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const thDay = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? `${Number(m[3])} ${MONTHS_TH[m[2] - 1]} ${Number(m[1]) + 543}` : String(iso || ''); };
const enDay = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? `${Number(m[3])} ${MONTHS_EN[m[2] - 1]} ${m[1]}` : String(iso || ''); };
const labels = {};
const label = (key, th, en) => { labels[key] ??= en == null ? {th} : {th, en}; return key; };
label.unit = (key, unit, unitEn) => Object.assign(labels[key], {unit, unitEn});
const span = (a, b, [th, en] = ['ปี', '']) => label(`sp:${en}:${a}:${b}`, `${th} ${periodLabel(a, 'th')} → ${periodLabel(b, 'th')}`, `${en ? `${en} ` : ''}${periodLabel(a, 'en')} → ${periodLabel(b, 'en')}`);
const months12 = d => label(`m12:${d.latest.end}`, `เฉลี่ย 12 เดือนถึง ${periodLabel(d.latest.end, 'th')} เทียบ 12 เดือนก่อนหน้า`, `the mean of the 12 months to ${periodLabel(d.latest.end, 'en')} against the 12 before`);
const sum12 = d => label(`s12:${d.latest.end}`, `รวม 12 เดือนถึง ${periodLabel(d.latest.end, 'th')} เทียบ 12 เดือนก่อนหน้า`, `the 12 months to ${periodLabel(d.latest.end, 'en')} against the 12 before`);
const round1 = x => Math.round(x * 10) / 10;
const about = x => { const s = x >= 10000 ? 1000 : x >= 1000 ? 100 : 10; return Math.round(x / s) * s; };

const ref = pmeta.levels.reference.n;
const COHORT = {th: ` ${ref} ย่านชุดอ้างอิง`, en: `the ${ref} reference neighbourhoods`};
const cohortTh = `เทียบกับย่านชุดอ้างอิง ${ref} ย่าน`, cohortEn = `against the ${ref} reference neighbourhoods`;
const reachTh = 'ในย่านและไม่เกิน 1 กม. จากขอบย่าน ข้ามแม่น้ำนับผ่านทางข้าม ระยะเส้นตรง ไม่ใช่ระยะเดินหรือขับรถ';
const reachEn = 'in the neighbourhood and within 1 km of its outline, across a river through the nearest crossing; straight lines, not walking or driving distance';
const popMonth = periodLabel(pmeta.residents.populationMonth, 'th'), popMonthEn = periodLabel(pmeta.residents.populationMonth, 'en');
const histTh = `รวมจากข้อมูลรายสถานที่ภายในขอบย่าน (ไฟล์ ${thDay(hmeta.builtOn)}) · แห่งที่ไม่มีตัวเลขไม่นับเป็นศูนย์`;
const histEn = `added up from per-place records inside the neighbourhood’s outline (file of ${enDay(hmeta.builtOn)}); a place without a figure is not counted as zero`;

const LENSES = [
  {id: 'opportunity', th: 'โอกาส', en: 'Opportunities', cue: 'OP', shape: 'diamond', profile: 'li.opportunity',
    hint: {th: 'หลักฐานด้านบวก: คนรอบย่านที่อยู่ระดับสูง สิ่งที่ย่านเด่น การเข้าถึง และทิศทางที่เพิ่มขึ้น', en: 'Evidence in favor: people around at a high level, what the neighbourhood stands out for, access, and what is rising'}},
  {id: 'obstacle', th: 'อุปสรรค', en: 'Obstacles', cue: 'TH', shape: 'triangle', profile: 'li.threat',
    hint: {th: 'สภาพวันนี้ที่ขวางอยู่: ศูนย์และตลาดหนาแน่น คนรอบย่านน้อย หรือราคาและธุรกิจเบาบาง', en: 'What stands in the way today: dense centers and markets, few people around, or thin prices and business'}},
  {id: 'risk', th: 'ความเสี่ยง', en: 'Risks', cue: 'TH', shape: 'triangle', profile: 'li.threat',
    hint: {th: 'สิ่งที่อาจกระทบภายหลัง: เขตที่จะเวนคืน น้ำท่วมในอดีต และตัวเลขที่ลดลง', en: 'What may weigh later: land under an expropriation decree, past flooding, and figures that are falling'}},
];
const STATES = {observed: {th: 'วัดได้จากแหล่ง', en: 'observed'}, derived: {th: 'คำนวณจากค่าที่วัดได้', en: 'derived from observed'}, modelled: {th: 'แบบจำลอง', en: 'modelled'}};
const levelRule = (high, th, en) => ({th: `${th}อยู่ระดับ ${high ? 5 : 1} จาก 5 (${high ? 'หนึ่งในห้าบนสุด' : 'หนึ่งในห้าล่างสุด'}) ${cohortTh}`, en: `${en} at level ${high ? 5 : 1} of 5 (the ${high ? 'top' : 'bottom'} fifth) ${cohortEn}`});
const trendRule = dir => ({
  th: `${dir > 0 ? 'เพิ่มขึ้น' : 'ลดลง'}เกิน 2% ตามกติกาแนวโน้มของเว็บ: ข้อมูลรายปีเทียบปีล่าสุดกับปีแรกของช่วง 5 ปี (หรือทั้งช่วงถ้าสั้นกว่า) · ข้อมูลรายเดือนเทียบ 12 เดือนล่าสุดกับ 12 เดือนก่อนหน้า`,
  en: `${dir > 0 ? 'up' : 'down'} by more than 2% under the site’s trend rule: a yearly series reads its latest year against the first of five years (or its whole span when shorter), a monthly one the latest 12 months against the 12 before`});
const insideRule = dir => { const r = trendRule(dir); return {th: `${r.th} · เฉพาะย่านที่มีคนในทะเบียนในขอบตั้งแต่ ${INSIDE_MIN} คน`, en: `${r.en}; only neighbourhoods with ${INSIDE_MIN} or more registered people inside the outline`}; };
const residentsBasis = {th: `คนในทะเบียนราษฎร ${popMonth} กรมการปกครอง กระจายลงอาคารของ CityMETER (แบบจำลอง) · ${reachTh}`, en: `registered population of ${popMonthEn}, Department of Provincial Administration, spread over CityMETER’s buildings (modelled); ${reachEn}`};
const insideBasis = {th: `${rmeta.source.name} (ไฟล์ ${thDay(rmeta.builtOn)}) · ${rmeta.boundary.th}`, en: `${rmeta.source.name.replace(/\(ทะเบียนราษฎร\)/, '(civil registration)')} (file of ${enDay(rmeta.builtOn)}); ${rmeta.boundary.en}`};
const districtBasis = {th: 'ทะเบียนราษฎรรายเดือน กรมการปกครอง ผ่าน CityMETER · ขอบเขตอำเภอหรือเขตที่จุดอ้างอิงของย่านตั้งอยู่ · นับตามทะเบียนบ้าน ไม่ใช่คนที่อยู่จริง', en: 'monthly civil registration, Department of Provincial Administration, through CityMETER; the district the neighbourhood’s reference point stands in; people registered there, not people living there'};
const provinceBasis = {th: `ไฟล์ตัวเลขจังหวัดของ CityMETER Administrative Area (${thDay(figures.builtOn)}) · ช่วงเวลาและแหล่งของแต่ละตัวเลขอยู่ใน «จังหวัดนี้เทียบ 77 จังหวัด» · ขอบเขต: ทั้งจังหวัด`, en: `CityMETER Administrative Area’s province figures (${enDay(figures.builtOn)}); each figure’s period and source are in “This province among the 77 provinces”; boundary: the whole province`};
const peersBasis = {th: `{4} · ภายในขอบย่านของทะเบียนย่านกลาง CityMETER (ข้อมูล ${thDay(hoods.meta.builtOn)})`, en: `{4}; inside the outline of CityMETER’s central neighbourhood register (data of ${enDay(hoods.meta.builtOn)})`};
const peersNext = {th: 'สำหรับธุรกิจหมวดเดียวกันคือคู่แข่งที่กระจุกตัว สำหรับหมวดอื่นคือแรงดึงคนเข้าย่าน ตรวจว่าธุรกิจของเราอยู่ฝั่งไหน', en: 'For a business of the same kind this is clustered competition, for another kind a draw into the neighbourhood: check which side yours is on'};
const topWhen = {th: 'ข้อที่หน้านี้แสดงใน «เด่นเรื่อง»: อยู่ใน 10% แรกของย่านที่เทียบได้ ตามกติกาจุดเด่นของหน้า ไม่เกิน 3 ข้อ', en: 'what this page shows under “Stands out for”: in the first tenth of its comparable neighbourhoods by the page’s highlight rule; three at most'};

const N = nearbyRules(nearby, {label, words: {
  th: 'ย่าน', en: 'neighbourhood',
  reach: {road: {th: 'ในย่านหรือห่างขอบย่านไม่เกิน 200 ม.', en: 'in the neighbourhood or within 200 m of its outline'}, junction: {th: 'ในย่านหรือห่างขอบย่านไม่เกิน 200 ม.', en: 'in the neighbourhood or within 200 m of its outline'},
    rail: {th: 'ในย่านหรือห่างขอบย่านไม่เกิน 1 กม.', en: 'in the neighbourhood or within 1 km of its outline'}, coming: {th: 'ห่างขอบย่านไม่เกิน 5 กม.', en: 'within 5 km of its outline'},
    zone: {th: 'ผ่านย่านหรือห่างขอบย่านไม่เกิน 200 ม.', en: 'that crosses the neighbourhood or lies within 200 m of its outline'}},
  basis: {th: 'ระยะเส้นตรงจากขอบย่าน', en: 'straight-line distance from the outline'},
  inZone: {th: 'เส้นร่างผ่านหรือแตะย่าน', en: 'the drafted line crosses or touches the neighbourhood'},
  districts: {th: 'อำเภอและเขตที่มีย่านในทะเบียน', en: 'districts that hold a neighbourhood of the register'},
}});
const AHEAD = aheadRules(projectionOf, {label, sample: 'BKK'});
STATES.projected = AHEAD.projected;
const PEERS = peerRules(market, {label});
// Administrative Area's own files: household income and spending of the province, flooding of the unit that holds the neighbourhood's reference point, else of its district or its province
const householdIncome = readJSON(path.join(ADMIN, 'data/trend/household-income.json')), INCOME = incomeRules(householdIncome, {label}), TIGHT = tightRules(householdIncome, readJSON(path.join(ADMIN, 'data/trend/household-spending.json')));
const FLOOD = floodRules(readJSON(path.join(ADMIN, 'data/context/flood.json')), {label});
// (0.25.0) what the neighbourhood leans on: visitors, a big shop that went, one centre
const SWING = swingRules(readJSON(path.join(ADMIN, 'data/trend/visitors-year.json')), figures, {label, gate: {th: ' และผู้เข้าพักในย่านและไม่เกิน 1 กม. อยู่ในหนึ่งในห้าบนสุดของชุดอ้างอิง', en: ', and guests staying in the neighbourhood and within 1 km are in the top fifth of the reference set'}});
const WENT = wentRules(readJSON(path.join(ADMIN, 'data/market/coming.json')), {label, words: {id: 'draw-went', lens: 'risk', reach: {th: 'ในย่านหรือห่างขอบย่านไม่เกิน 1 กม. ', en: 'in the neighbourhood or within 1 km of its outline'}, basis: {th: 'ระยะเส้นตรงจากขอบย่าน', en: 'straight-line distance from the outline'},
  next: {th: 'คนที่เคยมาเพราะที่นั่นอาจไม่ผ่านมาอีก หรืออาจมองหาร้านใหม่ในย่าน ดูหน้างานว่าที่เดิมเปลี่ยนเป็นอะไรและคนเดินเปลี่ยนไปแค่ไหน', en: 'People who came for it may stop passing, or look for other shops here: see on site what its place became and how the footfall changed'}}});
const outlines = Object.fromEntries(readJSON('data/boundaries.geojson').features.map(f => [f.properties.id, f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.flat() : f.geometry.coordinates]));
const wentNear = id => (outlines[id] ? WENT.cardsAt(r => { const m = metresToArea(r.lon, r.lat, outlines[id]); return m <= 1000 ? m : null; }) : []);
const centresFile = path.join(SHOPPING, 'data/venue-buildings.geojson'), checkedCentres = new Map();      // the checked outlines of the centres (CityMETER Shopping Center)
for (const f of readJSON(centresFile).features) for (const v of f.properties.venue_ids) checkedCentres.set(v, [...(checkedCentres.get(v) || []), ...(f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.map(p => p[0]) : [f.geometry.coordinates[0]])]);
const LEAN = {sets: new Set('apparel bank beautyclinic beautystores camera carservice fitness furniture goldshops grocery hobbystores luxurybrands massagespa nail opticalshops pet pharmacy playground restaurant salonbarber sportstores'.split(' ')), least: 5, share: 0.6, kinds: 3, metres: 5};
/** The one centre whose checked building holds most of the shops of three kinds or more: [rule, centre, [[kind, inside, all], …]] or nothing. Kinds are never added up. */
function leansOn(hood) {
  const by = new Map();
  for (const [d, lon, lat] of hood.records.rows) if (LEAN.sets.has(hoods.datasets[d]?.id)) by.set(d, [...(by.get(d) || []), [lon, lat]]);
  const sets = [...by].filter(([, at]) => at.length >= LEAN.least), found = [];
  if (sets.length < LEAN.kinds) return [];
  for (const r of hood.records.rows) {
    const rings = hoods.datasets[r[0]]?.id === 'shoppingcenter' && checkedCentres.get(r[4]);
    if (!rings) continue;
    const held = sets.map(([d, at]) => [d, at.filter(([lon, lat]) => rings.some(ring => metresToArea(lon, lat, [ring]) <= LEAN.metres)).length, at.length]).filter(([, n, all]) => n / all >= LEAN.share);
    if (held.length >= LEAN.kinds) found.push([r, held]);
  }
  const best = found.sort((a, b) => b[1].length - a[1].length || b[1][0][1] - a[1][0][1])[0];
  return best ? [['one-centre', label(`vc:${best[0][4]}`, best[0][5], best[0][6] || null), best[1].sort((a, b) => b[1] - a[1]).map(([d, n, all]) => { const x = hoods.datasets[d], key = label(`lk:${x.id}`, x.nameTh, x.name); label.unit(key, x.unitTh, x.unitEn); return [key, n, all]; })]] : [];
}
// CityMETER Road Accessibility: how much of the 3 km circle can drive to the middle place of the neighbourhood, among the neighbourhoods of the register
const ACCESS = accessRules(nearby.access, Object.entries(nearby.places).filter(([, x]) => x.a).map(([id, x]) => [id, x.a]), {label, groups: () => ({th: 'ย่านในทะเบียน', en: 'neighbourhoods of the register'}), words: {point: false, boundary: {th: 'ขอบเขต: วงรัศมี 3 กม. รอบทุกจุดกว้างราว 380 ม. ที่มีถนนในขอบย่าน แล้วใช้ค่ากลาง', en: 'boundary: the circle of 3 km round every place of about 380 m with a road inside the outline, the middle value taken'}}});
const thisHood = label('this:hood', 'ย่าน', 'the neighbourhood');
const admin = readJSON('data/admin-units.json');
if (admin.schema !== ADMIN_UNITS_SCHEMA) throw new Error('admin units: schema');
const unitLabel = ([at, th, en, kind]) => label(`u:${at}`, kind === 'S' ? `แขวง${th}` : th.replace(/\s+/, ''), kind === 'S' ? `${en} Subdistrict` : en || null);
// the readings behind a price level, in the page's words (js/personas.js readingWords, both languages)
const n0 = v => Math.round(v).toLocaleString('en-US');
const READ = {
  hotel: v => [`ที่พัก ราคาที่บันทึกกลาง ${n0(v)} บาท/คืน`, `lodging median recorded price ${n0(v)} baht a night`],
  condo: v => [`ห้องชุด ราคาประเมินกลาง ${n0(v)} บาท/ตร.ม.`, `condominiums median appraisal ${n0(v)} baht/m²`],
  rest: v => [`ร้านอาหาร ราคา 300 บาทขึ้นไป ${n0(v)}%`, `restaurants ${n0(v)}% priced 300 baht or more`],
  office: v => [`สำนักงาน ค่าเช่ากลาง ${n0(v)} บาท/ตร.ม./เดือน`, `offices median asking rent ${n0(v)} baht/m² a month`],
  school: v => [`โรงเรียน เอกชนและนานาชาติ ${n0(v)}%`, `schools ${n0(v)}% private or international`],
  grocery: v => [`ซูเปอร์มาร์เก็ต แบรนด์ระดับบน ${n0(v)}%`, `supermarkets ${n0(v)}% upmarket banners`],
  lux: v => [`แบรนด์หรู ${n0(v)} จุดขาย`, `luxury brands ${n0(v)} points of sale`],
};
const EN_STEP = ['Budget', 'Fairly budget', 'Middle', 'Fairly high', 'High'], TH_STEP = ['ประหยัด', 'ค่อนข้างประหยัด', 'กลาง', 'ค่อนข้างสูง', 'สูง'];
if (![TH_STEP, EN_STEP].some(w => PRICE_WORDS.every((x, i) => x[0] === w[i]))) throw new Error('price words: the page has others');
const dayOf = id => { const d = ds[id]?.dates || {}; return d.asOf || d.checkedOn || d.builtOn || d.readOn || ''; };
const priceSets = [['hotel', 'ที่พัก', 'lodging'], ['restaurant', 'ร้านอาหาร', 'restaurants'], ['office', 'สำนักงาน', 'offices'], ['school', 'โรงเรียน', 'schools'], ['grocery', 'ซูเปอร์มาร์เก็ต', 'supermarkets'], ['luxurybrands', 'แบรนด์หรู', 'luxury brands']].filter(([id]) => dayOf(id));
const priceBasis = {
  th: `ราคาที่บันทึกและสัดส่วนชนิดของสถานที่ในชุดข้อมูล CityMETER: ห้องชุด ราคาประเมิน ตรวจ 5 พ.ย. 2569 · ${priceSets.map(([id, th]) => `${th} ${thDay(dayOf(id))}`).join(' · ')} · ราคาห้องพักไม่ทราบช่วงเวลา · ${profile.meta.distance.th}`,
  en: `prices on record and shares of kinds of place in CityMETER datasets: condominiums, appraisals checked 5 Nov 2026 · ${priceSets.map(([id, , en]) => `${en} ${enDay(dayOf(id))}`).join(' · ')}; the lodging prices carry no period; ${profile.meta.distance.en}`};
const priceText = step => ({th: `ระดับราคาในย่านอยู่ขั้น «${TH_STEP[step]}» {0}/100: {1}`, en: `The price level here reads “${EN_STEP[step]}”, {0}/100: {1}`});

const RULES = [
  {id: 'res-high', lens: 'opportunity', state: 'modelled', cohort: COHORT, args: ['int', 'level'],
    th: 'คนอยู่ในย่านและไม่เกิน 1 กม. จากขอบย่าน ราว {0} คน · {1}', en: 'About {0} people live in the neighbourhood and within 1 km of its outline · {1}',
    basis: residentsBasis, when: levelRule(true, 'คนที่อยู่ในย่านและรอบย่าน', 'people living near'),
    next: {th: 'คนในทะเบียนไม่ใช่คนที่อยู่จริงทั้งหมด ตรวจกลุ่มอายุ ที่อยู่อาศัย และกำลังซื้อของลูกค้าเป้าหมายในพื้นที่จริง', en: 'Registered people are not all the people who live here: check the ages, housing and spending power of the target customers on site'}},
  {id: 'gst-high', lens: 'opportunity', state: 'modelled', cohort: COHORT, args: ['int', 'level'],
    th: 'ผู้เข้าพักในย่านและไม่เกิน 1 กม. จากขอบย่าน ราว {0} คนต่อปี · {1}', en: 'About {0} overnight guests a year in the neighbourhood and within 1 km of its outline · {1}',
    basis: {th: `${pmeta.gst.th} · ${pmeta.gst.source.th} · ${reachTh}`, en: `${pmeta.gst.en}; ${pmeta.gst.source.en}; ${reachEn}`},
    when: levelRule(true, 'ผู้เข้าพัก', 'overnight guests'),
    next: {th: 'เป็นค่าจากห้องพักคูณอัตราของทั้งจังหวัด ไม่ใช่จำนวนผู้เข้าพักที่นับได้ในย่าน ตรวจฤดูกาลและประเภทผู้เข้าพัก', en: 'Rooms times the whole province’s rate, not guests counted here: check the seasons and the kinds of guests'}},
  {id: 'com-high', lens: 'opportunity', state: 'derived', cohort: COHORT, args: ['int', 'level'],
    th: 'คนมาทำงานและเรียนในย่านและไม่เกิน 1 กม. จากขอบย่าน อย่างน้อย {0} คน · {1}', en: 'At least {0} people come to work and study in the neighbourhood and within 1 km of its outline · {1}',
    basis: {th: `${pmeta.com.th} · ชุดข้อมูล CityMETER · ${reachTh}`, en: `${pmeta.com.en}; CityMETER datasets; ${reachEn}`},
    when: levelRule(true, 'คนมาทำงานและเรียน', 'people who come to work and study'),
    next: {th: 'เป็นค่าอย่างน้อยจากสถานที่ที่บันทึกจำนวนคน ตรวจที่ทำงานที่ไม่มีตัวเลขและเวลาเข้าออก', en: 'A floor from the places that record people: check the workplaces without a figure and their hours'}},
  {id: 'top-count', lens: 'opportunity', state: 'observed', args: ['label', 'int', 'label', 'int', 'label', 'int'],
    th: 'ในย่านมี{0} {1} {2} · มากอันดับ {3} จาก {5} ย่านที่เทียบได้', en: '{0} in the neighbourhood: {1} {2} · count rank {3} of {5} comparable neighbourhoods',
    basis: peersBasis, when: topWhen, next: peersNext},
  {id: 'top-density', lens: 'opportunity', state: 'derived', args: ['label', 'int', 'label', 'int', 'label', 'int'],
    th: 'ในย่านมี{0} {1} {2} · แน่นอันดับ {3} จาก {5} ย่านที่เทียบได้ (ต่อ ตร.กม. ของย่าน)', en: '{0} in the neighbourhood: {1} {2} · density rank {3} of {5} comparable neighbourhoods (per km² of the neighbourhood)',
    basis: peersBasis, when: topWhen, next: peersNext},
  {id: 'top-share', lens: 'opportunity', state: 'derived', args: ['label', 'int', 'label', 'pct', 'label', 'int'],
    th: 'ในย่านมี{0} {1} {2} · {3} ของ {5} {2}ที่มีพิกัดทั้งประเทศ', en: '{0} in the neighbourhood: {1} {2} · {3} of the {5} located nationwide',
    basis: peersBasis, when: topWhen, next: peersNext},
  {id: 'top-rare', lens: 'opportunity', state: 'observed', args: ['label', 'int', 'label', 'int', 'label', 'int'],
    th: 'ในย่านมี{0} {1} {2} · 1 ใน {3} ย่านที่มี จาก {5} ย่านในจังหวัดที่ชุดข้อมูลครอบคลุม', en: '{0} in the neighbourhood: {1} {2} · one of the {3} neighbourhoods holding any, of {5} in the provinces the dataset covers',
    basis: peersBasis, when: topWhen, next: peersNext},
  {id: 'price-high', lens: 'opportunity', state: 'derived', args: ['int', 'label'], ...priceText(PRICE_TOP), basis: priceBasis,
    when: {th: 'ระดับราคารวมตั้งแต่ 80 จาก 100 (ขั้นบนสุดของ 5 ขั้น) จากราคาอย่างน้อย 2 ด้าน', en: 'an overall price level of 80 or more of 100 (the top of five steps) from two kinds of price or more'},
    next: {th: 'เป็นราคาของสถานที่ ไม่ใช่รายได้ของคน และมักมาพร้อมค่าเช่าพื้นที่สูง ตรวจกับยอดซื้อต่อบิลของร้านระดับเดียวกันในย่าน', en: 'These are prices of places, not incomes, and they tend to come with high rents: check them against the bill size of shops at the same level nearby'}},
  {id: 'rail-near', lens: 'opportunity', state: 'observed', args: ['int', 'int'],
    th: 'มีสถานีรางในย่านหรือห่างขอบย่านไม่เกิน 800 ม. {0} รายการ (สถานี–สาย) ในจำนวนนี้อยู่ในย่าน {1}', en: '{0} rail station–line records in the neighbourhood or within 800 m of its outline, {1} of them inside',
    basis: {th: `CityMETER Transit ${thDay(dayOf('transit'))} · ในขอบย่านและไม่เกิน 800 ม. จากขอบ อีกฝั่งแม่น้ำวัดผ่านทางข้าม · สถานีเปลี่ยนสายนับตามจำนวนสาย`, en: `CityMETER Transit, ${enDay(dayOf('transit'))}; inside the outline and within 800 m of it, across a river through the crossings; an interchange counts once per line`},
    when: {th: 'มีสถานีรางอย่างน้อย 1 รายการในย่านหรือห่างขอบย่านไม่เกิน 800 ม. · ย่านที่เด่นเรื่องสถานีรางอยู่แล้วใช้ข้อนั้นแทน', en: 'at least one rail station record in the neighbourhood or within 800 m of its outline; a neighbourhood that already stands out for its rail stations keeps that card instead'},
    next: {th: 'ตรวจทางเดินจากสถานีเข้าย่าน และจำนวนผู้โดยสารของสถานี', en: 'Check the walk from the station into the neighbourhood, and the station’s ridership'}},
  N.rules['rail-soon'],
  ACCESS.rules['drive-high'],
  N.rules['road-high'],
  N.rules['junction-high'],
  N.rules['road-up'],
  {id: 'hist-up', lens: 'opportunity', state: 'derived', args: ['label', 'pct', 'label', 'int', 'int', 'label'],
    th: '{0} ในย่าน เพิ่มขึ้น {1} ({2}: {3} → {4} {5})', en: '{0} in the neighbourhood: up {1} ({2}: {3} → {4} {5})',
    basis: {th: histTh, en: histEn}, when: trendRule(1),
    next: {th: 'ดูกราฟใน «สถานที่ในย่านนี้เปลี่ยนไปอย่างไร» ว่าเพิ่มต่อเนื่องหรือเฉพาะปีล่าสุด', en: 'See the chart of how the places in this neighbourhood have changed: steady, or the latest year only'}},
  {id: 'inres-up', lens: 'opportunity', state: 'modelled', args: ['pct', 'label', 'int', 'int'],
    th: 'คนในทะเบียนในย่าน (แบบจำลอง) เพิ่มขึ้น {0} ({1}: {2} → {3} คน)', en: 'Registered people in the neighbourhood (modelled): up {0} ({1}: {2} → {3})',
    basis: insideBasis, when: insideRule(1),
    next: {th: 'เป็นค่าที่กระจายจากตำบลหรือแขวงลงอาคาร ดูกราฟคนในย่านและกลุ่มอายุที่เพิ่ม', en: 'Spread from the subdistrict over buildings: see the chart of people in the neighbourhood and which ages grew'}},
  N.rules['road-soon'],
  {id: 'dist-pop-up', lens: 'opportunity', state: 'observed', args: ['label', 'pct', 'label', 'int', 'int'],
    th: 'คนในทะเบียนของ{0}เพิ่มขึ้น {1} ({2}: {3} → {4} คน)', en: 'Registered population of {0}: up {1} ({2}: {3} → {4})',
    basis: districtBasis, when: trendRule(1),
    next: {th: 'ดูกราฟใน «พื้นที่นี้เปลี่ยนไปอย่างไร» และกลุ่มอายุที่เพิ่ม', en: 'See the chart in “How this area has changed”, and which ages grew'}},
  AHEAD.rules['ahead-up'],
  AHEAD.rules['ahead-work-up'],
  PEERS.rules['peers-few'],
  N.rules['biz-dense'],
  N.rules['biz-up'],
  {id: 'prov-lead', lens: 'opportunity', state: 'derived', args: ['label', 'label'],
    th: '{0}อยู่ใน 10% แรกของ 77 จังหวัด: {1}', en: '{0} is in the first tenth of the 77 provinces: {1}',
    basis: provinceBasis,
    when: {th: 'ตัวเลขที่ไฟล์จังหวัดตั้งให้เป็นตัวนำได้ และอันดับอยู่ใน 10% แรกของจังหวัดที่มีค่า ไม่เกิน 4 ตัว', en: 'figures the province file allows to lead, ranked in the first tenth of the provinces with a value; four at most'},
    next: {th: 'เป็นตัวเลขของทั้งจังหวัด ไม่ใช่ของย่าน รายได้ครัวเรือนเป็นค่าประมาณจากการสำรวจ สัญญาณกำลังซื้ออื่นเป็นตัวชี้วัดแทน ไม่ใช่รายได้ของลูกค้าหรือยอดขาย', en: 'These describe the whole province, not the neighbourhood; household income is a survey estimate, the other spending-power signals are proxies, not customers’ income or sales'}},
  INCOME.rules['inc-up'],
  {id: 'prov-up', lens: 'opportunity', state: 'derived', args: ['label', 'label'],
    th: 'ทิศทางของ{0}เทียบปีก่อนอยู่ใน 10% แรกของจังหวัด: {1}', en: 'The direction of {0} against the year before is in the first tenth of the provinces: {1}',
    basis: provinceBasis,
    when: {th: 'ตัวเลขกลุ่ม «ทิศทางเทียบปีก่อน» ที่เป็นร้อยละ มีค่าบวก และอันดับอยู่ใน 10% แรกของจังหวัดที่มีค่า', en: 'percentage figures of “The direction against the year before” that are positive and rank in the first tenth of the provinces with a value'},
    next: {th: 'เป็นการเปลี่ยนแปลงหนึ่งปีของทั้งจังหวัด ดูหลายปีใน Administrative Area ก่อนสรุป', en: 'A one-year change of the whole province: read several years in Administrative Area before concluding'}},
  {id: 'ctr-high', lens: 'obstacle', state: 'observed', cohort: COHORT, args: ['int', 'level'],
    th: 'ศูนย์การค้าและตลาดในย่านและไม่เกิน 1 กม. จากขอบย่าน {0} แห่ง · {1}', en: '{0} shopping centers and markets in the neighbourhood and within 1 km of its outline · {1}',
    basis: {th: `CityMETER Shopping Center (ข้อมูล ${thDay(ds.shoppingcenter?.dates?.builtOn || ds.shoppingcenter?.dates?.checkedOn || pmeta.builtOn)}) · ${reachTh}`, en: `CityMETER Shopping Center (data of ${enDay(ds.shoppingcenter?.dates?.builtOn || ds.shoppingcenter?.dates?.checkedOn || pmeta.builtOn)}); ${reachEn}`},
    when: levelRule(true, 'ศูนย์การค้าและตลาด', 'centers and markets'),
    next: {th: 'แยกคู่แข่งโดยตรงออกจากตัวหนุนที่ทำให้ย่านเป็นจุดหมาย ตามประเภท ขนาด และกลุ่มลูกค้าของแต่ละแห่ง', en: 'Tell direct competitors from the places that make the area a destination, by each one’s type, size and customers'}},
  {id: 'res-low', lens: 'obstacle', state: 'modelled', cohort: COHORT, args: ['int', 'level'],
    th: 'คนอยู่ในย่านและไม่เกิน 1 กม. จากขอบย่าน ราว {0} คน · {1}', en: 'About {0} people live in the neighbourhood and within 1 km of its outline · {1}',
    basis: residentsBasis, when: levelRule(false, 'คนที่อยู่ในย่านและรอบย่าน', 'people living near'),
    next: {th: 'ตรวจว่าลูกค้าหลักมาจากไหน: คนทำงาน ผู้มาเยือน หรือคนขับรถผ่าน ซึ่งตัวเลขนี้ไม่นับ', en: 'Check where the main customers come from: workers, visitors or passing drivers, whom this figure does not count'}},
  ACCESS.rules['drive-low'],
  ACCESS.rules['one-way'],
  {id: 'price-low', lens: 'obstacle', state: 'derived', args: ['int', 'label'], ...priceText(PRICE_BOTTOM), basis: priceBasis,
    when: {th: 'ระดับราคารวมต่ำกว่า 20 จาก 100 (ขั้นล่างสุดของ 5 ขั้น) จากราคาอย่างน้อย 2 ด้าน', en: 'an overall price level under 20 of 100 (the bottom of five steps) from two kinds of price or more'},
    next: {th: 'ราคาต่ำอาจแปลว่าต้นทุนพื้นที่ต่ำด้วย ตรวจราคาขายที่ลูกค้าเป้าหมายจ่ายจริง และรูปแบบร้านที่ใช้ปริมาณแทนราคา', en: 'Low prices can also mean low site costs: check what the target customers really pay, and formats that work on volume'}},
  PEERS.rules['peers-many'],
  N.rules['biz-thin'],
  TIGHT.rules.tight,
  N.rules.zone,
  {id: 'one-centre', lens: 'risk', state: 'derived', args: ['label', 'list'],
    th: 'ร้านของย่านนี้รวมอยู่ในศูนย์เดียว คือ {0} ในอาคารนั้นมี {1}', en: 'The shops of this neighbourhood gather in one centre, {0}; its building holds {1}',
    basis: {th: `จุดของแต่ละชุดในย่านที่อยู่ในขอบอาคารของศูนย์ เผื่อ ${LEAN.metres} ม. · ขอบอาคารที่ตรวจแล้วของ CityMETER Shopping Center (${checkedCentres.size} ศูนย์) © ผู้ร่วมสร้าง OpenStreetMap · แต่ละชุดนับแยก ไม่รวมกัน`, en: `points of each dataset in the neighbourhood that stand in the centre’s building, ${LEAN.metres} m to spare; checked outlines of CityMETER Shopping Center (${checkedCentres.size} centres), © OpenStreetMap contributors; datasets are counted apart and never added up`},
    when: {th: `ชุดร้านอย่างน้อย ${LEAN.kinds} ชุดที่มีในย่านตั้งแต่ ${LEAN.least} แห่ง อยู่ในศูนย์เดียวกันชุดละ ${LEAN.share * 100}% ขึ้นไป`, en: `${LEAN.kinds} kinds of shop or more, each with ${LEAN.least} places or more in the neighbourhood, have ${LEAN.share * 100}% or more of them in the same centre`},
    next: {th: 'ถ้าศูนย์นี้ปรับโฉม เปลี่ยนผู้เช่า หรือปิดบางส่วน ทั้งย่านจะเปลี่ยนตาม ตรวจแผนของศูนย์ และร้านนอกศูนย์ที่มีลูกค้าของตัวเอง', en: 'If the centre refits, changes tenants or closes in part, the neighbourhood changes with it: check its plans, and the shops outside it that have customers of their own'}},
  WENT.rules['draw-went'],
  SWING.rules['visit-swing'],
  FLOOD.rules['flood-seen'],
  {id: 'hist-down', lens: 'risk', state: 'derived', args: ['label', 'pct', 'label', 'int', 'int', 'label'],
    th: '{0} ในย่าน ลดลง {1} ({2}: {3} → {4} {5})', en: '{0} in the neighbourhood: down {1} ({2}: {3} → {4} {5})',
    basis: {th: histTh, en: histEn}, when: trendRule(-1),
    next: {th: 'ดูกราฟใน «สถานที่ในย่านนี้เปลี่ยนไปอย่างไร» ว่าลดต่อเนื่องหรือเฉพาะปีล่าสุด', en: 'See the chart of how the places in this neighbourhood have changed: steady, or the latest year only'}},
  N.rules['road-down'],
  {id: 'inres-down', lens: 'risk', state: 'modelled', args: ['pct', 'label', 'int', 'int'],
    th: 'คนในทะเบียนในย่าน (แบบจำลอง) ลดลง {0} ({1}: {2} → {3} คน)', en: 'Registered people in the neighbourhood (modelled): down {0} ({1}: {2} → {3})',
    basis: insideBasis, when: insideRule(-1),
    next: {th: 'เป็นค่าที่กระจายจากตำบลหรือแขวงลงอาคาร ดูกราฟคนในย่านและกลุ่มอายุที่ลด', en: 'Spread from the subdistrict over buildings: see the chart of people in the neighbourhood and which ages fell'}},
  {id: 'dist-pop-down', lens: 'risk', state: 'observed', args: ['label', 'pct', 'label', 'int', 'int'],
    th: 'คนในทะเบียนของ{0}ลดลง {1} ({2}: {3} → {4} คน)', en: 'Registered population of {0}: down {1} ({2}: {3} → {4})',
    basis: districtBasis, when: trendRule(-1),
    next: {th: 'ดูกราฟใน «พื้นที่นี้เปลี่ยนไปอย่างไร» และกลุ่มอายุที่ลด', en: 'See the chart in “How this area has changed”, and which ages fell'}},
  {id: 'dist-work-down', lens: 'risk', state: 'observed', args: ['label', 'pct', 'label', 'int', 'int'],
    th: 'คนวัย 15–59 ปีในทะเบียนของ{0}ลดลง {1} ({2}: {3} → {4} คน)', en: 'Registered people aged 15–59 in {0}: down {1} ({2}: {3} → {4})',
    basis: districtBasis, when: trendRule(-1),
    next: {th: 'คนวัยทำงานในทะเบียนลดไม่ได้แปลว่าคนทำงานในพื้นที่ลด ตรวจกับจำนวนผู้มีงานทำและที่ทำงานรอบย่าน', en: 'Fewer registered working-age people does not mean fewer workers here: check against employment and the workplaces around'}},
  AHEAD.rules['ahead-down'],
  AHEAD.rules['ahead-work-down'],
  N.rules['biz-down'],
  N.rules['biz-closed'],
  INCOME.rules['inc-down'],
  {id: 'prov-down', lens: 'risk', state: 'derived', args: ['label', 'label'],
    th: 'ทิศทางของ{0}เทียบปีก่อนอยู่ใน 10% ท้ายของจังหวัด: {1}', en: 'The direction of {0} against the year before is in the last tenth of the provinces: {1}',
    basis: provinceBasis,
    when: {th: 'ตัวเลขกลุ่ม «ทิศทางเทียบปีก่อน» ที่เป็นร้อยละ มีค่าลบ และอันดับอยู่ใน 10% ท้ายของจังหวัดที่มีค่า', en: 'percentage figures of “The direction against the year before” that are negative and rank in the last tenth of the provinces with a value'},
    next: {th: 'เป็นการเปลี่ยนแปลงหนึ่งปีของทั้งจังหวัด ดูหลายปีใน Administrative Area ก่อนสรุป', en: 'A one-year change of the whole province: read several years in Administrative Area before concluding'}},
];
const RULE = Object.fromEntries(RULES.map(r => [r.id, r]));

/* ---------- province and district (one per area) ---------- */
const figText = (m, v, lang) => {
  const k = {int: 0, d1: 1, d2: 2, pct: 1, spct: 1, spct2: 2, sd1: 1}[m.fmt] ?? 0;
  const body = Math.abs(v).toLocaleString(lang === 'en' ? 'en-US' : 'th-TH', {minimumFractionDigits: k, maximumFractionDigits: k});
  return `${v < 0 ? '−' : ['spct', 'spct2', 'sd1'].includes(m.fmt) ? '+' : ''}${body}${(lang === 'en' ? m.unitEn : m.unit) === '%' ? '%' : ''}`;
};
const provinceCards = new Map();
const provinceLabel = code => { const names = provinces[code]; return label(`p:${code}`, code === 'BKK' ? names.name : `จังหวัด${names.name}`, code === 'BKK' ? names.nameEn : `${names.nameEn} Province`); };
function provinceOf(code) {
  if (provinceCards.has(code)) return provinceCards.get(code);
  const out = [], row = figures.provinces[code], names = provinces[code];
  if (row && names) {
    const name = provinceLabel(code);
    const leads = provinceLeads(figures, code, {max: 4});
    if (leads.length) out.push(['prov-lead', name, label(`pl:${code}`, leads.map(({m, v}) => `${m.short?.th || m.th} อันดับ ${v[2]}`).join(' · '), leads.map(({m, v}) => `${m.short?.en || m.en} rank ${v[2]}`).join(' · '))]);
    const trend = figures.measures.filter(m => m.group === 'trend' && m.unit === '%').map(m => ({m, v: row[m.id]})).filter(x => Array.isArray(x.v));
    const up = trend.filter(({v}) => v[0] > 0 && v[2] / v[3] <= TENTH).sort((a, b) => a.v[2] / a.v[3] - b.v[2] / b.v[3]);
    const down = trend.filter(({v}) => v[0] < 0 && (v[3] - v[2] + 1) / v[3] <= TENTH).sort((a, b) => b.v[2] / b.v[3] - a.v[2] / a.v[3]);
    const list = (xs, lang) => xs.map(({m, v}) => `${lang === 'en' ? m.en : m.th} ${figText(m, v[0], lang)} (${lang === 'en' ? m.periodEn : m.period} · ${lang === 'en' ? `rank ${v[2]} of ${v[3]}` : `อันดับ ${v[2]} จาก ${v[3]}`})`).join(' · ');
    if (up.length) out.push(['prov-up', name, label(`pu:${code}`, list(up, 'th'), list(up, 'en'))]);
    if (down.length) out.push(['prov-down', name, label(`pd:${code}`, list(down, 'th'), list(down, 'en'))]);
    out.push(...INCOME.cardsOf(code, name), ...TIGHT.cardsOf(code, name), ...SWING.cardsOf(code, name));
  }
  provinceCards.set(code, out);
  return out;
}
const districtCards = new Map();
const districtLabel = at => { const [code, , dcode] = at.split('/'), names = hd.districts[dcode]; return label(`d:${at}`, `${code === 'BKK' ? 'เขต' : 'อำเภอ'}${names[0]}`, names[1] ? `${names[1]} District` : null); };
function districtOf(at) {
  if (!at) return [];
  if (districtCards.has(at)) return districtCards.get(at);
  const out = [], [code, , dcode] = at.split('/'), names = hd.districts[dcode], pack = packOf(code);
  if (names && pack) {
    const name = districtLabel(at);
    for (const [measure, upRule, downRule] of [['population', 'dist-pop-up', 'dist-pop-down'], ['population-age-15-59', null, 'dist-work-down']]) {
      const doc = trendFromPack(pack, measure);
      if (!doc?.areas?.[at]) continue;
      const d = direction(doc, at);
      if (!Number.isFinite(d.pct) || (d.state !== 'up' && d.state !== 'down')) continue;
      const rule = d.state === 'up' ? upRule : downRule;
      if (rule) out.push([rule, name, round1(Math.abs(d.pct)), months12(d), Math.round(d.base.value), Math.round(d.latest.value)]);
    }
  }
  districtCards.set(at, out);
  return out;
}

/* ---------- one neighbourhood ---------- */
const places = {}, count = {};
for (const row of hoods.rows) {
  const id = row.id, file = `data/hood/${id}.json`;
  if (!fs.existsSync(file)) continue;
  const hood = readJSON(file);
  const s = hood.people?.s?.[REACH], p = hood.people?.p?.[REACH] || {};
  const cards = [];
  const lv = k => (p[k] != null && s?.[k === 'ctr' ? 'n' : k] != null ? p[k] : null);
  const centres = s?.n?.shoppingcenter ?? null;

  if (lv('res') >= HIGH && s.res >= 10) cards.push(['res-high', about(s.res), round1(p.res)]);
  if (lv('gst') >= HIGH && s.gst >= 10) cards.push(['gst-high', about(s.gst), round1(p.gst)]);
  if (p.com != null && p.com >= HIGH && s?.com >= 10 && !s.comLow) cards.push(['com-high', about(s.com), round1(p.com)]);
  for (const h of (shown.get(id) || []).filter(x => x.p >= TOP && ds[x.d]).slice(0, MAX_TOP)) {
    const d = ds[h.d], n = row.c?.[d.id] || 0;
    const name = label(`ds:${d.id}`, d.nameTh, d.name), unit = label(`du:${d.id}`, d.unitTh, d.unitEn);
    const day = d.dates?.checkedOn || d.dates?.builtOn || d.dates?.readOn || '';
    const basis = label(`db:${d.id}`, `CityMETER ${d.name}${day ? ` ${thDay(day)}` : ''}`, `CityMETER ${d.name}${day ? `, ${enDay(day)}` : ''}`);
    if (h.k === 'count') cards.push(['top-count', name, n, unit, h.v, basis, h.of]);
    else if (h.k === 'density') cards.push(['top-density', name, n, unit, h.v, basis, h.of]);
    else if (h.k === 'share') cards.push(['top-share', name, n, unit, round1(h.v * 100), basis, d.located]);
    else if (h.k === 'rare') cards.push(['top-rare', name, n, unit, h.v, basis, h.of]);
  }
  const history = [];
  const entry = hood.places;
  if (entry) {
    for (const view of HISTORY) {
      if (view.startsWith('students') && entry.bkk && entry.bkk !== 'none') continue;
      const doc = placeDoc(entry, hmeta, view, id);
      if (!doc) continue;
      let d = direction(doc, id, {chip: '5y'});
      if (d.state === 'insufficient' && d.reason === 'window') d = direction(doc, id, {chip: 'all'});
      if (!Number.isFinite(d.pct) || (d.state !== 'up' && d.state !== 'down')) continue;
      if (Math.round(d.base.value) === Math.round(d.latest.value)) continue;   // too small to say in whole numbers
      const sr = hmeta.series[view];
      if (d.grain === 'year') {
        const n = y => entry[view].n?.[Number(y) - Number(sr.start)];
        if (!(n(d.base.start) > 0) || n(d.base.start) !== n(d.latest.end)) continue;
      }
      history.push([d.state === 'up' ? 'hist-up' : 'hist-down', label(`hs:${view}`, sr.th, sr.en), round1(Math.abs(d.pct)),
        d.grain === 'month' ? (d.stock ? months12(d) : sum12(d)) : span(d.base.start, d.latest.end, YEAR_WORD[view]), Math.round(d.base.value), Math.round(d.latest.value), label(`hu:${view}`, sr.unit, sr.unitEn)]);
    }
  }
  const inside = [];
  if (hood.residents?.series?.population) {
    const d = direction(residentsDoc(hood.residents, rmeta, 'population'), id);
    if (Number.isFinite(d.pct) && (d.state === 'up' || d.state === 'down') && d.base.value >= INSIDE_MIN) inside.push([d.state === 'up' ? 'inres-up' : 'inres-down', round1(Math.abs(d.pct)), months12(d), Math.round(d.base.value), Math.round(d.latest.value)]);
  }
  const district = districtOf(hd.map[id]);
  const province = provinceOf(row.province);
  const pr = profile.rows[id]?.pr, step = priceStep(pr?.lv);
  const readings = step === PRICE_TOP || step === PRICE_BOTTOM ? Object.entries(pr.c || {}).filter(([k]) => READ[k]).sort((a, b) => (step === PRICE_TOP ? b[1][2] - a[1][2] : a[1][2] - b[1][2])).slice(0, 3).map(([k, x]) => READ[k](x[0])) : [];
  const priceCard = rule => [rule, Math.round(pr.lv), label(`pr:${id}`, readings.map(r => r[0]).join(' · '), readings.map(r => r[1]).join(' · '))];
  if (readings.length && step === PRICE_TOP) cards.push(priceCard('price-high'));
  const at = hd.map[id]?.split('/').pop(), names = hd.districts[at];
  const firms = names ? N.cardsOf(at, districtLabel(hd.map[id])) : [], here = N.cardsAt(id), pick = (...ids) => here.filter(c => ids.includes(c[0]));
  const ahead = names ? AHEAD.cardsOf(hd.map[id], districtLabel(hd.map[id])) : [];
  const peers = names ? PEERS.cardsOf(hd.map[id], districtLabel(hd.map[id])) : [];
  const inRail = row.c?.transit || 0, allRail = inRail + (around.rows[id]?.a?.transit?.[1] || 0);
  if (allRail > 0 && !cards.some(c => c[0].startsWith('top-') && c[1] === 'ds:transit')) cards.push(['rail-near', allRail, inRail]);   // rail is said once
  const access = ACCESS.cardsAt(id, thisHood);
  cards.push(...pick('rail-soon'), ...access.filter(c => c[0] === 'drive-high'), ...pick('road-high'), ...pick('junction-high'), ...pick('road-up'), ...history.filter(c => c[0] === 'hist-up'), ...inside.filter(c => c[0] === 'inres-up'), ...pick('road-soon'),
    ...district.filter(c => c[0] === 'dist-pop-up'), ...ahead.filter(c => c[0].endsWith('-up')), ...peers.filter(c => c[0] === 'peers-few'), ...firms.filter(c => c[0] === 'biz-dense' || c[0] === 'biz-up'), ...province.filter(c => c[0] === 'prov-lead'), ...province.filter(c => c[0] === 'inc-up'), ...province.filter(c => c[0] === 'prov-up'));
  if (lv('ctr') >= HIGH && centres > 0) cards.push(['ctr-high', centres, round1(p.ctr)]);
  if (p.res != null && p.res < LOW && s?.res != null) cards.push(['res-low', s.res >= 10 ? about(s.res) : Math.round(s.res), round1(p.res)]);
  cards.push(...access.filter(c => c[0] !== 'drive-high'));
  if (readings.length && step === PRICE_BOTTOM && Math.round(pr.lv) < 20) cards.push(priceCard('price-low'));   // the number on the card stays under its own bound
  cards.push(...peers.filter(c => c[0] === 'peers-many'), ...firms.filter(c => c[0] === 'biz-thin'), ...province.filter(c => c[0] === 'tight'));
  const unit = admin.units[admin.hoods[id]];
  const wet = FLOOD.cardsOfPlace([[unit?.[0], () => unitLabel(unit)], [names ? hd.map[id] : '', () => districtLabel(hd.map[id])], [provinces[row.province] ? row.province : '', () => provinceLabel(row.province)]]);
  cards.push(...pick('zone'), ...leansOn(hood), ...wentNear(id), ...(lv('gst') >= HIGH ? province.filter(c => c[0] === 'visit-swing') : []), ...wet, ...history.filter(c => c[0] === 'hist-down'), ...pick('road-down'), ...inside.filter(c => c[0] === 'inres-down'), ...district.filter(c => c[0] !== 'dist-pop-up'), ...ahead.filter(c => c[0].endsWith('-down')), ...firms.filter(c => c[0] === 'biz-down' || c[0] === 'biz-closed'), ...province.filter(c => c[0] === 'inc-down'), ...province.filter(c => c[0] === 'prov-down'));
  places[id] = cards;
  for (const c of cards) count[c[0]] = (count[c[0]] || 0) + 1;
}

/* ---------- write ---------- */
const packFiles = fs.readdirSync(path.join(ADMIN, 'data/trend/population-pack')).filter(f => f.endsWith('.json')).sort();
const doc = {
  schema: 'citymeter-lens-cards/1',
  builtOn,
  target: 'neighbourhood',
  reader: {
    th: 'อ่านจากมุมของกิจการค้าปลีกและบริการที่ตั้งอยู่หรือจะตั้งในย่านนี้ ซึ่งพึ่งคนที่อยู่ ทำงาน เรียน และมาเยือนในย่านและรอบย่าน · ธุรกิจต่างประเภทอาจอ่านหลักฐานเดียวกันต่างกัน',
    en: 'Read for retail and service businesses in or coming to this neighbourhood, who depend on the people who live, work, study and visit in and around it; another kind of business may read the same evidence differently'},
  rule: {
    th: 'แต่ละข้อคือข้อเท็จจริงหนึ่งข้อจากชุดข้อมูลหนึ่งของ CityMETER (ของหน้านี้หรือเดโมอื่น) จัดเข้ามุมมองด้วยเกณฑ์คงที่ที่เขียนไว้ใต้ข้อ · ไม่มีคะแนน ไม่มีน้ำหนัก ไม่ใช่ความน่าจะเป็น และไม่นำข้อมาบวกกัน · การจัดเข้ามุมมองเป็นข้อสรุปของ CityMETER (Inference) ไม่ใช่คำตัดสินของแหล่งข้อมูล · ข้อมูลที่ไม่มีไม่ถูกนับเป็นอุปสรรคหรือความเสี่ยง · ไม่พบข้อในมุมมองใดไม่ได้แปลว่าไม่มี',
    en: 'Each card is one fact of one CityMETER dataset (this page’s or another demo’s), filed under a lens by the fixed rule written under it. No score, no weight, no probability, and cards are never added up. Filing a fact under a lens is CityMETER’s inference, not the source’s verdict. Missing data is never counted as an obstacle or a risk; a lens without cards does not mean there are none'},
  line: {
    th: `CityMETER Commercial District · «ใครอยู่ตรงนี้» จุดเด่นของย่าน สถานที่ในย่าน ถนนและการเข้าถึงทางถนน รถไฟฟ้า เขตเวนคืน ธุรกิจ ทะเบียนราษฎรและประมาณการของอำเภอ น้ำท่วมจากดาวเทียม รายได้และรายจ่ายครัวเรือน และตัวเลขจังหวัด · ไฟล์ ${thDay(builtOn)} · แหล่ง วันที่ และขอบเขตของแต่ละข้ออยู่ในข้อนั้น`,
    en: `CityMETER Commercial District · “Who is here”, what the neighbourhood stands out for, its places, roads and access by road, rail, expropriation, the district’s firms, civil registration and projection, flooding seen by satellite, household income and spending, and the province figures · file of ${enDay(builtOn)} · each card carries its own source, date and boundary`},
  lenses: LENSES, states: STATES, rules: RULES,
  labels: Object.fromEntries(Object.keys(labels).sort().map(k => [k, labels[k]])),
  places: Object.fromEntries(Object.keys(places).sort().map(k => [k, places[k]])),
  counts: {neighbourhoods: Object.keys(places).length, withCards: Object.values(places).filter(c => c.length).length, cards: Object.values(places).reduce((s, c) => s + c.length, 0), byRule: Object.fromEntries(RULES.map(r => [r.id, count[r.id] || 0]))},
  source: {
    leftOut,                         // sources two rounds late before the next round, and the figures no card ranks by
    neighbourhoods: hoods.meta.builtOn, people: pmeta.release, reference: pmeta.levels.reference.id, residentsTrend: rmeta.builtOn, placeHistory: hmeta.builtOn,
    provinceFigures: {builtOn: figures.builtOn, sha256: sha(figuresFile)},
    projection: AHEAD.source, market: PEERS.source, householdIncome: INCOME.source, householdSpending: TIGHT.source, floodHistory: FLOOD.source, adminUnits: sha('data/admin-units.json'),
    visitsByYear: SWING.source, coming: WENT.source, centres: sha(centresFile),
    profile: profile.meta.builtOn, around: around.meta.builtOn, nearby: {builtOn: nearby.builtOn, sha256: sha('data/nearby-proxies.json')},
    populationPacks: {files: packFiles.length, sha256: crypto.createHash('sha256').update(packFiles.map(f => `${f}:${sha(path.join(ADMIN, 'data/trend/population-pack', f))}`).join('\n')).digest('hex')},
  },
};
for (const cards of Object.values(doc.places)) for (const c of cards) if (!RULE[c[0]] || c.length - 1 !== RULE[c[0]].args.length) throw new Error(`card ${c[0]}: ${c.length - 1} values`);
const text = `${JSON.stringify(doc)}\n`;
if (flag('--check')) {
  if (text !== prior) { console.error('data/lens-cards.json: differs from a fresh build'); process.exit(1); }
  console.log('data/lens-cards.json: same');
} else {
  fs.writeFileSync(OUT, text);
  console.log(`data/lens-cards.json: ${doc.counts.neighbourhoods} neighbourhoods, ${doc.counts.withCards} with cards, ${doc.counts.cards} cards, ${text.length} bytes`);
  console.log(JSON.stringify(doc.counts.byRule));
}
