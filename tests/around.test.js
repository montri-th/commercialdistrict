/**
 * «รอบย่านนี้» and «ในย่านนี้» (0.4.0; owner 2026-11-25 08:15 ปรับเดโมตามข้อเสนอ, handoff/around/):
 * the shipped data/around.json pairs with the shipped inside counts, never adds two datasets or two neighbourhoods,
 * keeps out-of-scope datasets out, freezes its reference set, copies the level rule of «รอบศูนย์นี้» verbatim, and every
 * neighbourhood renders the glance and the table whole — with the file, and without it (a file that did not load).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {ROOT, load, readJSON, readBytes, sha256, hasPart} from './helpers.js';
import {decodeAround, glanceTiles, aroundGroups, venuesOf, sharedBy, lowLocated, levelOf, LEVEL_WORDS, aroundDistance, DISTANCES, pctFill} from '../js/around.js';
import {buildNeighborhood} from '../js/profile.js';
import {isBeyond} from '../js/model.js';
import {renderNeighborhood, highlightWords} from '../js/panel.js';
import {decodeProfile} from '../js/personas.js';

const raw = () => readJSON('data/around.json');
const around = () => decodeAround(raw());
const holes = /undefined|NaN|\[object Object\]|Infinity/;
const ctx = () => ({meta: load().model.meta, datasetCount: 16});
const midPct = (x, values) => (100 * (values.filter(v => v < x).length + 0.5 * values.filter(v => v === x).length)) / values.length;

test('the surroundings file pairs with the shipped inside counts, outlines and records', () => {
  const {meta} = raw();
  assert.equal(meta.schema, 'citymeter-commercialdistrict-around/1');
  assert.deepEqual(meta.ringsM, [400, 800]);
  assert.equal(meta.inside.sha256, sha256(readBytes('data/neighborhoods.json')), 'built from the data/neighborhoods.json it ships with');
  assert.equal(meta.outlines.sha256, sha256(readBytes('data/boundaries.geojson')), 'measured on the outlines the map draws');
  const {model} = load();
  for (const d of model.datasets) assert.equal(meta.sources[d.id].sha256, d.source.sha256, `${d.id}: the pinned file`);
});

test('every neighbourhood: a figure pair for every dataset in scope and none out of scope (never 0 for out of scope)', () => {
  const {model} = load();
  const {rows} = raw();
  assert.deepEqual(Object.keys(rows).sort(), model.rows.map(r => r.id).sort());
  let cells = 0;
  for (const r of model.rows) {
    const a = rows[r.id].a;
    assert.deepEqual(Object.keys(a).sort(), Object.keys(r.c).sort(), r.id);
    for (const [ds, v] of Object.entries(a)) {
      cells++;
      assert.equal(v.length, 2, `${r.id} ${ds}: [r400, r800], no total`);
      assert.ok(v.every(Number.isInteger), `${r.id} ${ds}`);
      assert.ok(v[0] >= 0 && v[0] <= v[1], `${r.id} ${ds}: the 800 m figure holds the 400 m one`);
    }
  }
  assert.equal(cells, 34817); // 0.25.0: every set counted again from the demos, chain restaurants a set of their own, restaurants only where their map reaches (30,478 in 0.24.0); 0.24.0: 46 neighbourhoods along commercial streets and at places people name (29,632 in 0.23.0); 0.23.0: 69 neighbourhoods admitted where business gathers (28,338 in 0.22.0); 0.10.3: the review's r28, 907 outlines (44 of the 66 proposals the owner admitted, PR #69, 10 of the 16 cases) (26473 in 0.10.2); 0.10.2: the review's r25, 855 outlines (12 outlines along trading streets opened in r24–r25) (26034 in 0.10.1); 0.10.1: the review's r22, 843 outlines (119 single-market outlines widened along their streets, 24 held codes drawn), 26,034; 0.10.0: 0.10.0: the review's r11, 819 outlines (8 new codes for the owner's areas, 2 held codes drawn, 2 merged into new ones), cinemas placed 293 — 25,125; 0.9.1: 811 outlines, cinemas placed 237 (in scope in 63 provinces) — 24,119; 0.9.0: cinema gains points (0 → 4) and so a scope in 131 outlines, nail a province (12 more) — 20,784; 0.8.0: 718 outlines × the 38 datasets in their provinces (20,641; 19,923 with 37 · 6,478 for 534 × 16 in 0.7.8; 5,747 for the 469 of 0.6.1; 5,533 for the 451 of 0.5.0; 4,806 for the 395 of 0.4.0)
  assert.ok(!/"total"|"sum"/i.test(JSON.stringify(rows)), 'no total or sum anywhere');
});

test('Siam: the figures around, the centres inside and near (joined by id), its glance', () => {
  const {model} = load();
  const A = around(), siam = model.rows.find(r => r.name === 'สยาม');
  const a = A.rows.get(siam.id).a;
  // (0.25.0) two hotels of the block stand in their own buildings now; 92 places moved from the map of restaurants to the register of chains
  assert.deepEqual(a.hotel, [27, 114]);
  assert.deepEqual(a.restaurant, [50, 242]);
  assert.deepEqual(a.school, [4, 14]);
  const inside = venuesOf(siam, A, 'in');
  assert.deepEqual(inside.inside.map(v => v.name).sort(), ['สยามดิสคัฟเวอรี่', 'สยามพารากอน', 'สยามสแควร์', 'สยามเซ็นเตอร์', 'เอ็ม บี เค เซ็นเตอร์'].sort());
  assert.equal(inside.near.length, 0, 'inside reads no centre around');
  const near400 = venuesOf(siam, A, '400').near;
  assert.ok(near400.length > 0 && near400.every(v => v.m <= 400));
  assert.ok(venuesOf(siam, A, '800').near.length >= near400.length);
  const tiles = glanceTiles(siam, model, A);
  assert.deepEqual(tiles.map(t => t.id), ['residents', 'students', 'rooms', 'centers']);
  assert.equal(tiles[0].state, 'not_yet');
  assert.equal(tiles[1].state, 'measured_zero');
  assert.equal(tiles[1].star, true, 'the school dataset has points for 81% of its records');
  assert.equal(tiles[1].level, null);
  assert.equal(tiles[2].value, 2139);   // 1,261 in 0.24.0: two hotels of 455 and 423 rooms joined
  assert.equal(tiles[2].level, 5);
  assert.equal(tiles[3].value, 5);
});

test('levels: the rule of «รอบศูนย์นี้» verbatim, mid-rank percentiles among the frozen reference set', () => {
  const contracts = readJSON('handoff/around/contracts.json');
  const src = readFileSync(join(ROOT, 'js/around.js'), 'utf8').split('\n');
  assert.ok(src.includes(contracts.glance.levelRule.levelOf), 'levelOf is the line of montri-th/shoppingcenter js/venue-locale.js');
  assert.ok(src.includes(contracts.glance.levelRule.levelWords), 'LEVEL_WORDS likewise');
  assert.equal(levelOf(0.5, 1), 1); assert.equal(levelOf(19.9, 3), 1); assert.equal(levelOf(20, 3), 2); assert.equal(levelOf(99.9, 3), 5); assert.equal(levelOf(50, 0), 0);
  assert.equal(LEVEL_WORDS[0][0], 'ไม่พบ');
  const {model} = load();
  const {meta, rows} = raw();
  // D-8: the reference set of 0.4.0 stays (395 outlines, in order); the commercial screen's outlines of 0.5.0 take a level
  // against it without joining it
  const ref = model.rows.filter(r => !['screen', 'review', 'gathering'].includes(r.kind));   // (0.23.0) nor do the ones admitted where business gathers · (0.8.0) the review's outlines join after the set, as the screen's did
  const codes = ref.map(r => r.id).join('\n');
  assert.equal(meta.referenceSet.n, 395);
  assert.equal(meta.referenceSet.id, 'commercialdistrict-0.4.0-outlined');
  assert.equal(meta.referenceSet.codesSha256, sha256(Buffer.from(codes, 'utf8')), 'the reference set is the outlined neighbourhoods of 0.4.0, in order');
  const roomOf = r => (!('hotel' in r.c) ? null : !r.c.hotel ? 0 : r.m?.hotel ? r.m.hotel[0] : null);
  const centerOf = r => ('shoppingcenter' in r.c ? r.c.shoppingcenter : null);
  const rooms = model.rows.map(roomOf), centers = model.rows.map(centerOf);
  const uRooms = ref.map(roomOf).filter(v => v != null), uCenters = ref.map(centerOf).filter(v => v != null);
  assert.equal(meta.glance.universe.rooms.n, uRooms.length);
  assert.equal(meta.glance.universe.centers.n, uCenters.length);
  assert.equal(meta.glance.universe.students.ranked, false, 'the school dataset is never ranked here (D-4)');
  model.rows.forEach((r, i) => {
    const g = rows[r.id].g || {};
    // the stored percentile is the exact mid-rank to 6 decimals, and the level and colour the page reads are the exact
    // ones (0.4.0 review: a rounding to 0.1 had moved 39.975 to 40.0, one level up)
    const same = (stored, value, all, label) => {
      const exact = midPct(value, all);
      assert.ok(Math.abs(stored - exact) < 5e-7, label);
      assert.equal(levelOf(stored, value), levelOf(exact, value), `${label}: level`);
      assert.equal(pctFill(stored), pctFill(exact), `${label}: colour`);
    };
    if (rooms[i] == null) assert.ok(!('rooms' in g), r.id); else same(g.rooms, rooms[i], uRooms, `${r.id} rooms`);
    if (centers[i] == null) assert.ok(!('centers' in g), r.id); else same(g.centers, centers[i], uCenters, `${r.id} centers`);
    assert.ok(!('students' in g), r.id);
  });
});

test('datasets with points for under 90% of their records are starred, never ranked or levelled in the new layer (D-4)', () => {
  const {model} = load();
  const low = model.datasets.filter(lowLocated).map(d => d.id).sort();
  // (0.8.0) the registry's research datasets whose masters place under 90 % of their records join the seven of 0.4.0;
  // (0.25.0) counted from the demos: apparel, banks, optical shops and sport reach 90 %, chains, furniture and universities do not
  assert.deepEqual(low, ['arts', 'beauty', 'car', 'chain', 'cinema', 'clinic', 'factory', 'fitness', 'furniture', 'gold', 'hobby', 'hospital', 'industrialestate', 'massage', 'nail', 'office', 'pet', 'pharmacy', 'playground', 'salon', 'school', 'university']);
  assert.deepEqual(raw().meta.lowLocated.datasets, low);
  const A = around();
  for (const r of model.rows.slice(0, 60)) {
    const html = renderNeighborhood(buildNeighborhood(model, r), model, {ctx: ctx(), around: A});
    const table = html.slice(html.indexOf('class="around-table"'), html.indexOf('</table>'));
    for (const id of low) {
      const row = table.slice(table.indexOf(`id="around-${id}"`), table.indexOf('</tr>', table.indexOf(`id="around-${id}"`)));
      assert.ok(!/(แน่น|มาก)อันดับ/.test(row), `${r.id} ${id}: no rank`);
      if ((r.c[id] ?? null) !== null) assert.match(row, /<sup aria-hidden="true">\*<\/sup>/, `${r.id} ${id}: starred`);
    }
  }
});

test('centres with a «รอบศูนย์นี้» page: one outline at most, near ones sorted within 800 m, every id named', () => {
  const A = raw();
  const seen = new Map();
  for (const [id, x] of Object.entries(A.rows)) {
    if (!x.v) continue;
    for (const v of x.v.in) { assert.ok(!seen.has(v), `${v} inside two outlines`); seen.set(v, id); assert.ok(A.venues[v]?.[0], v); }
    let last = -1;
    for (const [v, m] of x.v.near) { assert.ok(Number.isInteger(m) && m >= 0 && m <= 800, `${id} ${v}`); assert.ok(m >= last); last = m; assert.ok(A.venues[v]?.[0], v); assert.ok(!x.v.in.includes(v)); }
  }
  for (const [v, b] of Object.entries(A.byVenue)) if (b.in) assert.equal(seen.get(v), b.in, v);
  // a centre is inside an outline only when the data build counted it there, or when the pinned Shopping Center file has
  // no point for it (meta.venues.notInPinnedFile): so the inside and the around never hold the same centre
  const notPinned = new Set(A.meta.venues.notInPinnedFile);
  for (const [v, id] of seen) {
    const keys = new Set(readJSON(`data/records/${id}.json`).rows.map(rec => String(rec[4])));
    assert.ok(keys.has(v) || notPinned.has(v), `${v} listed inside ${id} but not counted there`);
  }
  assert.equal(seen.size, 262); // 0.25.0: every set counted again from the demos (252 in 0.24.0); 0.24.0: 46 neighbourhoods along commercial streets and at places people name: 14 centres inside them (238 in 0.23.0); 0.23.0: 69 neighbourhoods admitted where business gathers: 36 centres inside them (202 in 0.22.0); 0.10.3: the review's r28: 3 more centres with a «รอบศูนย์นี้» page inside an outline (199 in 0.10.2); 0.10.1: the review's r22, 843 outlines (119 single-market outlines widened along their streets, 24 held codes drawn); 0.10.0: 193 — 0.10.0: the review's r11, 819 outlines (8 new codes for the owner's areas, 2 held codes drawn, 2 merged into new ones); 0.9.1: 811 outlines (185 in 0.8.0); 0.8.0: 718 outlines (181 for 534 in 0.7.8, 180 in 0.6.1, 176 in 0.5.0, 166 in 0.4.0)
  // 0.7.5: across a river through the crossings — บางพลัด no longer has ศูนย์การค้าสุพรีม and ไฮมอลล์ สามเสน (across the
  // Chao Phraya) within 800 m; 363 in a straight line (0.6.1), 361 in 0.5.0, 356 in 0.4.0
  assert.equal(Object.values(A.rows).reduce((s, x) => s + (x.v?.near.length || 0), 0), 856); // 0.25.0: every set counted again from the demos (806 in 0.24.0); 0.24.0: the 46 (784 in 0.23.0); 0.23.0: 69 neighbourhoods admitted where business gathers (698 in 0.22.0); 0.10.3: the review's r28, 907 outlines (44 of the 66 proposals the owner admitted, PR #69, 10 of the 16 cases) (582 in 0.10.2); 0.10.2: the review's r25, 855 outlines (12 outlines along trading streets opened in r24–r25) (572 in 0.10.1); 0.10.1: the review's r22, 843 outlines (119 single-market outlines widened along their streets, 24 held codes drawn) (510 in 0.10.0); 0.10.0: the review's r11, 819 outlines (8 new codes for the owner's areas, 2 held codes drawn, 2 merged into new ones) — most in Bangkok's new outlines (สุขุมวิท 24–26 11, สี่พระยา 7, สุรวงศ์ 6) — and the Shopping Center demo's 1c15945, 505 centres (441 in 0.9.1); 0.9.1: 811 outlines, without ferries (D-19; 449 with them; 429 in 0.8.0); 0.8.0: 718 outlines (363 for 534 in 0.7.8, 361 for the 469 of 0.7.5)
  assert.equal(A.meta.venues.n, 522); // 0.25.0: the centres of the January registry that are open (505 in 0.24.0); 0.10.0: the Shopping Center demo's 1c15945 (492 at 3711e6e)
});

test('the lines of the map: one file per neighbourhood, 400 m inside 800 m, both round the outline', () => {
  const {model} = load();
  const box = g => { let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity; const walk = c => { if (typeof c[0] === 'number') { w = Math.min(w, c[0]); e = Math.max(e, c[0]); s = Math.min(s, c[1]); n = Math.max(n, c[1]); } else c.forEach(walk); }; walk(g.coordinates); return [w, s, e, n]; };
  // (0.10.0) the rings are the buffer of the drawn (display) outline, so they are measured from its box: the row's bbox is
  // the counting outline's, which the display copy may move by a few metres (เซนต์หลุยส์ 12 m on its west edge)
  const drawn = new Map(readJSON('data/boundaries.geojson').features.map(f => [f.properties.id, box(f.geometry)]));
  for (const r of model.rows) {
    const path = `data/rings/${r.id}.json`;
    const rb = drawn.get(r.id);
    assert.ok(hasPart(path), path);
    const f = readJSON(path);
    assert.equal(f.id, r.id);
    const b4 = box(f.rings['400']), b8 = box(f.rings['800']);
    assert.ok(['Polygon', 'MultiPolygon'].includes(f.rings['400'].type) && ['Polygon', 'MultiPolygon'].includes(f.rings['800'].type), r.id);
    const kx = 111320 * Math.cos((r.ref[1] * Math.PI) / 180), ky = 110574;
    // about 400 m beyond the outline's box on every side (the buffer of the drawn outline), and the 800 m line beyond it
    assert.ok(Math.abs((rb[0] - b4[0]) * kx - 400) < 12 && Math.abs((b4[2] - rb[2]) * kx - 400) < 12, `${r.id} 400 m east-west`);
    assert.ok(Math.abs((rb[1] - b4[1]) * ky - 400) < 12 && Math.abs((b4[3] - rb[3]) * ky - 400) < 12, `${r.id} 400 m north-south`);
    assert.ok(b8[0] < b4[0] && b8[1] < b4[1] && b8[2] > b4[2] && b8[3] > b4[3], `${r.id}: 800 m outside 400 m`);
  }
});

test('ties: a count highlight says how many neighbourhoods share its rank (0.25.0: 1,060 of 1,260 have at least 3)', () => {
  const {model} = load();
  // the file's own highlights (hlBuild); since 0.6.0 the page draws them again without the starred datasets (D-V2)
  let count = 0, three = 0;
  for (const r of model.rows) for (const h of r.hlBuild || []) if (h.k === 'count') { count++; if (sharedBy(model, r, h) >= 3) three++; }
  assert.equal(count, 1260); // 0.25.0: every set counted again from the demos (1,081 in 0.24.0); 0.24.0: 46 neighbourhoods along commercial streets and at places people name (1,022 in 0.23.0); 0.23.0: 69 neighbourhoods admitted where business gathers (915 in 0.22.0); 0.10.3: the review's r28, 907 outlines (44 of the 66 proposals the owner admitted, PR #69, 10 of the 16 cases) (858 in 0.10.2); 0.10.2: the review's r25, 855 outlines (12 outlines along trading streets opened in r24–r25) (855 in 0.10.1); 0.10.1: the review's r22, 843 outlines (119 single-market outlines widened along their streets, 24 held codes drawn) (823 in 0.10.0); 0.10.0: the review's r11, 819 outlines (8 new codes for the owner's areas, 2 held codes drawn, 2 merged into new ones) (810 in 0.9.1); 0.9.1: 811 outlines (748 in 0.8.2); 0.8.2: ตลาดโรงเกลือ back on the owner's rule outline, 5,626 ไร่ (745 in 0.8.0); 0.8.0: 718 outlines, 38 datasets (places of worship joined: 721 with 37) (558 for 534 in 0.7.8, 467 for the 469 of 0.6.1, 437 in 0.5.0 and 0.6.0, 390 in 0.4.0)
  assert.equal(three, 1060); // 0.25.0: every set counted again from the demos (906 in 0.24.0); 0.24.0: the 46 (848 in 0.23.0); 0.23.0: 69 neighbourhoods admitted where business gathers (746 in 0.22.0); 0.10.3: the review's r28, 907 outlines (44 of the 66 proposals the owner admitted, PR #69, 10 of the 16 cases) (690 in 0.10.2); 0.10.2: the review's r25, 855 outlines (12 outlines along trading streets opened in r24–r25) (687 in 0.10.1); 0.10.1: the review's r22, 843 outlines (119 single-market outlines widened along their streets, 24 held codes drawn) (662 in 0.10.0); 0.10.0: the review's r11, 819 outlines (8 new codes for the owner's areas, 2 held codes drawn, 2 merged into new ones) (644 in 0.9.1); 0.9.1: 811 outlines (584 in 0.8.2); 0.8.2 (581 in 0.8.0); 0.8.0 (563 with 37 datasets; 454 in 0.7.8, 363 in 0.6.1, 336 in 0.5.0 and 0.6.0, 289 in 0.4.0)
  // (0.8.0) สยาม's four now include furniture; the first neighbourhood whose file keeps a fitness count highlight stands in
  const siam = model.rows.find(r => (r.hlBuild || []).some(h => h.d === 'fitness' && h.k === 'count' && h.v > 1 && sharedBy(model, r, h) > 1)), fit = siam.hlBuild.find(h => h.d === 'fitness');
  assert.ok(!siam.hl.some(h => h.d === 'fitness'), 'fitness, a starred dataset, is no highlight on the page (D-V2)');
  const t = sharedBy(model, siam, fit);
  assert.ok(t > 1);
  const w = highlightWords(fit, model.dsById.get('fitness'), siam, 3, t);
  assert.equal(w.value, `มากอันดับ ${fit.v} ร่วม ${t} ย่าน`);
  assert.equal(highlightWords(fit, model.dsById.get('fitness'), siam).value, `มากอันดับ ${fit.v}`, 'without the count, the old words');
});

test('every neighbourhood renders «ใครอยู่ตรงนี้» and «ขอบเดินถึง» whole, with the file and without it', () => {
  const {model} = load();
  const A = around();
  for (const r of model.rows) {
    const d = buildNeighborhood(model, r);
    for (const [a, distance] of [[A, 'in'], [A, '400'], [A, '800'], [null, 'in']]) {
      const html = renderNeighborhood(d, model, {ctx: ctx(), around: a, distance});
      assert.ok(!holes.test(html), `${r.id} ${distance} ${a ? '' : 'no file'}`);
      // 0.7.0: the glance gave way to «ใครอยู่ตรงนี้» (D-12); without its file the section says it is loading, never a 0
      assert.equal((html.match(/id="nb-people"/g) || []).length, 1, r.id);
      assert.match(html, /class="people-wait">กำลังโหลดตัวเลขคน…/, r.id);
      assert.ok(!/class="glance-tile /.test(html), r.id);
      assert.equal((html.match(/class="around-ds"/g) || []).length, model.datasets.length, r.id);
      assert.match(html, new RegExp(`data-around="${distance}"`));
      if (a) assert.match(html, /data-value="in" aria-pressed="(true|false)"/);
      // one row group per pillar (each pillar header heads its own rows)
      assert.equal((html.match(/<tbody><tr class="pillar-row">/g) || []).length, 3, r.id);
      // out of scope: the dash and the scope words, never 0
      // (0.23.0) and a dataset not counted yet says that, never that the province has none
      for (const ds of model.datasets) if (!(ds.id in r.c)) assert.match(html, new RegExp(`id="around-${ds.id}"[\\s\\S]*?— ${r.later?.includes(ds.id) ? 'ยังไม่ได้นับ' : isBeyond(r, ds) ? 'แผนที่ของชุดนี้ยังไปไม่ถึงที่นี่' : 'นอกขอบเขตข้อมูล'}`), `${r.id} ${ds.id}`);
      // the section ends with its own provenance line: dataset · source · date · boundary · method
      const section = html.slice(html.indexOf('id="nb-around"'));
      for (const part of ['dataset', 'source', 'date', 'boundary']) assert.match(section, new RegExp(`data-prov="${part}"`), `${r.id} ${part}`);
      if (!a) {
        // without the file: no switch, no column around, no version or build date in the provenance line
        assert.ok(!/data-action="set-around"/.test(html) && !/col-400|col-800/.test(section), r.id);
        assert.ok(!/ขอบเดินถึง รุ่น/.test(section), r.id);
      } else {
        assert.equal((section.match(/class="num col-400/g) || []).length, 1 + Object.keys(r.c).length, `${r.id}: a 400 m cell for every dataset in scope`);
      }
    }
  }
});

test('the reading of the address: in · 400 · 800, anything else reads inside', () => {
  assert.deepEqual(DISTANCES, ['in', '400', '800']);
  for (const v of ['400', '800', 'in']) assert.equal(aroundDistance(v), v);
  for (const v of ['', '500', null, undefined, '1000']) assert.equal(aroundDistance(v), 'in');
  const app = readFileSync(join(ROOT, 'js/app.js'), 'utf8');
  assert.match(app, /filters: \['search', 'neighborhood', 'show', 'kind', 'around', 'reach', 'map'\]/, 'f.around (0.7.0: and f.reach, f.map) in the shared grammar');
  assert.match(app, /if \(state\.nb && state\.distance !== 'in'\) p\.set\('around', state\.distance\);/, 'inside is never written');
});

test('handoff/around: the plan byte for byte, what the owner asked for in short, the invariants as the brief holds them', () => {
  assert.equal(sha256(readBytes('handoff/around/plan.json')), '02d584aff1dd789c92bb96765610ae215dfef29b83cbccbef75c50a0b23b5ac9');
  const dec = readJSON('handoff/around/decisions.json');
  assert.equal(dec.ownerAsked[0].gist, 'ปรับเดโมตามข้อเสนอ');
  assert.deepEqual(dec.decisions.slice(0, 11).map(d => [d.id, d.status, d.decision]), ['D-1', 'D-2', 'D-3', 'D-4', 'D-5', 'D-6', 'D-7', 'D-8', 'D-9', 'D-10', 'D-11'].map(id => [id, 'decided', 'ก']));
  assert.ok(dec.ownerAsked.some(w => w.gist === 'เห็นชอบให้ดำเนินการตามข้อเสนอ'), 'D-10 and D-11 (2026-11-25 23:01)');
  // 0.7.0 (2026-11-26 14:03–14:40): D-12 people figures, D-13 distances, D-14 the shared OSM file, D-15 business type and brand
  // 0.7.1 (2026-11-26 17:51): D-17 the roads, rail, water and the sea of the round maps, from the same OSM file
  // 0.7.5 (2026-11-27): D-18 ferries count as crossings, as the Shopping Center page counts them
  assert.deepEqual(dec.decisions.slice(11).map(d => [d.id, d.status]), [...['D-12', 'D-13', 'D-14', 'D-15'].map(id => [id, 'decided']), ['D-16', 'authorJudgement'], ['D-17', 'decided'], ['D-18', 'decided'], ['D-19', 'decided']]);
  // 0.9.0 (2026-11-29): D-19 ferries no longer count — recorded; its rebuild waits for the OpenStreetMap file of D-14
  assert.ok(dec.ownerAsked.some(w => /^exclude boats/.test(w.gist)), 'D-19 as the owner decided');
  assert.equal(dec.decisions.find(d => d.id === 'D-19').applied.release, null, 'not applied until the rivers are rebuilt');
  assert.ok(dec.ownerAsked.some(w => /บางกระเจ้า/.test(w.gist)), 'V7-09, the owner’s question of 07:09');
  assert.ok(dec.ownerAsked.some(w => w.gist === 'count boats as Shopping Center does'), 'D-18 as the owner decided');
  assert.equal(dec.decisions.find(d => d.id === 'D-13').applied?.release, '0.7.5');
  assert.ok(dec.ownerAsked.some(w => /^เพิ่มถนน ทะเล ทางน้ำ/.test(w.gist)), 'D-17 as the owner asked');
  assert.ok(dec.ownerAsked.some(w => /^retrieve the file/.test(w.gist)), 'where the file comes from');
  // D-16 is Claude's reading under the owner's 14:03 words until he checks it: it says so and names what it amends
  const d16 = dec.decisions.find(d => d.id === 'D-16');
  assert.ok(d16.delegatedToAuthor && /pending/.test(d16.ownerCheck) && /INV-01/.test(d16.amends));
  assert.ok(dec.ownerAsked.some(w => /^เลือก A/.test(w.gist)), 'D-12 as the owner decided');
  const inv = readJSON('handoff/around/contracts.json').invariants.items;
  assert.deepEqual(inv, readJSON('handoff/product-brief.json').invariants);
});

test('a neighbourhood with no highlight says what there is in words (0.9.0: the head’s price level and people, the figures’ tiles; no icon key)', () => {
  const {model} = load();
  const A = around();
  const profile = decodeProfile(readJSON('data/profile.json'));
  const thin = model.rows.filter(r => !(r.hl || []).length);
  assert.equal(thin.length, 363); // 0.25.0: every set counted again from the demos (393 in 0.24.0); 0.24.0: 46 neighbourhoods along commercial streets and at places people name (389 in 0.23.0); 0.23.0: 69 neighbourhoods admitted where business gathers (382 in 0.22.0); 0.10.3: the review's r28, 907 outlines (44 of the 66 proposals the owner admitted, PR #69, 10 of the 16 cases) (374 in 0.10.2); 0.10.2: the review's r25, 855 outlines (12 outlines along trading streets opened in r24–r25) (367 in 0.10.1); 0.10.1: the review's r22, 843 outlines (119 single-market outlines widened along their streets, 24 held codes drawn), 80 trading sites (396 in 0.10.0); 0.10.0: the review's r11, 819 outlines (8 new codes for the owner's areas, 2 held codes drawn, 2 merged into new ones), 135 trading sites (397 in 0.9.1); 0.9.1: 811 outlines, 137 trading sites (347 in 0.8.2); 0.8.2: ตลาดโรงเกลือ back on the owner's rule outline (348 in 0.8.0); 0.8.0 (350 before places of worship joined): 718 outlines, of which 124 are trading sites without peers (205 for 534 in 0.7.8) (198 for the 469 of 0.6.1, 196 in 0.6.0), D-V2: highlights only on datasets with points for ≥ 90 % (183 with every dataset in 0.5.0)
  for (const r of thin) {
    const html = renderNeighborhood(buildNeighborhood(model, r), model, {ctx: ctx(), around: A, profile});
    const head = html.slice(0, html.indexOf('</section>'));
    assert.ok(!/fp-key|fp-cell/.test(head), `${r.id}: no icon key`);
    assert.match(head, /<p class="pl-line[^"]*">/, `${r.id}: the price level, or why there is none`);
    const tiles = html.slice(html.indexOf('<section class="metrics compact"'), html.indexOf('</section>', html.indexOf('<section class="metrics compact"')));
    const n = Object.values(r.c).filter(v => v > 0).length;
    assert.ok(tiles.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').includes(`${n.toLocaleString('th-TH')} ชุดที่มีในย่าน`), `${r.id}: the datasets present, in the tiles`);
    assert.ok(!/aha-copy|ยังไม่มีชุดข้อมูลไหนเด่นเกินเกณฑ์/.test(head), r.id);
  }
});
