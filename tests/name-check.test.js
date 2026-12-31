import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readJSON} from './helpers.js';

const check = readJSON('data/name-check.json'), rows = readJSON('data/neighborhoods.json').rows;
const at = Object.fromEntries(check.cols.map((c, i) => [c, i]));

test('0.23.0: every neighbourhood says what is known about its name, once', () => {
  assert.equal(check.schema, 'citymeter-name-check/1');
  assert.deepEqual(check.rows.map(r => r[at.id]), rows.map(r => r.id));
  const count = s => check.rows.filter(r => r[at.state] === s).length, c = check.counts;
  assert.equal(c.neighbourhoods, rows.length);
  for (const s of ['confirmed', 'changed', 'unclear']) assert.equal(c[s], count(s));
  assert.equal(c.confirmed + c.changed + c.unclear, rows.length);
  assert.equal(Object.values(c.seen).reduce((a, n) => a + n, 0), rows.length);
});

test('0.23.0: a name nobody found stays empty, and only a name that was found is called whole or part', () => {
  const what = new Set(['area', 'market', 'road', 'soi', 'junction', 'station', 'coast', 'temple', 'centre', 'place']), seen = new Set(['agency', 'research', 'news', 'page', 'map']);
  for (const r of check.rows) {
    assert.match(r[at.on], /^2026-1[12]-\d\d$/);
    if (r[at.state] === 'unclear') assert.deepEqual([r[at.found], r[at.whole], r[at.what], r[at.seen]], ['', null, '', ''], r[at.id]);
    else { assert.ok(r[at.found] && [0, 1].includes(r[at.whole]) && what.has(r[at.what]) && (seen.has(r[at.seen])), r[at.id]); assert.ok(!/https?:|www\.|0\d[\d -]{7,}/.test(r[at.found]), r[at.id]); }
  }
  const firm = check.rows.filter(r => r[at.state] === 'confirmed' && r[at.whole] === 1 && ['agency', 'research', 'news'].includes(r[at.seen])).length;
  assert.equal(check.counts.wholeNameOnAnAgencyNewsOrResearchPage, firm);
});

test('0.23.0: the method states the counts of the file, and no page address or sheet is named', () => {
  const method = readFileSync(new URL('../DATA_METHOD.md', import.meta.url), 'utf8'), section = method.slice(method.indexOf('## 32.'), method.indexOf('## Names, links'));
  for (const n of [check.counts.confirmed, check.counts.changed, check.counts.unclear, check.counts.wholeNameOnAnAgencyNewsOrResearchPage, rows.length]) assert.ok(section.includes(String(n)), String(n));
  assert.ok(!/https?:|docs\.google|spreadsheets/.test(JSON.stringify(check)));
});
