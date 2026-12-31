/**
 * CityMETER · Commercial District — what gathers in a neighbourhood, what it stands with and where it is heading (0.22.0).
 *
 * data/gatherings.json (`citymeter-gatherings/1`, scripts/build-gatherings.py, DATA_METHOD.md §30) lays the neighbourhoods of 26 kinds of
 * business, drawn one kind at a time by CityMETER · Administrative Area, over the outlines of this page. It says, for a neighbourhood of
 * the registry, which kinds gather there and what more than half of their shops stand with; and it lists the places where three kinds or
 * more gather that the registry does not have. Those are proposals: a draft name, a draft outline, and a plain word when nearly all of the
 * shops stand in one centre or market, because the registry's rules take neither for a neighbourhood.
 *
 * Standing together is what the points show. It is no cause, and the page says so once. Pure, but for `installOutside` (the map).
 */
import {LANG} from './shell/i18n.js';
import {num, provinceName} from './model.js';
import {unitOf} from './shell/zones.js';
import {GEOJSON_MAXZOOM} from './map-layers.js';

const EN = LANG === 'en';
const L = (th, en) => (EN ? en : th);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const GATHER_SCHEMA = 'citymeter-gatherings/1';
/** A place outside the registry: `Z…` where kinds of business gather, `A…` an area of data/areas.json (js/areas.js). */
export const OUT_ID = /^[ZA][0-9a-z]{8}$/;

/** What more than half of a kind's shops stand with: the heading of a row, the pictogram, the sort of named place that belongs to it. */
export const CONTEXTS = Object.freeze({
  centre: ['อยู่ในศูนย์การค้า', 'Inside centres', 'venue', 'centre'], market: ['อยู่รอบตลาด', 'Round markets', 'trade', 'market'], station: ['อยู่ใกล้สถานี', 'Near stations', 'rail', 'station'],
  street: ['เรียงตามถนนและซอย', 'Along the streets', 'maps', ''], road: ['อยู่ริมถนนใหญ่', 'On main roads', 'car', ''], hotels: ['อยู่ในย่านที่พัก', 'Among hotels', 'hotel', ''],
  homes: ['อยู่ในย่านบ้าน', 'Among homes', 'home', ''], offices: ['อยู่ในย่านสำนักงาน', 'Among offices', 'office', ''], factories: ['อยู่แถบโรงงาน', 'Among factories', 'factory', ''],
  school: ['อยู่ใกล้โรงเรียน', 'Near schools', 'school', ''], university: ['อยู่ใกล้มหาวิทยาลัย', 'Near universities', 'university', 'university'], hospital: ['อยู่ใกล้โรงพยาบาล', 'Near hospitals', 'hospital', 'hospital'],
  sights: ['อยู่ใกล้ที่เที่ยว', 'Near sights', 'tour', ''],
});
const NEAR = Object.freeze({centre: ['ศูนย์การค้า', 'centre'], market: ['ตลาด', 'market'], station: ['สถานี', 'station'], university: ['มหาวิทยาลัย', 'university'], hospital: ['โรงพยาบาล', 'hospital'], estate: ['นิคมอุตสาหกรรม', 'industrial estate']});

/** Decode data/gatherings.json; throws on another schema. */
export function decodeGatherings(j) {
  if (j?.schema !== GATHER_SCHEMA || !Array.isArray(j.kinds) || !j.districts || !Array.isArray(j.outside) || !j.names) throw new Error('Invalid gatherings');
  const kinds = list => (list || []).map(([i, id, shops, how]) => ({kind: j.kinds[i], id, shops, how}));
  // One gathering with its own name: near a neighbourhood that holds none, or alone in a province.
  const single = list => (list || []).map(([i, id, shops, how, m, name, nameEn]) => ({kind: j.kinds[i], id, shops, how, m, name: (EN && nameEn) || name}));
  const byId = new Map(Object.entries(j.districts).map(([id, e]) => [id, {id, kinds: kinds(e.k), near: single(e.n), anchors: e.a || [], change: e.c || null, soon: e.s || [], opened: e.o || null}]));
  const outside = j.outside.map(g => ({id: g.id, name: (EN && g.nameEn) || g.name, province: g.province, district: g.district, lon: g.lon, lat: g.lat, km2: g.km2, one: g.one || '', by: g.by, near: g.near || [], line: g.ring,
    kinds: kinds(g.k), anchors: g.a || [], people: g.p || null, change: g.c || null, soon: g.s || [], opened: null}));
  const days = Object.values(j.asOf || {}).filter(v => /^\d{4}-\d\d(-\d\d)?$/.test(v)).sort();
  return {of: j.kinds.length, names: j.names, likes: j.likes || {}, said: j.said || {}, month: j.month || '', from: days[0] || '', to: days.at(-1) || '', least: j.rules?.least || 3, byId, outside, outById: new Map(outside.map(g => [g.id, g])), alone: new Map(Object.entries(j.alone || {}).map(([p, list]) => [p, single(list)]))};
}

/** The outline of a place outside the registry: closed, [lon, lat]. */
export function lineOf(g) {
  if (g.points) return g.points;
  const out = [], v = [0, 0], s = g.line; let i = 0;
  while (i < s.length) {
    for (let k = 0; k < 2; k++) { let r = 0, sh = 0, b; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32); v[k] += r & 1 ? ~(r >> 1) : r >> 1; }
    out.push([v[1] / 1e5, v[0] / 1e5]);
  }
  out.push(out[0]);
  return (g.points = out);
}
export function boxOf(g) { const p = lineOf(g), x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; }
/** Whether a closed line holds a point. */
export function insideLine(ring, lon, lat) {
  let on = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [x, y] = ring[i], [u, w] = ring[j]; if ((y > lat) !== (w > lat) && lon < (u - x) * (lat - y) / (w - y) + x) on = !on; }
  return on;
}
/** The place outside the registry that holds a point, or null. */
export const outsideAt = (data, lon, lat) => data?.outside.find(g => { const b = boxOf(g); return lon >= b[0] && lon <= b[2] && lat >= b[1] && lat <= b[3] && insideLine(lineOf(g), lon, lat); }) || null;

/* ---------- the order of the places ---------- */
const total = g => g.kinds.reduce((s, k) => s + k.shops, 0);
const byKinds = (a, b) => b.kinds.length - a.kinds.length || total(b) - total(a) || (a.name || '').localeCompare(b.name || '', 'th');
/** The places where business gathers, most kinds first: the registry's neighbourhoods and, as proposals, the places it does not have. */
export function placesOf(data, rows, code = '') {
  if (!data) return [];
  const mine = rows.filter(r => !code || r.province === code).map(r => { const e = data.byId.get(r.id); return e?.kinds.length ? {id: r.id, name: r.name, province: r.province, kinds: e.kinds, registry: true, one: ''} : null; }).filter(Boolean);
  const more = data.outside.filter(g => g.kinds.length && (!code || g.province === code)).map(g => ({id: g.id, name: g.name, province: g.province, kinds: g.kinds, registry: false, one: g.one}));
  return [...mine, ...more].sort(byKinds);
}
/** The first of every province, most kinds first. */
export function firstOfEach(data, rows) {
  const seen = new Set();
  return placesOf(data, rows).filter(p => !seen.has(p.province) && seen.add(p.province));
}
/** Where a neighbourhood stands among those of its province: {at, of}; neighbourhoods with as many kinds share a rank. */
export function rankOf(data, rows, r) {
  const n = data.byId.get(r.id)?.kinds.length || 0, all = rows.filter(x => x.province === r.province), counts = all.map(x => data.byId.get(x.id)?.kinds.length || 0);
  return {n, at: 1 + counts.filter(c => c > n).length, same: counts.filter(c => c === n).length, of: all.length};
}
/** The kinds of a place, put together by what most of their shops stand with: [{how, kinds, places}], the context with most shops first. */
export function byContext(g) {
  const rows = new Map();
  for (const k of g.kinds) { if (!rows.has(k.how)) rows.set(k.how, []); rows.get(k.how).push(k); }
  return [...rows].map(([how, kinds]) => ({how, kinds, places: g.anchors.filter(a => CONTEXTS[how]?.[3] && a[0] === CONTEXTS[how][3])})).sort((a, b) => b.kinds.reduce((s, k) => s + k.shops, 0) - a.kinds.reduce((s, k) => s + k.shops, 0));
}

/* ---------- words ---------- */
const BE = y => (EN ? y : y + 543);
const kindName = (data, k) => L(...(data.names[k] || [k, k]));
const pct = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toLocaleString('en-US', {maximumFractionDigits: 1})}%`;
/** What the people of the area did and are expected to do; '' when the register says nothing here. */
export function headingWords(g, province) {
  const out = [], [level, past, ahead] = g.change || [], bkk = province === 'BKK';
  if (past != null) {
    const area = level === 'D' ? L(bkk ? 'เขตนี้' : 'อำเภอนี้', 'this district') : L(bkk ? 'แขวงนี้' : 'ตำบลนี้', 'this subdistrict');
    out.push(L(`คนในทะเบียนของ${area} ${pct(past)} จาก ธ.ค. 2561 ถึงล่าสุด${ahead == null ? '' : ` และคาดว่า ${pct(ahead)} ถึง ธ.ค. 2573`}`, `Registered people of ${area}: ${pct(past)} since December 2018${ahead == null ? '' : `, and ${pct(ahead)} expected by December 2030`}`));
  }
  for (const [name, en, line, lineEn] of g.soon) out.push(L(`สถานี${name} (${line}) กำลังก่อสร้างใน 1 กม.`, `${en || name} station (${lineEn || line}) is being built within 1 km`));
  return out;
}
/** When its centres opened: only the ones that still stand, only the years that are known. */
export function openedWords(o) {
  if (!o) return '';
  const [first, last, known, of] = o, part = known < of ? L(` (รู้ปี ${num(known)} จาก ${num(of)} แห่ง)`, ` (year known for ${num(known)} of ${num(of)})`) : '';
  return first === last ? L(`ศูนย์การค้าที่ยังเปิดอยู่ในขอบนี้เปิดปี ${BE(first)}${part}`, `The centres still open inside this outline date from ${first}${part}`)
    : L(`ศูนย์การค้าที่ยังเปิดอยู่ในขอบนี้ แห่งแรกเปิดปี ${BE(first)} แห่งล่าสุดปี ${BE(last)}${part}`, `Of the centres still open inside this outline, the first opened in ${first} and the latest in ${last}${part}`);
}
/** The strongest national habit among the kinds of a place: “of gold shops, 52% stand inside centres; of other businesses in the same districts, 16%”. */
export function habitOf(data, g) {
  let best = null;
  for (const k of g.kinds) { const v = data.likes[k.kind]?.[k.how]; if (v && v[0] >= 25 && (!best || v[0] - v[1] > best.v[0] - best.v[1])) best = {...k, v}; }
  if (!best) return '';
  const at = CONTEXTS[best.how];
  return L(`ทั่วประเทศ ${best.v[0]}% ของ${kindName(data, best.kind)}${at[0]} ธุรกิจอื่นในอำเภอเดียวกัน ${best.v[1]}%`, `Across the country ${best.v[0]}% of ${kindName(data, best.kind).toLowerCase()} stand ${at[1].toLowerCase()}, against ${best.v[1]}% of other businesses in the same districts`);
}

/* ---------- the panel ---------- */
const pic = name => `<i class="pictogram pic-${esc(name)}" aria-hidden="true"></i>`;
const demo = (k, id) => `../${k}/?z=${id}${EN ? '&lang=en' : ''}`;
const chip = (data, k) => `<a class="ga-chip" href="${esc(demo(k.kind, k.id))}" title="${esc(L(`เปิดย่านของ${kindName(data, k.kind)}ที่นี่`, `Open this neighbourhood of ${kindName(data, k.kind).toLowerCase()}`))}">${esc(kindName(data, k.kind))} <b class="data-number">${num(k.shops)}</b><span class="sr-only"> ${esc(unitOf(k.kind, LANG))}</span></a>`;
const names = places => places.map(a => esc((EN && a[2]) || a[1])).join(' · ');
function rowsHTML(data, g) {
  return `<ul class="ga-rows">${byContext(g).map(({how, kinds, places}) => `<li>${pic(CONTEXTS[how]?.[2] || 'dataset')}<div><h4>${esc(L(...(CONTEXTS[how] || [how, how])))}${places.length ? `<small>${names(places)}</small>` : ''}</h4><p class="ga-chips">${kinds.map(k => chip(data, k)).join('')}</p></div></li>`).join('')}</ul>`;
}
/** Gatherings of one kind each, those at one place on one line, by name and how far the nearest of them is: a press opens it in the demo of that business. */
function singles(data, list) {
  const at = new Map();
  for (const k of list) { const id = `${k.how}|${k.name}`; if (!at.has(id)) at.set(id, []); at.get(id).push(k); }
  return `<ul class="ga-rows">${[...at.values()].map(([k, ...more]) => `<li>${pic(CONTEXTS[k.how]?.[2] || 'dataset')}<div><h4 translate="no">${esc(k.name)}${k.m == null ? '' : `<small>${esc(k.m ? L(`ห่าง ${num(k.m)} ม.`, `${num(k.m)} m away`) : L('ติดขอบนี้', 'at its edge'))}</small>`}</h4><p class="ga-chips">${[k, ...more].map(x => chip(data, x)).join('')}</p></div></li>`).join('')}</ul>`;
}
/** What the brands and the research say about sites, for the kinds with most shops here: each line names its page. */
function saidHTML(data, g) {
  const lines = g.kinds.slice(0, 4).map(k => ({k, s: (data.said[k.kind] || [])[0]})).filter(x => x.s);
  if (!lines.length) return '';
  return `<details class="ga-said"><summary>${esc(L('แบรนด์และงานวิจัยบอกเรื่องทำเลว่าอย่างไร', 'What brands and research say about sites'))}</summary><ul>${lines.map(({k, s}) => `<li><b>${esc(kindName(data, k.kind))}</b> ${esc(EN ? s[2] : s[1])} <a href="${esc(s[5])}" target="_blank" rel="noopener">${esc((EN && s[4]) || s[3])}</a></li>`).join('')}</ul></details>`;
}
const day = iso => { const [y, m, d] = iso.split('-').map(Number), th = 'ม.ค. ก.พ. มี.ค. เม.ย. พ.ค. มิ.ย. ก.ค. ส.ค. ก.ย. ต.ค. พ.ย. ธ.ค.'.split(' '), en = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '); return `${d ? `${d} ` : ''}${(EN ? en : th)[m - 1]} ${BE(y)}`; };
/** Dataset, source, date and boundary of what a block says. */
export const sourceOf = (data, boundary) => L(`ที่มา ย่านของธุรกิจ ${data.of} ชนิด จากจุดของเดโม CityMETER แต่ละชุด ข้อมูล ณ ${day(data.from)} ถึง ${day(data.to)} · คนในทะเบียน กรมการปกครอง ${day(data.month)} · ขอบเขต ${boundary}`,
  `Source: the neighbourhoods of ${data.of} kinds of business, drawn from the points of each CityMETER demo, data of ${day(data.from)} to ${day(data.to)} · registered people, Department of Provincial Administration, ${day(data.month)} · boundary: ${boundary}`);
const CAUSE = L('อยู่ด้วยกันเป็นสิ่งที่เห็นจากพิกัด ไม่ได้บอกว่าอะไรเป็นสาเหตุ ตัวเลขคือทั้งย่านของธุรกิจนั้น ซึ่งอาจเลยขอบนี้', 'Standing together is what the points show; it names no cause. A number is that business’s whole neighbourhood, which can reach beyond this outline.');
const block = (id, title, hint, body) => `<section class="panel-section ga" id="${id}"><div class="section-heading"><h3 id="${id}-title" tabindex="-1">${esc(title)}</h3>${hint ? `<span class="hint">${esc(hint)}</span>` : ''}</div>${body}</section>`;
/** The named places beside it that no row above has named: a station, a university, a hospital … */
export function besideWords(g) {
  const said = new Set(byContext(g).flatMap(c => c.places.map(a => a[1]))), rest = g.anchors.filter(a => !said.has(a[1]) && (!EN || a[2])).slice(0, 4);
  const word = ([kind, th, en]) => { const name = (EN && en) || th, sort = NEAR[kind]; return EN ? (sort && !new RegExp(sort[1], 'i').test(name) ? `${name} ${sort[1]}` : name) : kind === 'station' ? `สถานี${name}` : name; };
  return rest.length ? L(`ข้างกันมี${rest.map(word).map(w => (/^[ก-๙]/.test(w) ? w : ` ${w}`)).join(' ')}`, `Beside it: ${rest.map(word).join(', ')}`) : '';
}
const whyHTML = (data, g, province) => {
  const heads = headingWords(g, province), opened = openedWords(g.opened), why = [besideWords(g), habitOf(data, g)].filter(Boolean);
  const line = (t, body) => (body ? `<div><dt>${esc(t)}</dt><dd>${body}</dd></div>` : '');
  return `<dl class="ga-why">${line(L('เกิดขึ้นเมื่อไร', 'Since when'), opened ? `<p>${esc(opened)}</p>` : '')}${line(L('เพราะอะไร', 'Why here'), why.map(t => `<p>${esc(t)}</p>`).join(''))}${line(L('กำลังเปลี่ยนไปทางไหน', 'Where it is heading'), heads.map(t => `<p>${esc(t)}</p>`).join(''))}</dl>${saidHTML(data, g)}`;
};

/** The block of an open neighbourhood of the registry. */
export function gatherSection(data, model, r) {
  if (!data) return '';
  const g = data.byId.get(r.id), title = L('ธุรกิจอะไรเกาะกลุ่มที่นี่ เพราะอะไร', 'What gathers here, and why'), rank = rankOf(data, model.rows, r), where = provinceName(r.province);
  const boundary = L(`ขอบของ${r.name}ในทะเบียนย่าน`, `the registry outline of ${r.name}`);
  if (!g?.kinds.length) {
    return block('nb-gather', title, '', `<p class="section-lead">${esc(L(`ยังไม่มีธุรกิจชนิดใดใน ${data.of} ชนิดเกาะกลุ่มกันที่นี่ตามเกณฑ์ ย่านนี้อาจเด่นเรื่องอื่น ดูที่จุดเด่น`, `None of the ${data.of} kinds of business gathers here by the rule. The place may stand out for something else: see its highlights`))}</p>${g?.near?.length ? `<h4 class="ga-near">${esc(L('ใกล้ที่สุดใน 1 กม.', 'The nearest within 1 km'))}</h4>${singles(data, g.near)}` : ''}${g?.opened ? `<p class="section-lead">${esc(openedWords(g.opened))}</p>` : ''}<p class="provenance">${esc(sourceOf(data, boundary))}</p>`);
  }
  const place = rank.of < 3 ? '' : rank.at === 1 ? (rank.same === 1 ? L(`มากที่สุดในย่านของ${where}`, `, the most of any neighbourhood in ${where}`) : L(`มากที่สุดใน${where}ร่วมกับอีก ${num(rank.same - 1)} ย่าน`, `, the most in ${where} with ${num(rank.same - 1)} other${rank.same === 2 ? '' : 's'}`)) : L(`อันดับ ${num(rank.at)} จาก ${num(rank.of)} ย่านของ${where}`, `, rank ${num(rank.at)} of ${num(rank.of)} in ${where}`);
  return block('nb-gather', title, L(`${num(g.kinds.length)} จาก ${data.of} ชนิด`, `${num(g.kinds.length)} of ${data.of} kinds`), `<p class="section-lead">${esc(L(`${num(g.kinds.length)} ชนิดเกาะกลุ่มกันที่นี่ ${place}`, `${num(g.kinds.length)} kind${g.kinds.length === 1 ? ' gathers' : 's gather'} here${place}`))}</p>${rowsHTML(data, g)}${whyHTML(data, g, r.province)}<p class="hint">${esc(CAUSE)}</p><p class="provenance">${esc(sourceOf(data, boundary))}</p>`);
}

const tagOf = p => (p.registry ? '' : ` <small class="kind-word is-out">${esc(p.one === 'market' ? L('ตลาดเดียว', 'one market') : p.one ? L('ศูนย์เดียว', 'one centre') : L('ยังไม่อยู่ในทะเบียน', 'not in the registry'))}</small>`);
/** The places where business gathers in a province, or the first of each province of the country. */
export function keySection(data, model, code = '', {limit = 8} = {}) {
  if (!data) return '';
  const list = code ? placesOf(data, model.rows, code) : firstOfEach(data, model.rows), where = code ? provinceName(code) : '';
  if (!list.length) {
    const alone = data.alone?.get(code) || [];
    return block('nb-key', L('ย่านที่ธุรกิจเกาะกลุ่มมากที่สุด', 'Where most kinds of business gather'), '', alone.length ? `<p class="section-lead">${esc(L(`ใน${where}ยังไม่มีที่ที่ธุรกิจหลายชนิดเกาะกลุ่มกันตามเกณฑ์ ที่เห็นคือเกาะกลุ่มทีละชนิด`, `In ${where} no place has several kinds gathering by the rule; what the data shows gathers one kind at a time`))}</p>${singles(data, alone)}<p class="provenance">${esc(sourceOf(data, L(`จังหวัด${where}`, where)))}</p>`
      : `<p class="section-lead">${esc(L(`ใน${where}ยังไม่มีย่านที่ธุรกิจเกาะกลุ่มกันตามเกณฑ์จากข้อมูลที่มี`, `In ${where} no kind gathers by the rule in the data at hand`))}</p>`);
  }
  const row = (p, i) => `<li><button type="button" class="nb-item rank-item" data-action="${p.registry ? 'select-nb' : 'open-outside'}" data-id="${esc(p.id)}"><span class="nb-name"><span class="mx-rank data-number" aria-hidden="true">${num(i + 1)}</span> ${esc(p.name)}${code ? '' : ` <small>${esc(provinceName(p.province))}</small>`}${tagOf(p)}</span><span class="nb-meta">${esc(L(`${num(p.kinds.length)} ชนิด`, `${num(p.kinds.length)} kind${p.kinds.length === 1 ? '' : 's'}`))}</span><span class="ga-top">${p.kinds.slice(0, 4).map(k => esc(kindName(data, k.kind))).join(' · ')}${p.kinds.length > 4 ? ` +${num(p.kinds.length - 4)}` : ''}</span></button></li>`;
  const shown = list.slice(0, limit), rest = list.slice(limit);
  return block('nb-key', code ? L('ย่านที่ธุรกิจเกาะกลุ่มมากที่สุด', 'Where most kinds of business gather') : L('ย่านที่ธุรกิจเกาะกลุ่มมากที่สุดของแต่ละจังหวัด', 'Where most kinds gather, province by province'), L(`นับจาก ${data.of} ชนิด`, `of ${data.of} kinds`),
    `<ol class="nb-list rank-words">${shown.map(row).join('')}</ol>${rest.length ? `<details class="ga-more"><summary>${esc(code ? L(`อีก ${num(rest.length)} แห่ง`, `${num(rest.length)} more`) : L(`อีก ${num(rest.length)} จังหวัด`, `${num(rest.length)} more provinces`))}</summary><ol class="nb-list rank-words">${rest.map((p, i) => row(p, i + limit)).join('')}</ol></details>` : ''}<p class="provenance">${esc(sourceOf(data, L('ขอบในทะเบียนย่าน และขอบร่างของที่ที่ยังไม่อยู่ในทะเบียน', 'the registry’s outlines, and draft outlines of the places it does not have')))}</p>`);
}

/** The panel of a place the registry does not have. */
export function renderOutside(data, model, g) {
  const where = provinceName(g.province), near = g.near.map(([id, m]) => ({r: model.byId.get(id), m})).filter(x => x.r), open = x => `<button type="button" class="link-button" data-action="select-nb" data-id="${esc(x.r.id)}">${esc(x.r.name)}</button>`;
  const why = g.one ? L(`ร้านเกือบทั้งหมดอยู่ใน${g.one === 'market' ? 'ตลาด' : 'ศูนย์'}แห่งเดียว หลักของทะเบียนไม่นับ${g.one === 'market' ? 'ตลาด' : 'ศูนย์'}เดียวเป็นย่าน`, `Nearly all of its shops stand in one ${g.one}. The registry's rules do not take a single ${g.one} for a neighbourhood`)
    : L('ชื่อและขอบเป็นร่างที่วาดจากข้อมูล ยังไม่มีคนในพื้นที่ตรวจ', 'Its name and its outline are drafts drawn from the data; nobody from the area has checked them');
  const beside = near.length ? `<p class="section-lead">${esc(near[0].m ? L(`ย่านในทะเบียนที่ใกล้ที่สุดห่าง ${num(near[0].m)} ม.`, `The nearest neighbourhood of the registry is ${num(near[0].m)} m away`) : L('ขอบนี้ทับบางส่วนกับย่านในทะเบียน', 'It lies partly over neighbourhoods of the registry'))}: ${near.map(open).join(' · ')}</p>` : `<p class="section-lead">${esc(L('ไม่มีย่านในทะเบียนใน 1 กม.', 'The registry has no neighbourhood within 1 km'))}</p>`;
  return `<section class="aha is-auto detail-head" aria-label="${L('ข้อค้นพบ', 'Finding')}"><p class="eyebrow">${esc(g.one ? L(`${g.one === 'market' ? 'ตลาด' : 'ศูนย์'}ที่ธุรกิจเกาะกลุ่ม · ${where}`, `A ${g.one} where business gathers · ${where}`) : L(`ยังไม่อยู่ในทะเบียนย่าน · ${where}`, `Not in the registry · ${where}`))}</p><h2 class="nb-title" tabindex="-1">${esc(g.name)}</h2>
    <p class="aha-lead">${esc(L(`ธุรกิจ ${num(g.kinds.length)} จาก ${data.of} ชนิดเกาะกลุ่มกันที่นี่${g.people ? ` คนอาศัยราว ${num(g.people)} คนใน 1 กม.` : ''}`, `${num(g.kinds.length)} of ${data.of} kinds of business gather here${g.people ? `; about ${num(g.people)} people live within 1 km` : ''}`))}</p>
    <div class="aha-actions"><button type="button" class="btn" data-action="close-outside">${esc(L(`กลับไปดูทั้ง${where}`, `Back to ${where}`))}</button></div></section>
    ${block('nb-gather', L('ธุรกิจอะไรเกาะกลุ่มที่นี่ เพราะอะไร', 'What gathers here, and why'), L(`${num(g.kinds.length)} จาก ${data.of} ชนิด`, `${num(g.kinds.length)} of ${data.of} kinds`), `${rowsHTML(data, g)}${whyHTML(data, g, g.province)}<p class="hint">${esc(CAUSE)}</p>`)}
    ${block('nb-draft', L('ทำไมยังไม่อยู่ในทะเบียน', 'Why it is not in the registry'), '', `<p class="section-lead">${esc(why)}</p>${beside}<p class="provenance">${esc(sourceOf(data, L(`ขอบร่างของ${g.name}`, `the draft outline of ${g.name}`)))}</p>`)}`;
}

/* ---------- the map ---------- */
const SRC = 'nb-outside', IDS = Object.freeze({fill: 'nb-outside-fill', thin: 'nb-outside-thin', line: 'nb-outside-line', open: 'nb-outside-open'});
/** Short and long dashes in turn: apart from drafts of the registry (dots), rail being built, compared outlines and the walkable edge. */
export const OUT_DASH = Object.freeze([4, 1.6, 1, 1.6]);
/** The dashed outlines of the places the registry does not have, from the zoom outlines are drawn at. */
export function installOutside(map, data, {before, minzoom = 9, ink = '#4E5B52', selected = '#176B82'} = {}) {
  map.addSource(SRC, {type: 'geojson', maxzoom: GEOJSON_MAXZOOM, promoteId: 'id', data: {type: 'FeatureCollection', features: data.outside.map(g => ({type: 'Feature', properties: {id: g.id, area: !g.kinds.length}, geometry: {type: 'Polygon', coordinates: [lineOf(g)]}}))}});
  const under = before && map.getLayer(before) ? before : undefined;
  // An area where no kind of business gathers by itself (js/areas.js): a thinner line, from where a street can be told from the next.
  map.addLayer({id: IDS.thin, type: 'line', source: SRC, minzoom: minzoom + 2, filter: ['get', 'area'], layout: {'line-join': 'round'}, paint: {'line-color': ink, 'line-opacity': 0.8, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.8, 16, 1.4], 'line-dasharray': [2, 2]}}, under);
  map.addLayer({id: IDS.line, type: 'line', source: SRC, minzoom, filter: ['!', ['get', 'area']], layout: {'line-join': 'round'}, paint: {'line-color': ink, 'line-width': ['interpolate', ['linear'], ['zoom'], 9, 1, 13, 1.6, 16, 2.2], 'line-dasharray': [...OUT_DASH]}}, under);
  map.addLayer({id: IDS.open, type: 'line', source: SRC, filter: ['==', ['get', 'id'], ''], layout: {'line-join': 'round'}, paint: {'line-color': selected, 'line-width': ['interpolate', ['linear'], ['zoom'], 9, 2, 14, 3.4]}}, under);
  return {
    select(id) { if (map.getLayer(IDS.open)) map.setFilter(IDS.open, ['==', ['get', 'id'], id || '']); },
    dispose() { for (const id of Object.values(IDS)) if (map.getLayer(id)) map.removeLayer(id); if (map.getSource(SRC)) map.removeSource(SRC); },
  };
}
