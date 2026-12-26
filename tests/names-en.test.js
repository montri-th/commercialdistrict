/** The draft English names of the neighbourhoods (0.21.3): one per neighbourhood, read by the English page only. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {load, readJSON, readBytes} from './helpers.js';
import {decodeData} from '../js/model.js';

const THAI = /[\u0E00-\u0E7F]/;
const file = readJSON('data/neighbourhood-names-en.json');

test('names: every neighbourhood of the page has one English name, short, without Thai letters, no two alike', () => {
  const {raw} = load(), names = file.names;
  assert.equal(file.meta.count, raw.rows.length);
  assert.deepEqual(Object.keys(names).sort(), raw.rows.map(r => r.id).sort());
  assert.deepEqual(Object.values(names).filter(v => !v || THAI.test(v) || v.length > 60 || v !== v.trim()), []);
  assert.equal(new Set(Object.values(names).map(v => v.toLowerCase())).size, raw.rows.length);
  assert.equal(file.meta.status, 'draft');
  for (const k of ['source', 'asOf', 'boundary', 'rule']) assert.ok(file.meta[k], k);
});

test('names: the English page reads the English name, keeps the Thai one and finds a neighbourhood by both', () => {
  const {raw, model} = load();
  const en = decodeData(raw, {english: file.names});
  const id = 'CMN-TH-0001', row = en.byId.get(id), thai = model.byId.get(id);
  assert.deepEqual([row.name, row.nameTh], ['Siam', 'สยาม']);
  assert.ok(row.haystack.includes('siam') && row.haystack.includes('สยาม'));
  assert.deepEqual([thai.name, thai.nameTh], ['สยาม', undefined], 'the Thai page does not change');
  assert.deepEqual(row.hl, thai.hl);
  // a neighbourhood the file does not know keeps its Thai name
  const {[id]: gone, ...rest} = file.names;
  assert.equal(decodeData(raw, {english: rest}).byId.get(id).name, 'สยาม');
});

test('names: only the English page loads the file', () => {
  const app = readBytes('js/app.js').toString('utf8');
  assert.match(app, /LANG === 'en' \? fetchJSON\(`data\/neighbourhood-names-en\.json/);
});
