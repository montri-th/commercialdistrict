/**
 * CityMETER · Commercial District — the parts of a wide neighbourhood, and the places outside every outline (0.24.0, DATA_METHOD.md §33).
 *
 * data/areas.json (`citymeter-areas/1`, scripts/build-areas.py) divides the country's places of business once more, by one rule for the whole
 * country: at least eight places of three kinds within 800 m. Read over the outlines of this page it says two things. A wide outline holds
 * several such areas: its parts, numbered on the map and in the panel, so that a reader finds the end of the beach or the street he means. And
 * some areas stand outside every outline: they join the places the registry does not have (js/gatherings.js), each with a draft name, a draft
 * outline and what stands there. What is counted is what CityMETER has a point for, and of restaurants only the ones of a chain.
 *
 * Pure, but for `installParts` (the map).
 */
import {LANG} from './shell/i18n.js';
import {num, provinceName} from './model.js';
import {GEOJSON_MAXZOOM} from './map-layers.js';
import {lineOf, boxOf, insideLine} from './gatherings.js';

const EN = LANG === 'en';
const L = (th, en) => (EN ? en : th);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const AREA_SCHEMA = 'citymeter-areas/1';
export const AREA_ID = /^A[0-9a-z]{8}$/;

/** What sort of place an area is, from what most of its places stand by. */
export const SORTS = Object.freeze({centre: ['รอบศูนย์การค้า', 'Round a shopping centre'], stay: ['ย่านที่พักและที่เที่ยว', 'Hotels and sights'], office: ['ย่านสำนักงาน', 'Offices'], market: ['รอบตลาด', 'Round a market'],
  university: ['รอบมหาวิทยาลัย', 'Round a university'], road: ['ริมถนนใหญ่', 'Along a main road'], homes: ['ในชุมชน', 'Among homes']});

/** Decode data/areas.json; throws on another schema. */
export function decodeAreas(j) {
  if (j?.schema !== AREA_SCHEMA || !Array.isArray(j.kinds) || !j.names || !j.parts || !Array.isArray(j.outside)) throw new Error('Invalid areas');
  const area = ([id, name, nameEn, how, lon, lat, n, kinds, sort, line, source]) => ({id, name: (EN && nameEn) || name, how, lon, lat, n, kinds: kinds.map(([i, k]) => ({kind: j.kinds[i], n: k})), sort, line, source: source || ''});
  const parts = new Map(Object.entries(j.parts).map(([code, list]) => [code, list.map((v, i) => ({...area(v), no: i + 1, of: code}))]));
  const outside = j.outside.map(v => ({...area(v), province: v[11], district: v[12], subdistrict: v[13], near: [[v[14], v[15]]], sorts: v[16], met: v[17] || '', goesOn: v[18] === 1}));
  return {asOf: j.asOf, kinds: j.kinds.length, names: j.names, rules: j.rules, counts: j.counts, parts, outside, partOf: new Map([...parts.values()].flat().map(p => [p.id, p.of]))};
}

/**
 * The places the registry does not have, as one list: those where kinds of business gather (data/gatherings.json), each with the area that stands
 * there, and the areas none of them covers. An area that is one with a gathering is told once.
 */
export function joinOutside(gather, areas) {
  if (!gather || !areas || gather.joined) return gather;
  for (const a of areas.outside) {
    const met = a.met && gather.outById.get(a.met);
    if (met) { if (!met.area || met.area.n < a.n) met.area = a; continue; }
    const g = {id: a.id, name: a.name, province: a.province, district: a.district, lon: a.lon, lat: a.lat, one: '', by: a.how, near: a.near, line: a.line, kinds: [], anchors: [], people: null, change: null, soon: [], opened: null, area: a};
    gather.outside.push(g); gather.outById.set(g.id, g);
  }
  gather.joined = true;
  return gather;
}

/* ---------- words ---------- */
const kindName = (areas, k) => (k === 'restaurant' ? L('ร้านอาหารเครือ', 'Chain restaurants') : L(...(areas.names[k] || [k, k])));
/** “ที่พัก 84 · ร้านอาหารเครือ 32 · เสื้อผ้า 18” */
export const kindWords = (areas, a, most = 3) => a.kinds.slice(0, most).map(k => `${kindName(areas, k.kind)} ${num(k.n)}`).join(' · ');
const places = n => L(`${num(n)} แห่ง`, `${num(n)} place${n === 1 ? '' : 's'}`);
const day = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${(EN ? 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec' : 'ม.ค. ก.พ. มี.ค. เม.ย. พ.ค. มิ.ย. ก.ค. ส.ค. ก.ย. ต.ค. พ.ย. ธ.ค.').split(' ')[m - 1]} ${EN ? y : y + 543}`; };
/** Dataset, source, date and boundary. */
export const areaSource = (areas, boundary) => L(`ที่มา สถานที่ ${areas.kinds} ชนิดที่เดโม CityMETER มีจุด ข้อมูล ณ ${day(areas.asOf)} ร้านอาหารนับเฉพาะเครือ · ขอบเขต ${boundary}`,
  `Source: places of ${areas.kinds} kinds that the CityMETER demos have a point for, as of ${day(areas.asOf)}, restaurants of a chain only · boundary: ${boundary}`);
/** What is known of the name of an area. */
export const nameWords = a => (a.how === 'u' ? L(`ชื่อนี้มีคนใช้เรียกแล้ว พบใน${/^[ก-๙]/.test(a.source) ? '' : ' '}${a.source} แต่ขอบเป็นร่างที่วาดจากข้อมูล`, `The name is in use (${a.source}); the outline is a draft drawn from the data`)
  : a.how === 's' ? L('ชื่อมาจากถนนที่แหล่งนี้ตั้งอยู่ ชื่อและขอบยังเป็นร่าง', 'It is called after the street it stands on; name and outline are drafts')
    : L('ชื่อมาจากสิ่งที่ใกล้ที่สุด ชื่อและขอบยังเป็นร่างที่วาดจากข้อมูล', 'It is called after what stands nearest; name and outline are drafts drawn from the data'));

/* ---------- the panel ---------- */
/** The parts of an open neighbourhood: numbered as on the map, most places first; '' when it holds fewer than two. */
export function partsSection(areas, r, {open = ''} = {}) {
  const list = areas?.parts.get(r.id) || [];
  if (list.length < 2) return '';
  const most = list[0].n, all = list.reduce((s, p) => s + p.n, 0);
  const row = p => `<li><button type="button" class="pt-item" data-action="open-part" data-id="${esc(p.id)}" aria-pressed="${p.id === open}"><span class="pt-no data-number" aria-hidden="true">${num(p.no)}</span><span class="pt-name">${esc(p.name)}${p.how === 'd' ? ` <span class="pt-draft">${L('ชื่อร่าง', 'draft name')}</span>` : ''}</span><span class="pt-n">${esc(places(p.n))}</span><span class="pt-kinds">${esc(kindWords(areas, p))}</span><span class="pt-bar" aria-hidden="true"><i style="width:${Math.max(4, Math.round(p.n / most * 100))}%"></i></span></button></li>`;
  return `<section class="panel-section ga pt" id="nb-parts"><div class="section-heading"><h3 id="nb-parts-title" tabindex="-1">${esc(L(`ข้างในมีแหล่งร้าน ${num(list.length)} แห่ง`, `${num(list.length)} clusters inside`))}</h3><span class="hint">${esc(L('กดเพื่อดูบนแผนที่', 'Press one to see it on the map'))}</span></div>
    <p class="section-lead">${esc(list[0].n >= all / 2 ? L(`${list[0].name}ใหญ่ที่สุด มี ${num(list[0].n)} จาก ${num(all)} แห่ง`, `${list[0].name} is the largest, with ${num(list[0].n)} of ${num(all)} places`) : L(`กระจายหลายจุด แหล่งใหญ่ที่สุดคือ${list[0].name} มี ${num(list[0].n)} จาก ${num(all)} แห่ง`, `Spread over several spots; the largest is ${list[0].name}, with ${num(list[0].n)} of ${num(all)} places`))}</p>
    <ol class="pt-list">${list.map(row).join('')}</ol>
    <p class="hint">${esc(L(`หนึ่งแหล่งคือสถานที่ตั้งแต่ ${num(areas.rules.least)} แห่ง ${num(areas.rules.kinds)} ชนิดขึ้นไปในระยะ ${num(areas.rules.walk)} ม. ชื่อที่ยังไม่พบคนใช้เรียกตามถนนหรือที่ใกล้สุด`, `A cluster is at least ${num(areas.rules.least)} places of ${num(areas.rules.kinds)} kinds within ${num(areas.rules.walk)} m. Where no name in use was found, it is called after the street or what stands nearest`))}</p>
    <p class="provenance">${esc(areaSource(areas, L(`ขอบร่างของแต่ละแหล่งใน${r.name}`, `the draft outline of each cluster in ${r.name}`)))}</p></section>`;
}
/** What stands in a place outside the registry: its kinds, most places first. */
export function standsHTML(areas, a) {
  const told = a.kinds.reduce((s, k) => s + k.n, 0), rest = a.n - told, more = a.sorts - a.kinds.length;
  return `<p class="ga-chips is-plain">${a.kinds.map(k => `<span class="ga-chip">${esc(kindName(areas, k.kind))} <b class="data-number">${num(k.n)}</b></span>`).join('')}${rest > 0 ? `<span class="ga-chip is-rest">${esc(L(`อีก ${num(more)} ชนิด`, `${num(more)} more kind${more === 1 ? '' : 's'}`))} <b class="data-number">${num(rest)}</b></span>` : ''}</p>`;
}
export const leadWords = a => L(`ร้านและบริการ ${num(a.n)} แห่ง ${num(a.sorts)} ชนิดอยู่รวมกัน${SORTS[a.sort]?.[0] || ''}`, `${num(a.n)} places of ${num(a.sorts)} kinds stand together: ${(SORTS[a.sort]?.[1] || '').toLowerCase()}`);

/** The panel of an area outside the registry where no kind of business gathers by itself. */
export function renderArea(areas, model, g) {
  const a = g.area, where = provinceName(g.province), [[code, m]] = a.near, near = model.byId.get(code);
  const beside = near ? `<p class="section-lead">${esc(a.goesOn ? L('แนวร้านต่อเนื่องมาจากย่านในทะเบียน', 'Its shops run on from a neighbourhood of the registry') : L(`ย่านในทะเบียนที่ใกล้ที่สุดห่าง ${m >= 1000 ? `${(m / 1000).toFixed(1)} กม.` : `${num(m)} ม.`}`, `The nearest neighbourhood of the registry is ${m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${num(m)} m`} away`))}: <button type="button" class="link-button" data-action="select-nb" data-id="${esc(code)}">${esc(near.name)}</button></p>` : '';
  return `<section class="aha is-auto detail-head" aria-label="${L('ข้อค้นพบ', 'Finding')}"><p class="eyebrow">${esc(L(`ยังไม่อยู่ในทะเบียนย่าน · ${where}`, `Not in the registry · ${where}`))}</p><h2 class="nb-title" tabindex="-1">${esc(g.name)}</h2>
    <p class="aha-lead">${esc(leadWords(a))}</p>
    <div class="aha-actions"><button type="button" class="btn" data-action="close-outside">${esc(L(`กลับไปดูทั้ง${where}`, `Back to ${where}`))}</button></div></section>
    <section class="panel-section ga" id="nb-gather"><div class="section-heading"><h3 id="nb-gather-title" tabindex="-1">${esc(L('ที่นี่มีอะไรบ้าง', 'What stands here'))}</h3><span class="hint">${esc(places(a.n))}</span></div>${standsHTML(areas, a)}</section>
    <section class="panel-section ga" id="nb-draft"><div class="section-heading"><h3 id="nb-draft-title" tabindex="-1">${esc(L('ทำไมยังไม่อยู่ในทะเบียน', 'Why it is not in the registry'))}</h3></div><p class="section-lead">${esc(nameWords(a))}</p>${beside}<p class="provenance">${esc(areaSource(areas, L(`ขอบร่างของ${g.name}`, `the draft outline of ${g.name}`)))}</p></section>`;
}

/** The part of the open neighbourhood that holds a point, or null. */
export const partAt = (list, lon, lat) => (list || []).find(p => { const b = boxOf(p); return lon >= b[0] && lon <= b[2] && lat >= b[1] && lat <= b[3] && insideLine(lineOf(p), lon, lat); }) || null;

/* ---------- the map ---------- */
const SRC = 'nb-parts', SPOT = 'nb-part-spots', IDS = Object.freeze({ground: 'nb-parts-ground', line: 'nb-parts-line', open: 'nb-parts-open', no: 'nb-parts-no'});
const EMPTY = {type: 'FeatureCollection', features: []};
/** A number in a disc, drawn once in the page's own face: the map needs no letters from the base map for it. */
function numberImage(no, fill, paper, doc = document) {
  const c = doc.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 48;
  x.beginPath(); x.arc(24, 24, 21, 0, 2 * Math.PI); x.fillStyle = fill; x.fill(); x.lineWidth = 3; x.strokeStyle = paper; x.stroke();
  x.fillStyle = paper; x.font = `600 ${no > 9 ? 21 : 25}px "JetBrains Mono", "Bai Jamjuree", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(no), 24, 25.5);
  return x.getImageData(0, 0, 48, 48);
}
/** The outlines and the numbers of the parts of the open neighbourhood. `ink` and `paper` are the page's text and card colours: no data colour. */
export function installParts(map, {before, ink = '#182327', paper = '#FFFFFF', selected = '#176B82'} = {}) {
  map.addSource(SRC, {type: 'geojson', maxzoom: GEOJSON_MAXZOOM, data: EMPTY}); map.addSource(SPOT, {type: 'geojson', maxzoom: GEOJSON_MAXZOOM, data: EMPTY});
  const under = before && map.getLayer(before) ? before : undefined, none = ['==', ['get', 'id'], ''];
  map.addLayer({id: IDS.ground, type: 'fill', source: SRC, filter: none, paint: {'fill-color': selected, 'fill-opacity': 0.14}}, under);
  map.addLayer({id: IDS.line, type: 'line', source: SRC, layout: {'line-join': 'round'}, paint: {'line-color': ink, 'line-opacity': 0.75, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.8, 15, 1.6], 'line-dasharray': [2, 1.6]}}, under);
  map.addLayer({id: IDS.open, type: 'line', source: SRC, filter: none, layout: {'line-join': 'round'}, paint: {'line-color': selected, 'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2, 15, 3.2]}}, under);
  map.addLayer({id: IDS.no, type: 'symbol', source: SPOT, layout: {'icon-image': ['concat', ['case', ['get', 'open'], 'pt-on-', 'pt-'], ['to-string', ['get', 'no']]], 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-pitch-alignment': 'viewport', 'symbol-sort-key': ['case', ['get', 'open'], 1, 0]}});
  let shown = '';
  return {
    show(list = [], open = '') {
      const key = `${list[0]?.of || ''}|${open}`;
      if (key === shown || !map.getSource(SRC)) return;
      shown = key;
      for (const p of list) for (const [name, fill] of [[`pt-${p.no}`, ink], [`pt-on-${p.no}`, selected]]) if (!map.hasImage(name)) map.addImage(name, numberImage(p.no, fill, paper), {pixelRatio: 2});
      map.getSource(SRC).setData({type: 'FeatureCollection', features: list.map(p => ({type: 'Feature', properties: {id: p.id}, geometry: {type: 'Polygon', coordinates: [lineOf(p)]}}))});
      map.getSource(SPOT).setData({type: 'FeatureCollection', features: list.map(p => ({type: 'Feature', properties: {id: p.id, no: p.no, open: p.id === open}, geometry: {type: 'Point', coordinates: [p.lon, p.lat]}}))});
      for (const id of [IDS.ground, IDS.open]) map.setFilter(id, ['==', ['get', 'id'], open || '']);
    },
    dispose() { for (const id of Object.values(IDS)) if (map.getLayer(id)) map.removeLayer(id); for (const n of map.listImages?.() || []) if (/^pt-(on-)?\d+$/.test(n)) map.removeImage(n); for (const s of [SRC, SPOT]) if (map.getSource(s)) map.removeSource(s); },
  };
}
