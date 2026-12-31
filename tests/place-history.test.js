// Place histories inside the neighbourhood outline (0.14.0 · time-series plan TS-101): data/places/meta.json and the
// places member of every data/hood/<id>.json, read by js/place-history.js (the same file in Shopping Center).
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {readJSON} from './helpers.js';
import {PLACE_VIEWS, placeDoc, placesSection, placeViewsOf, validPlaceEntry, validPlacesMeta} from '../js/place-history.js';

const meta = readJSON('data/places/meta.json');
const ids = readJSON('data/neighborhoods.json').rows.map(r => r.id);
const entries = new Map(ids.map(id => [id, JSON.parse(fs.readFileSync(new URL(`../data/hood/${id}.json`, import.meta.url), 'utf8')).places]));
const CAVEAT = /caveat|ข้อจำกัด|ไม่ใช่|ไม่นับในจำนวน|ช่องว่างตลาด|ทำเลทอง/;
const visible = html => html.replace(/<details[\s\S]*?<\/details>/g, ' ').replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
const words = {title: {th: 'สถานที่ในย่านนี้เปลี่ยนไปอย่างไร', en: 'How the places in the neighbourhood have changed'}, scope: {th: 'ในขอบย่าน', en: 'inside the neighbourhood outline'}};

test('the meta names every series, its source and the neighbourhood outline', () => {
  assert.ok(validPlacesMeta(meta));
  assert.equal(meta.target, 'neighbourhood');
  // (0.23.0) a neighbourhood admitted between two rounds says «not yet»: its histories come with everyone's
  assert.equal(meta.scopes + (meta.later?.neighbourhoods || 0), ids.length);
  assert.equal([...entries.values()].filter(e => e.later).length, meta.later?.neighbourhoods || 0);
  assert.ok([...entries.values()].filter(e => e.later).every(e => !placeViewsOf(e).length && !e.health), 'and shows no figure');
  for (const s of meta.sources) assert.match(s.sha256, /^[0-9a-f]{64}$/);
  assert.ok(!JSON.stringify(meta).match(/docs\.google\.com|drive\.google\.com|landometer\.com\/api/), 'no private or production address');
});

test('every neighbourhood pack carries a whole places member, missing never read as 0', () => {
  for (const [id, e] of entries) {
    assert.ok(validPlaceEntry(e, meta), id);
    for (const v of PLACE_VIEWS) {
      if (!e[v] || ['opened', 'events'].includes(meta.series[v].kind)) continue;
      e[v].n.forEach((k, i) => assert.equal(k === 0, e[v].v[i] === null, `${id} ${v} ${i}`));
    }
  }
  const has = v => [...entries.values()].filter(e => e[v]).length;
  assert.ok(has('students-obec') > 100 && has('centres-opened') > 100 && has('rail-riders') >= 1, 'each series reaches some neighbourhoods');
  assert.ok([...entries.values()].filter(e => e.bkk === 'all').every(e => !e['students-obec'] && !e['students-all']), 'a neighbourhood in Bangkok has no school figure');
});

test('patients add up only the facilities with a figure in every fiscal year; allocation records count by the year of their request at their points', () => {
  assert.equal(meta.series['opd-visits'].start, '2022');
  assert.equal(meta.series['opd-visits'].end, '2025');
  for (const [id, e] of entries) {
    for (const v of ['opd-visits', 'ipd-cases']) {
      if (!e[v]) continue;
      assert.ok(e[v].n.every(k => k === e[v].n[0] && k >= 1 && k <= e[v].of), `${id} ${v}`);
      assert.ok(e[v].v.every(x => Number.isSafeInteger(x) && x >= 0), `${id} ${v}`);
    }
    const p = e['allocations'];
    if (p) assert.ok(p.known <= p.of && Object.keys(p.y).every(y => y >= meta.series['allocations'].start && y <= meta.series['allocations'].end), id);
  }
  const has = v => [...entries.values()].filter(e => e[v]).length;
  assert.ok(has('opd-visits') > 10 && has('allocations') > 50, 'the new series reach some neighbourhoods');
  assert.ok(meta.placed.permits.sharedOut > 0 && meta.series['allocations'].define[0].includes(String(meta.placed.permits.sharedMax)), 'the shared-point rule is stated');
});

test('the section reads in Thai and English, with no caveat words and one short provenance line', () => {
  const sample = ids.find(id => placeViewsOf(entries.get(id)).length >= 3 && entries.get(id).health);
  assert.ok(sample);
  for (const lang of ['th', 'en']) {
    for (const view of placeViewsOf(entries.get(sample))) {
      const html = placesSection(entries.get(sample), meta, {...words, view, lang});
      const text = visible(html);
      assert.ok(!CAVEAT.test(text), `${lang} ${view}: ${text.match(CAVEAT)?.[0]}`);
      if (lang === 'en') assert.ok(!/[\u0E00-\u0E7F]/.test(text), `${view}: Thai left on the English page`);
      assert.equal((html.match(/place-history-source/g) || []).length, 1);
      assert.match(text, lang === 'en' ? /Dataset · .+ · Source · .+ · (Read|As of) .+ · Boundary · inside the neighbourhood outline$/
        : /ชุดข้อมูล · .+ · ที่มา · .+ · (อ่าน|ข้อมูล ณ) .+ · ขอบเขต · ในขอบย่าน$/);
    }
  }
  const bkk = ids.find(id => entries.get(id).bkk === 'all' && placeViewsOf(entries.get(id)).length);
  if (bkk) assert.match(visible(placesSection(entries.get(bkk), meta, {...words, lang: 'th'})), /แหล่งยังไม่มีโรงเรียนในกรุงเทพฯ/);
});

test('a series is a trend document of the shared module, gaps as no_data', () => {
  const id = ids.find(i => entries.get(i)['students-obec']);
  const doc = placeDoc(entries.get(id), meta, 'students-obec', 'scope');
  assert.equal(doc.areas.scope.length, 20);
  assert.ok(doc.areas.scope.every(([, v, s]) => (v === null) === (s === 'no_data')));
  const opened = ids.find(i => entries.get(i)['centres-opened']?.known);
  const bars = placeDoc(entries.get(opened), meta, 'centres-opened', 'scope');
  assert.equal(bars.display.chart, 'bars');
  assert.equal(bars.areas.scope.reduce((a, [, v]) => a + v, 0), entries.get(opened)['centres-opened'].known);
});
