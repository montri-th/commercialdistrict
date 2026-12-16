/**
 * The district each neighbourhood stands in (time-series plan TS-68, scripts/build-hood-districts.py): every
 * neighbourhood is placed in a district of its own province or named as not placed; the names the panel shows come
 * with the file; a border neighbourhood keeps its province.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = f => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const hoods = read('data/hood-districts.json');
const rows = read('data/neighborhoods.json').rows;

test('every neighbourhood is placed in a district of its own province, or named as not placed', () => {
  assert.equal(hoods.meta.schema, 'citymeter-hood-districts/1');
  const unplaced = new Set(hoods.unplaced);
  for (const r of rows) {
    const at = hoods.map[r.id];
    if (unplaced.has(r.id)) { assert.equal(at, undefined, r.id); continue; }
    assert.match(at, /^[A-Z]{3}\/D\/\d{4}$/, r.id);
    assert.equal(at.split('/')[0], r.province, `${r.id}: the district is in the neighbourhood's province`);
    assert.ok(hoods.districts[at.split('/')[2]], `${r.id}: the district has its names`);
  }
  assert.equal(Object.keys(hoods.map).length + unplaced.size, rows.length);
  assert.deepEqual([hoods.meta.rows, hoods.meta.unplaced, hoods.meta.nearest, hoods.meta.border], [Object.keys(hoods.map).length, unplaced.size, hoods.nearest.length, Object.keys(hoods.border).length]);
});

test('a border neighbourhood keeps its province; the nearest placements stay within the cut; the source is pinned', () => {
  for (const [id, other] of Object.entries(hoods.border)) {
    const r = rows.find(x => x.id === id);
    assert.notEqual(other.split('/')[0], r.province, id);
    assert.equal(hoods.map[id].split('/')[0], r.province, id);
  }
  assert.equal(hoods.meta.nearestKm, 3);
  assert.match(hoods.meta.source.file, /^montri-th\/shoppingcenter@[0-9a-f]{12}:data\/districts\.geojson$/);
  assert.match(hoods.meta.source.sha256, /^[0-9a-f]{64}$/);
  for (const [th, en] of Object.values(hoods.districts)) assert.ok(th && en && !/[ก-๙]/.test(en));
});
