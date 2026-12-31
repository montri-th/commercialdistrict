/** What gathers in a neighbourhood, and the places the registry does not have (js/gatherings.js, data/gatherings.json, DATA_METHOD.md §30). */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CONTEXTS, OUT_ID, byContext, boxOf, decodeGatherings, firstOfEach, gatherSection, habitOf, headingWords, keySection, lineOf, openedWords, outsideAt, placesOf, rankOf, renderOutside, sourceOf} from '../js/gatherings.js';
import {decodeData} from '../js/model.js';

const read = f => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')), json = read('data/gatherings.json'), data = decodeGatherings(json), model = decodeData(read('data/neighborhoods.json'));
const plain = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), row = name => model.rows.find(r => r.name === name);

test('gatherings: every neighbourhood named is in the registry, every kind has a name, every id opens a neighbourhood of its kind', () => {
  assert.equal(data.of, 26); assert.ok(data.byId.size > 400);
  for (const [id, g] of data.byId) {
    assert.ok(model.byId.has(id), id); assert.equal(new Set(g.kinds.map(k => k.kind)).size, g.kinds.length, `${id}: a kind once`);
    for (const k of g.kinds) { assert.match(k.id, OUT_ID); assert.ok(k.shops >= 3 && data.names[k.kind] && CONTEXTS[k.how], `${id} ${k.kind} ${k.how}`); }
    for (let i = 1; i < g.kinds.length; i++) assert.ok(g.kinds[i - 1].shops >= g.kinds[i].shops, id);
    if (g.opened) assert.ok(g.opened[0] >= 1900 && g.opened[0] <= g.opened[1] && g.opened[1] <= 2026 && g.opened[2] <= g.opened[3], id);
  }
  assert.throws(() => decodeGatherings({schema: 'citymeter-gatherings/2'}));
});

test('gatherings: a neighbourhood where nothing gathers names the nearest that does, and every province has a place or its single gatherings', () => {
  const none = [...data.byId.values()].filter(g => !g.kinds.length), near = none.filter(g => g.near.length);
  assert.ok(near.length > 100, String(near.length)); assert.ok([...data.byId.values()].every(g => !g.kinds.length || !g.near.length), 'only where none gathers');
  for (const g of near) {
    assert.ok(g.near.length <= 3 && new Set(g.near.map(k => k.kind)).size === g.near.length, g.id);
    for (const [i, k] of g.near.entries()) { assert.match(k.id, OUT_ID); assert.ok(k.name && k.m >= 0 && k.m <= 1000 && k.shops >= 3 && CONTEXTS[k.how], g.id); if (i) assert.ok(g.near[i - 1].m <= k.m, g.id); }
    const t = plain(gatherSection(data, model, model.byId.get(g.id))); assert.match(t, /ใกล้ที่สุดใน 1 กม\./); assert.match(t, /ห่าง [\d,]+ ม\.|ติดขอบนี้/);
  }
  // Two kinds that gather at one centre stand on one line, with the distance of the nearer one.
  const twice = near.find(g => g.near[0].name === g.near[1]?.name && g.near[0].how === g.near[1].how), html = gatherSection(data, model, model.byId.get(twice.id)), names = [...html.matchAll(/<h4 translate="no">([^<]+)/g)].map(m => m[1]);
  assert.equal(new Set(twice.near.map(k => `${k.how}|${k.name}`)).size, names.length); assert.equal(names[0], twice.near[0].name); assert.equal((html.match(/class="ga-chip"/g) || []).length, twice.near.length);
  const provinces = new Set(model.rows.map(r => r.province)), placed = new Set(placesOf(data, model.rows).map(p => p.province));
  assert.equal(provinces.size, 77); for (const p of provinces) assert.ok(placed.has(p) !== Boolean(data.alone.get(p)?.length), `${p}: a place, or what gathers alone`);
  for (const p of data.alone.keys()) { const t = keySection(data, model, p); assert.match(plain(t), /เกาะกลุ่มทีละชนิด/); assert.equal((t.match(/class="ga-chip"/g) || []).length, data.alone.get(p).length); assert.ok(!/undefined|NaN|\bnull\b/.test(t), p); }
});

test('gatherings: a place outside the registry has three kinds or more, a draft outline round its middle and an id of its own', () => {
  assert.equal(new Set(data.outside.map(g => g.id)).size, data.outside.length); assert.equal(new Set(data.outside.map(g => `${g.province}|${g.name}`)).size, data.outside.length, 'names');
  for (const g of data.outside) {
    assert.match(g.id, OUT_ID); assert.ok(!model.byId.has(g.id) && g.kinds.length >= data.least, g.id); assert.ok(['', 'centre', 'market'].includes(g.one), g.id);
    const line = lineOf(g), b = boxOf(g); assert.ok(line.length >= 5 && line.length < 900, `${g.id} ${line.length}`); assert.deepEqual(line[0], line.at(-1)); assert.ok(b[0] > 97 && b[2] < 106 && b[1] > 5.5 && b[3] < 20.6, g.id);
    for (const [id, m] of g.near) { assert.ok(model.byId.has(id), id); assert.ok(m >= 0 && m <= 1000, g.id); }
  }
  assert.ok(data.outside.filter(g => outsideAt(data, g.lon, g.lat)).length >= data.outside.length * 0.95, 'its busiest spot lies in it');
  assert.equal(outsideAt(data, 100.0, 7.9), null); assert.equal(outsideAt(null, 100, 13), null);
});

test('gatherings: the order is by kinds, then by shops; each province has one first place; a rank is among the neighbourhoods of the province', () => {
  const all = placesOf(data, model.rows), first = firstOfEach(data, model.rows), bkk = placesOf(data, model.rows, 'BKK');
  for (let i = 1; i < all.length; i++) assert.ok(all[i - 1].kinds.length >= all[i].kinds.length);
  assert.equal(new Set(first.map(p => p.province)).size, first.length); assert.ok(first.length >= 70); assert.ok(bkk.every(p => p.province === 'BKK') && bkk.length > 50);
  const top = bkk.find(p => p.registry), r = model.byId.get(top.id), k = rankOf(data, model.rows, r);
  assert.deepEqual([k.at, k.n], [1, top.kinds.length]); assert.equal(k.of, model.rows.filter(x => x.province === 'BKK').length);
});

test('gatherings: a neighbourhood says what gathers, what it stands with, since when and where it is heading, with its source', () => {
  const r = row('สยาม'), html = gatherSection(data, model, r), said = plain(html), g = data.byId.get(r.id);
  assert.match(said, new RegExp(`${g.kinds.length} จาก 26 ชนิด`)); assert.match(said, /อยู่ในศูนย์การค้า/); assert.match(said, /แห่งแรกเปิดปี 2516/); assert.match(said, /คนในทะเบียนของ(เขต|แขวง)นี้ [+−]/); assert.match(said, /ไม่ได้บอกว่าอะไรเป็นสาเหตุ/);
  assert.match(said, /ข้อมูล ณ .+ ถึง .+ · คนในทะเบียน กรมการปกครอง .+ · ขอบเขต ขอบของสยามในทะเบียนย่าน/);
  assert.equal((html.match(/class="ga-chip"/g) || []).length, g.kinds.length); assert.ok(html.includes(`href="../${g.kinds[0].kind}/?z=${g.kinds[0].id}"`));
  assert.ok(byContext(g).reduce((s, c) => s + c.kinds.length, 0) === g.kinds.length); assert.ok(!/undefined|NaN|null/.test(html));
  for (const x of model.rows) { const t = gatherSection(data, model, x); assert.ok(t.includes('id="nb-gather"') && !/undefined|NaN|\bnull\b/.test(t), x.id); }
  const none = model.rows.find(x => !data.byId.get(x.id)?.kinds.length); assert.match(plain(gatherSection(data, model, none)), /ยังไม่มีธุรกิจชนิดใดใน 26 ชนิดเกาะกลุ่ม/); assert.equal(gatherSection(null, model, r), '');
});

test('gatherings: a place outside says that it is a draft, why the registry does not have it, and what is near', () => {
  for (const g of data.outside) { const t = renderOutside(data, model, g); assert.ok(!/undefined|NaN|\bnull\b/.test(t), g.id); assert.match(plain(t), g.one ? /แห่งเดียว หลักของทะเบียนไม่นับ/ : /ชื่อและขอบเป็นร่าง/); assert.match(plain(t), /ในทะเบียน/); }
  const list = keySection(data, model, 'BKK'), country = keySection(data, model);
  assert.match(plain(country), /ของแต่ละจังหวัด/); assert.ok(list.includes('data-action="open-outside"') && list.includes('data-action="select-nb"')); assert.match(plain(list), /ศูนย์เดียว|ยังไม่อยู่ในทะเบียน/);
  assert.match(plain(keySection({...data, byId: new Map(), outside: [], alone: new Map()}, model, 'BKK')), /ยังไม่มีย่านที่ธุรกิจเกาะกลุ่ม/);
});

test('gatherings: the words of a change, an opening year and a habit keep to what the data says', () => {
  assert.deepEqual(headingWords({change: ['S', -10.9, null], soon: []}, 'CRI'), ['คนในทะเบียนของตำบลนี้ −10.9% จาก ธ.ค. 2561 ถึงล่าสุด']);
  assert.deepEqual(headingWords({change: ['D', 3, 1.2], soon: [['ประตูน้ำ', '', 'สายสีส้ม', 'Orange Line']]}, 'BKK'), ['คนในทะเบียนของเขตนี้ +3% จาก ธ.ค. 2561 ถึงล่าสุด และคาดว่า +1.2% ถึง ธ.ค. 2573', 'สถานีประตูน้ำ (สายสีส้ม) กำลังก่อสร้างใน 1 กม.']);
  assert.deepEqual(headingWords({change: null, soon: []}, 'CRI'), []);
  assert.equal(openedWords([1997, 1997, 1, 1]), 'ศูนย์การค้าที่ยังเปิดอยู่ในขอบนี้เปิดปี 2540'); assert.match(openedWords([1973, 2005, 4, 5]), /แห่งแรกเปิดปี 2516 แห่งล่าสุดปี 2548 \(รู้ปี 4 จาก 5 แห่ง\)/); assert.equal(openedWords(null), '');
  assert.equal(habitOf(data, {kinds: []}), ''); assert.match(sourceOf(data, 'ก'), /26 ชนิด/);
  for (const [k, list] of Object.entries(data.said)) for (const s of list) assert.match(s[5], /^https?:\/\//, k);
});
