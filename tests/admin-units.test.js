/**
 * (0.17.0 · VP-05) The local government or khwaeng each neighbourhood's reference point stands in, in Administrative Area:
 * data/admin-units.json is written by Administrative Area's scripts/build-members.py --write-demos, the run that lists the
 * neighbourhood in that unit's panel (owner 2026-12-25 09:27: a smaller place is a member of the larger, 1 > 2 > 3).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ADMIN_UNITS_SCHEMA, validAdminUnits, adminUnitOf, adminHref, adminSectionHTML} from '../js/admin-units.js';

const read = f => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const doc = read('data/admin-units.json');
const rows = read('data/neighborhoods.json').rows;

test('the unit file keeps its contract and names the run that made it', () => {
  assert.equal(doc.schema, ADMIN_UNITS_SCHEMA);
  assert.ok(validAdminUnits(doc));
  assert.equal(doc.source.repo, 'montri-th/administrativearea');
  assert.match(doc.source.commit, /^[0-9a-f]{40}$/);
  assert.match(doc.source.indexSha256, /^[0-9a-f]{64}$/);
  for (const [, [at, name, , kind]] of Object.entries(doc.units)) {
    assert.match(at, /^[A-Z]{3}\/[MS]\/\d{6,8}$/);
    assert.ok(name);
    assert.ok(['M', 'S'].includes(kind));
  }
});

test('every neighbourhood of the page sits in one unit of its own province, or is one of the islands no outline holds', () => {
  const ids = new Set(rows.map(r => r.id));
  for (const [id, unit] of Object.entries(doc.hoods)) {
    assert.ok(ids.has(id), `${id} is a neighbourhood of the page`);
    assert.ok(doc.units[unit], `${id} → ${unit}`);
  }
  const without = rows.filter(r => !doc.hoods[r.id]).map(r => r.id).sort();
  assert.deepEqual(without, ['CMN-TH-28F9B7D8E9', 'CMN-TH-B87F69B09D', 'CMN-TH-CB7D3EFAC5']);
  for (const r of rows) {
    const u = adminUnitOf(doc, r.id);
    if (u) assert.equal(u.at.split('/')[0], r.province, `${r.id}: the unit is in the neighbourhood's province`);
  }
});

test('รังสิต–ฟิวเจอร์พาร์ค sits in Rangsit City Municipality and links to it and to its province', () => {
  const u = adminUnitOf(doc, 'CMN-TH-XE4EE678023');
  assert.deepEqual(u, {at: 'PTE/M/03130301', name: 'เทศบาลนคร รังสิต', nameEn: '', kind: 'M'});
  assert.equal(adminHref(u.at), 'https://montri-th.github.io/administrativearea/?at=PTE/M/03130301');
  assert.equal(adminHref('PTE', true), 'https://montri-th.github.io/administrativearea/?at=PTE&lang=en');
  assert.equal(adminHref('PTE"><x'), 'https://montri-th.github.io/administrativearea/?at=PTEx');
  const html = adminSectionHTML({id: 'CMN-TH-XE4EE678023', province: 'PTE'}, doc, {provinceLabel: 'จังหวัดปทุมธานี'});
  assert.match(html, /พื้นที่ที่ย่านตั้งอยู่/);
  assert.match(html, /href="https:\/\/montri-th\.github\.io\/administrativearea\/\?at=PTE\/M\/03130301">เทศบาลนคร รังสิต<\/a>/);
  assert.match(html, /href="https:\/\/montri-th\.github\.io\/administrativearea\/\?at=PTE">จังหวัดปทุมธานี<\/a>/);
});

test('a khwaeng reads with its word, and a neighbourhood without a unit draws nothing', () => {
  const [id] = Object.entries(doc.hoods).find(([, unit]) => doc.units[unit][3] === 'S');
  const u = adminUnitOf(doc, id);
  const html = adminSectionHTML({id, province: 'BKK'}, doc, {provinceLabel: 'กรุงเทพมหานคร'});
  assert.ok(html.includes(`>แขวง${u.name}</a>`), html);
  assert.equal(adminSectionHTML({id: 'CMN-TH-CB7D3EFAC5', province: 'TRT'}, doc), '');
  assert.equal(adminSectionHTML({id: 'CMN-TH-XE4EE678023', province: 'PTE'}, {schema: 'other'}), '');
});
