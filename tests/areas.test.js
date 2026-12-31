/** The parts of a wide neighbourhood and the places outside every outline (js/areas.js, data/areas.json, DATA_METHOD.md §33). */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {load, readJSON} from './helpers.js';
import {AREA_ID, SORTS, decodeAreas, joinOutside, kindWords, leadWords, nameWords, partAt, partsSection, renderArea} from '../js/areas.js';
import {decodeGatherings, insideLine, lineOf} from '../js/gatherings.js';

const raw = readJSON('data/areas.json'), areas = decodeAreas(raw), {model} = load();
const parts = [...areas.parts.values()].flat(), names = readJSON('amendments/area-names-2027-01-01.json');
const text = readFileSync(new URL('../data/areas.json', import.meta.url), 'utf8');
const plain = html => html.replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const rings = new Map(readJSON('data/boundaries.geojson').features.map(f => [f.properties.id, (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)]));
const within = (id, lon, lat) => rings.get(id).some(poly => insideLine(poly[0], lon, lat) && !poly.slice(1).some(h => insideLine(h, lon, lat)));

test('0.24.0: every part belongs to a neighbourhood of the registry that holds two or more, most places first', () => {
  const ids = new Set(model.rows.map(r => r.id)), seen = new Set();
  for (const [code, list] of areas.parts) {
    assert.ok(ids.has(code), code);
    assert.ok(list.length >= 2, `${code}: one area is one place, not a part`);
    assert.deepEqual(list.map(p => p.no), list.map((_, i) => i + 1));
    for (let i = 1; i < list.length; i++) assert.ok(list[i - 1].n >= list[i].n, code);
    assert.equal(new Set(list.map(p => p.name)).size, list.length, `${code}: two parts of one name cannot be told apart`);
    for (const p of list) { assert.equal(areas.partOf.get(p.id), code); assert.ok(p.n >= areas.rules.least, p.id); }
  }
  for (const a of [...parts, ...areas.outside]) { assert.match(a.id, AREA_ID); assert.ok(!seen.has(a.id), a.id); seen.add(a.id); assert.ok(a.name && SORTS[a.sort], a.id); assert.ok(['u', 's', 'd'].includes(a.how), a.id); }
  // the densest place of a part stands inside the outline, but for the few whose middle is just over the line
  const over = parts.filter(p => !within(p.of, p.lon, p.lat)); assert.ok(over.length <= parts.length * 0.1, over.map(p => p.id).join(' '));
});

test('0.24.0: a place outside the registry stands in no outline, has twelve places or more and says how far the nearest neighbourhood is', () => {
  const boxes = [...rings].map(([id, polys]) => { const x = polys.flatMap(p => p[0].map(c => c[0])), y = polys.flatMap(p => p[0].map(c => c[1])); return [id, Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; });
  for (const a of areas.outside) {
    assert.ok(a.n >= areas.rules.drawn, a.id);
    for (const [id, x0, y0, x1, y1] of boxes) if (a.lon >= x0 && a.lon <= x1 && a.lat >= y0 && a.lat <= y1) assert.ok(!within(id, a.lon, a.lat) || (a.near[0][0] === id && a.near[0][1] === 0), `${a.id} stands in ${id}`);   // on the very line of the neighbourhood it touches, a position kept to a metre may fall either side
    const [[code, m]] = a.near; assert.ok(model.byId.has(code), a.id); assert.ok(Number.isInteger(m) && m >= 0, a.id);
  }
});

test('0.24.0: the counts of the method are the counts of the file', () => {
  const doc = readFileSync(new URL('../DATA_METHOD.md', import.meta.url), 'utf8'), sec = doc.slice(doc.indexOf('## 33.'), doc.indexOf('## Names, links')), c = areas.counts, all = [...parts, ...areas.outside], how = k => all.filter(a => a.how === k).length;
  for (const s of [`${c.places.toLocaleString('en-US')} located places of 26 kinds`, `${parts.length} parts of ${areas.parts.size} neighbourhoods, nine at most`, `from twelve places up: ${areas.outside.length}.`, `Another ${c.small} of eight to eleven`, `${c.one} are left out`,
    `Of the ${all.length} areas on the page ${how('u')} carry a name that people use, ${how('s')} the street they stand on, and ${how('d')} a draft`]) assert.ok(sec.includes(s), s);
  assert.equal(Math.max(...[...areas.parts.values()].map(l => l.length)), 9);
  assert.equal(c.outlines, model.rows.length, 'read over the outlines this page draws');
  assert.equal(raw.kinds.length, 26);
});

test('0.24.0: a name in use says where it was read; no page address, telephone number or private point is in the file', () => {
  assert.ok(!/https?:|www\.|docs\.google|\b0\d{1,2}[- ]\d{3}[- ]\d{3,4}\b/.test(text));
  for (const a of [...parts, ...areas.outside]) {
    assert.equal(Boolean(a.source), a.how === 'u', a.id);
    assert.ok(!/[ก-๙]/.test((raw.outside.find(r => r[0] === a.id) || Object.values(raw.parts).flat().find(r => r[0] === a.id))[2]), `${a.id}: the English name has Thai letters`);
    assert.match(nameWords(a), a.how === 'u' ? /มีคนใช้เรียกแล้ว/ : /เป็นร่าง/);
  }
  for (const [id, e] of Object.entries(names.names)) if (e.how === 'u') { assert.ok(['A', 'B'].includes(e.grade), id); assert.match(e.source[1], /^https?:\/\//, id); }
  // one market or one centre is a place, never a neighbourhood: its area is left out
  const live = new Set(areas.outside.map(a => a.id)); for (const [id, e] of Object.entries(names.names)) if (e.verdict === 'single_place' && !e.how) assert.ok(!live.has(id), `${id} ${e.name}`);
});

test('0.24.0: the panel of a wide neighbourhood tells its parts, and a neighbourhood with one says nothing', () => {
  const [code, list] = [...areas.parts].sort((a, b) => b[1].length - a[1].length)[0], html = partsSection(areas, model.byId.get(code)), t = plain(html);
  assert.match(t, /ข้างในมีแหล่งร้าน 9 แห่ง/);
  assert.equal((html.match(/data-action="open-part"/g) || []).length, 9);
  for (const p of list) assert.ok(t.includes(p.name) && t.includes(kindWords(areas, p)), p.name);
  assert.match(t, /ที่มา สถานที่ 26 ชนิดที่เดโม CityMETER มีจุด ข้อมูล ณ \d+ \S+ 25\d\d .*ขอบเขต ขอบร่าง/);
  const first = partsSection(areas, model.byId.get(code), {open: list[2].id}); assert.equal((first.match(/aria-pressed="true"/g) || []).length, 1);
  const without = model.rows.find(r => !areas.parts.has(r.id)); assert.equal(partsSection(areas, without), '');
  const draft = parts.find(p => p.how === 'd'); assert.match(partsSection(areas, model.byId.get(draft.of)), new RegExp(`${draft.name.replace(/[()]/g, '\\$&')} <span class="pt-draft">ชื่อร่าง</span>`));
  assert.ok(!/เพราะ|ทำให้|ยอดขาย|ศักยภาพ/.test(t), 'where places stand, never why or how they sell');
});

test('0.24.0: a point inside the outline of a part opens that part; the middle of every part is in it', () => {
  for (const [, list] of areas.parts) for (const p of list) assert.ok(insideLine(lineOf(p), p.lon, p.lat) ? partAt(list, p.lon, p.lat) : true, p.id);
  assert.equal(partAt([], 100, 13), null);
  assert.ok(parts.filter(p => insideLine(lineOf(p), p.lon, p.lat)).length > parts.length * 0.95);
});

test('0.24.0: an area outside joins the places the registry does not have, once', () => {
  const gather = decodeGatherings(readJSON('data/gatherings.json')), before = gather.outside.length, met = areas.outside.filter(a => a.met && gather.outById.has(a.met));
  joinOutside(gather, areas);
  assert.equal(gather.outside.length, before + areas.outside.length - met.length);
  assert.equal(new Set(gather.outside.map(g => g.id)).size, gather.outside.length);
  const n = gather.outside.length; joinOutside(gather, areas); assert.equal(gather.outside.length, n, 'joined once');
  const g = gather.outside.find(x => x.area && !x.kinds.length), t = plain(renderArea(areas, model, g));
  assert.match(t, /ยังไม่อยู่ในทะเบียนย่าน/); assert.ok(t.includes(leadWords(g.area))); assert.match(t, /ย่านในทะเบียนที่ใกล้ที่สุดห่าง|แนวร้านต่อเนื่องมาจากย่านในทะเบียน/); assert.match(t, /ทำไมยังไม่อยู่ในทะเบียน/);
  assert.throws(() => decodeAreas({schema: 'citymeter-areas/2'}));
});
