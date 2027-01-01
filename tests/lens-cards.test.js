/**
 * (0.19.0 · VP-07) «โอกาส อุปสรรค ความเสี่ยง»: data/lens-cards.json and js/lens-cards.js.
 * The file is rebuilt only by scripts/build-lens-cards.mjs; a card is one fact of one CityMETER dataset (this page's, or a
 * sibling demo's through data/nearby-proxies.json), filed by a fixed rule — no score, no gradient, no data colour
 * (Location Intelligence Profile for LDS 0.9.7, li.opportunity, li.threat).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {LENS_CARDS_SCHEMA, validLensCards, lensCardsHTML, lensCardsOf, lensCardText} from '../js/lens-cards.js';
import {decodeData, setProvinces} from '../js/model.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const doc = JSON.parse(read('data/lens-cards.json'));
const rules = Object.fromEntries(doc.rules.map(r => [r.id, r]));
const THAI = /[\u0E00-\u0E7F]/;
const ADMIN = path.resolve(ROOT, '../administrativearea');
const sideBySide = fs.existsSync(path.join(ADMIN, 'data/context/province-figures.json')) && fs.existsSync(path.join(ADMIN, 'data/lens-cards.json'));

test('the file is a fresh build of the data it reads', {skip: sideBySide ? false : 'Administrative Area is not checked out beside this repository'}, () => {
  const out = execFileSync('node', ['scripts/build-lens-cards.mjs', '--admin', ADMIN, '--check'], {cwd: ROOT, encoding: 'utf8'});
  assert.match(out, /same/);
});

test('the near-place file is a fresh build of the siblings’ files', {skip: fs.existsSync(path.resolve(ROOT, '../family/road/data/road.json')) && sideBySide ? false : 'the sibling demos are not checked out beside this repository'}, () => {
  const out = execFileSync('node', ['scripts/build-nearby-proxies.mjs', '--family', path.resolve(ROOT, '../family'), '--admin', ADMIN, '--check'], {cwd: ROOT, encoding: 'utf8'});
  assert.match(out, /same/);
});

test('contract: lenses, rules with both languages, and cards that fit their rule', () => {
  assert.equal(doc.schema, LENS_CARDS_SCHEMA);
  assert.ok(validLensCards(doc));
  assert.equal(doc.target, 'neighbourhood');
  assert.deepEqual(doc.lenses.map(l => [l.id, l.profile, l.cue, l.shape]), [['opportunity', 'li.opportunity', 'OP', 'diamond'], ['obstacle', 'li.threat', 'TH', 'triangle'], ['risk', 'li.threat', 'TH', 'triangle']]);
  for (const r of doc.rules) {
    assert.ok(doc.lenses.some(l => l.id === r.lens), r.id);
    assert.ok(doc.states[r.state], `${r.id}: state`);
    for (const part of [r, r.basis, r.when, r.next]) {
      assert.ok(part?.th && part?.en, `${r.id}: both languages`);
      assert.ok(!THAI.test(part.en), `${r.id}: Thai in English — ${part.en.slice(0, 80)}`);
    }
    const slots = [...`${r.th}${r.en}${r.basis.th}${r.basis.en}${r.when.th}${r.when.en}`.matchAll(/\{(\d+)\}/g)].map(m => Number(m[1]));
    assert.ok(slots.every(i => i < r.args.length), `${r.id}: slot beyond its values`);
    if (r.args.includes('level')) assert.ok(r.cohort?.th && r.cohort?.en, `${r.id}: cohort`);
  }
  let cards = 0;
  for (const [id, list] of Object.entries(doc.places)) {
    for (const c of list) {
      const r = rules[c[0]];
      assert.ok(r, `${id}: ${c[0]}`);
      assert.equal(c.length - 1, r.args.length, `${id}: ${c[0]}`);
      r.args.forEach((t, i) => {
        if (t === 'label') assert.ok(doc.labels[c[i + 1]]?.th, `${id}: label ${c[i + 1]}`);
        else if (t === 'list') assert.ok(c[i + 1].length && c[i + 1].every(([k, v]) => doc.labels[k]?.th && Boolean(doc.labels[k].unit) === Boolean(doc.labels[k].unitEn) && Number.isFinite(v)), `${id}: list of ${c[0]}`);
        else assert.ok(Number.isFinite(c[i + 1]), `${id}: ${c[0]} value ${i}`);
      });
      cards++;
    }
  }
  assert.equal(cards, doc.counts.cards);
  assert.equal(Object.keys(doc.places).length, doc.counts.neighbourhoods);
  const text = read('data/lens-cards.json');
  assert.ok(!/docs\.google|drive\.google|spreadsheets\/d\//.test(text), 'no private link');
  assert.ok(!/score|คะแนนรวม|probab/i.test(JSON.stringify(doc.places)), 'cards carry no score');
});

test('every neighbourhood with its own file has an entry, and none else', () => {
  const rows = JSON.parse(read('data/neighborhoods.json')).rows;
  const set = rows.filter(r => fs.existsSync(path.join(ROOT, `data/hood/${r.id}.json`))).map(r => r.id).sort();
  assert.deepEqual(Object.keys(doc.places).sort(), set);
});

test('the fixed rule holds on every card', () => {
  // «เด่นเรื่อง» as the page's own model draws it (datasets with points for 90 % or more)
  setProvinces(JSON.parse(read('data/provinces.geojson')));
  const rows = Object.fromEntries(decodeData(JSON.parse(read('data/neighborhoods.json'))).rows.map(r => [r.id, r]));
  for (const [id, list] of Object.entries(doc.places)) {
    const has = k => list.some(c => c[0] === k);
    assert.ok(!(has('res-high') && has('res-low')), `${id}: residents both high and low`);
    assert.ok(!(has('dist-pop-up') && has('dist-pop-down')) && !(has('inres-up') && has('inres-down')), `${id}: both up and down`);
    assert.ok(list.filter(c => c[0].startsWith('top-')).length <= 3, `${id}: more than three highlights`);
    for (const c of list) {
      const k = c[0];
      if (['res-high', 'gst-high', 'com-high', 'ctr-high'].includes(k)) assert.ok(c[2] >= 80 && c[1] > 0, `${id}: ${k}`);
      if (k === 'res-low') assert.ok(c[2] < 20, `${id}: ${k}`);
      if (k.startsWith('top-')) {
        // what the page shows under «เด่นเรื่อง»: the same dataset, kind and count
        const d = c[1].replace(/^ds:/, ''), h = (rows[id].hl || []).find(x => x.d === d);
        assert.ok(h && h.p >= 0.9 && `top-${h.k}` === k, `${id}: ${k} ${d}`);
        assert.equal(c[2], rows[id].c[d], `${id}: ${k} count`);
      }
      if (k.startsWith('hist-') || k.startsWith('dist-')) { assert.ok(c[2] > 2, `${id}: ${k}`); assert.ok(/-up$/.test(k) ? c[5] > c[4] : c[5] < c[4], `${id}: ${k} direction`); }
      if (k === 'price-high') assert.ok(c[1] >= 80, `${id}: ${k}`);
      if (k === 'price-low') assert.ok(c[1] < 20, `${id}: ${k}`);
      if (k === 'rail-near') assert.ok(c[1] >= 1 && c[2] <= c[1], `${id}: ${k}`);
      if (k === 'road-high' || k === 'junction-high') assert.ok(c[1].length <= 3 && c[1].every(([, v]) => v >= 30000), `${id}: ${k}`);
      if (k === 'road-up' || k === 'biz-up' || k === 'biz-closed') assert.ok(c[2] > 2 && c[4] > c[3], `${id}: ${k}`);
      if (k === 'road-down' || k === 'biz-down') assert.ok(c[2] > 2 && c[4] < c[3], `${id}: ${k}`);
      if (k === 'biz-dense') assert.ok(c[4] >= 80, `${id}: ${k}`);
      if (k === 'peers-few') assert.ok(c[2].length <= 3 && c[2].every(([, n, low, high]) => n < low && low <= high), `${id}: ${k}`);
      if (k === 'peers-many') assert.ok(c[2].length <= 3 && c[2].every(([, n, low, high]) => n > high && low <= high), `${id}: ${k}`);
      if (k.startsWith('ahead-')) { const [, , pct, now, mid, low, high] = c; assert.ok(pct > 2 && low <= mid && mid <= high && (/-up$/.test(k) ? low > now * 0.995 : high < now * 1.005), `${id}: ${k}`); }
      if (k === 'biz-thin') assert.ok(c[4] < 20, `${id}: ${k}`);
      if (k === 'flood-seen') assert.ok((c[2] >= 5 || c[4] >= 25) && c[2] <= 14, `${id}: ${k}`);
      if (k === 'inc-up') assert.ok(c[5] > c[3] && c[5] > 1.02 * c[4], `${id}: ${k}`);
      if (k === 'inc-down') assert.ok(c[5] < 0.98 * c[3] && c[5] < 0.98 * c[4], `${id}: ${k}`);
      if (k === 'tight') assert.ok(c[2] === Math.round(100 * c[3] / c[4]) && c[5] >= 1 && c[5] <= 7, `${id}: ${k}`);
      if (k === 'drive-high' || k === 'drive-low') assert.ok(c[2] > 0 && c[2] <= 100, `${id}: ${k}`);
      if (k === 'one-way') assert.ok(c[3] - c[2] >= 10 && c[3] <= 100, `${id}: ${k}`);
      if (k.startsWith('inres-')) { assert.ok(c[1] > 2, `${id}: ${k}`); assert.ok(k === 'inres-up' ? c[4] > c[3] : c[4] < c[3], `${id}: ${k} direction`); }
    }
    const order = list.map(c => doc.lenses.findIndex(l => l.id === rules[c[0]].lens));
    assert.deepEqual(order, [...order].sort((x, y) => x - y), `${id}: order`);
  }
});

test('what the sibling demos say near a neighbourhood: named commits, real joins, and only counted traffic', () => {
  const near = JSON.parse(read('data/nearby-proxies.json'));
  assert.equal(near.schema, 'citymeter-nearby-proxies/1');
  assert.equal(near.target, 'neighbourhood');
  assert.equal(near.measuredFrom, 'outline');
  for (const [k, s] of Object.entries(near.sources)) { assert.match(s.commit, /^[0-9a-f]{40}$/, k); assert.match(s.sha256, /^[0-9a-f]{64}$/, k); }
  // a count names its road by record id: Rangsit–Future Park lies on Phahonyothin (Highway 1), Siam under the Orange Line
  assert.ok((near.places['CMN-TH-XE4EE678023']?.r || []).some(([i]) => near.roads[i].a === 'doh' && Number(near.roads[i].r) === 1 && near.roads[i].v > 100000), 'Highway 1 at Rangsit');
  assert.ok((near.places['CMN-TH-0001']?.t || []).some(([line]) => line === 'MRT_ORANGE_WEST'), 'the Orange Line at Siam');
  for (const [id, p] of Object.entries(near.places)) {
    assert.ok(doc.places[id], id);
    for (const [, m] of p.r || []) assert.ok(m <= near.reach.road, `${id}: a road out of reach`);
    for (const [, n, m] of p.t || []) assert.ok(n >= 1 && m <= near.reach.rail, `${id}: a station out of reach`);
    for (const [decree, verdict, m] of p.z || []) assert.ok(near.zones[decree]?.end >= near.builtOn && (verdict === 'in' || m <= near.reach.zone), `${id}: ${decree}`);
  }
  assert.match(rules['road-high'].basis.th, /เทียบกันไม่ได้/);
  assert.match(rules['road-high'].when.th, /ไม่ใช้ค่าประมาณ/);
  assert.match(rules.zone.basis.th, /ไม่ใช่แนวเขตตามกฎหมาย/);
  assert.equal(doc.states.projected.th, 'ประมาณการ');
  assert.match(rules['peers-few'].next.th, /ทะเบียนยังไม่ครบ/);
  assert.match(rules['peers-few'].when.th, /ทั้งเมื่อนับเป็นจำนวนและเมื่อหารด้วยคนในทะเบียน/);
  assert.match(rules['flood-seen'].next.th, /ไม่ใช่ระดับความเสี่ยงของทางการ/);
  // spending close to income is an obstacle, never spending power
  assert.equal(rules.tight.lens, 'obstacle');
  assert.match(rules.tight.next.th, /ไม่ใช่เงินออมหรือหนี้ของลูกค้าร้านใด/);
  assert.ok(!/ร้านอาหาร/.test(rules['peers-few'].when.th), 'a register without most provinces is never compared');
  for (const k of ['ahead-up', 'ahead-down', 'ahead-work-up', 'ahead-work-down']) assert.match(rules[k].basis.th, /8 ใน 10 ครั้งเมื่อทดสอบกับอดีต/);
});

/** How much of the 3 km circle can drive to the place: CityMETER Road Accessibility's own reading, the same words in the three demos. */
test('access by road: the top and the bottom fifth of the set, with the source and its terms on the card', () => {
  const near = JSON.parse(read('data/nearby-proxies.json')), v = Object.entries(near.places).filter(([, p]) => p.a).map(([id, p]) => [id, p.a]);
  assert.ok(v.length > 880, `${v.length} places read`);
  assert.equal(near.access.license, 'ODbL-1.0');
  for (const k of ['drive-high', 'drive-low', 'one-way']) {
    assert.equal(rules[k].state, 'modelled');
    assert.match(rules[k].basis.th, /OpenStreetMap contributors, ODbL/);
    assert.match(rules[k].basis.th, /ไม่ใช่เวลาเดินทาง/);
  }
  assert.equal(rules['drive-low'].lens, 'obstacle');
  const shares = v.map(([, a]) => a[0]).filter(x => x > 0).sort((a, b) => a - b);
  const level = x => (100 * (shares.filter(y => y < x).length + shares.filter(y => y === x).length / 2)) / shares.length;
  for (const [id, a] of v) {
    const has = k => (doc.places[id] || []).some(c => c[0] === k);
    // 0 says the source has no way for cars to come: a sentence of the demo, never a card
    assert.equal(has('drive-high'), a[0] > 0 && Math.round(level(a[0]) * 10) / 10 >= 80, id);
    assert.equal(has('drive-low'), a[0] > 0 && Math.round(level(a[0]) * 10) / 10 < 20, id);
  }
});

/** The three demos say one thing of one area: a neighbourhood's card and the page of the unit that holds it (Administrative Area) read alike. */
test('flooding, household income and spending read the same here and on Administrative Area’s page of the unit', {skip: sideBySide ? false : 'Administrative Area is not checked out beside this repository'}, async () => {
  const {areaCards, districtCode} = await import(pathToFileURL(path.join(ADMIN, 'js/area-cards.js')).href), own = JSON.parse(read('data/hood-districts.json')).map;
  const theirs = JSON.parse(fs.readFileSync(path.join(ADMIN, 'data/lens-cards.json'), 'utf8')), units = JSON.parse(read('data/admin-units.json'));
  const pick = (list, id) => list.find(c => c[0] === id);
  let read_ = 0, border = 0;
  for (const [id, list] of Object.entries(doc.places)) {
    const unit = units.units[units.hoods[id]]?.[0];
    if (!unit) continue;
    // a neighbourhood on a border can stand in a district other than the one its unit is registered in: each names its own
    const [province, kind, code] = unit.split('/');
    if (own[id] !== `${province}/D/${districtCode(kind, code)}`) { border++; continue; }
    const there = areaCards(theirs, unit);
    for (const k of ['flood-seen', 'inc-up', 'inc-down', 'tight']) {
      const a = pick(list, k), b = pick(there, k);
      assert.equal(Boolean(a), Boolean(b), `${id}: ${k}`);
      if (a) { assert.deepEqual(a.slice(2), b.slice(2), `${id}: ${k}`); read_++; }
    }
  }
  assert.ok(read_ > 100 && border < 50, `${read_} cards compared, ${border} on a border`);
});

test('a card equals the published record: สยาม', () => {
  const id = 'CMN-TH-0001';
  const hood = JSON.parse(read(`data/hood/${id}.json`));
  const s = hood.people.s['1000'], p = hood.people.p['1000'];
  const about = x => { const k = x >= 10000 ? 1000 : x >= 1000 ? 100 : 10; return Math.round(x / k) * k; };
  const res = doc.places[id].find(c => c[0] === 'res-high');
  assert.deepEqual(res.slice(1), [about(s.res), Math.round(p.res * 10) / 10]);
  const ctr = doc.places[id].find(c => c[0] === 'ctr-high');
  assert.deepEqual(ctr.slice(1), [s.n.shoppingcenter, Math.round(p.ctr * 10) / 10]);
  assert.match(lensCardText(doc, res, 'th'), /^คนอยู่ในย่านและไม่เกิน 1 กม\. จากขอบย่าน ราว [\d,]+ คน · ระดับเทียบ \d+\/100 ใน 395 ย่านชุดอ้างอิง$/);
});

test('the block: three lenses, facts on the face, the basis under each card, no colour and no score', () => {
  const busy = Object.entries(doc.places).sort((a, b) => b[1].length - a[1].length)[0][0];
  const none = Object.entries(doc.places).find(([, list]) => !list.length)?.[0];
  for (const id of ['CMN-TH-0001', 'CMN-TH-XE4EE678023', busy, none].filter(Boolean)) {
    for (const lang of ['th', 'en']) {
      const html = lensCardsHTML(doc, id, {lang});
      assert.match(html, /^<section class="panel-section lens-block" id="lens-block">/);
      assert.equal((html.match(/class="lens-list"/g) || []).length, 3, `${id} ${lang}`);
      assert.equal((html.match(/<details class="lens-card"/g) || []).length, doc.places[id].length, `${id} ${lang}`);
      assert.ok(!/undefined|NaN|\{\d+\}/.test(html), `${id} ${lang}: an empty slot`);
      assert.ok(!/style=|#[0-9a-f]{6}|gradient/i.test(html), `${id} ${lang}: a colour in the block`);
      for (const group of lensCardsOf(doc, id)) {
        const part = html.split(`data-lens="${group.lens.id}"`)[1].split('class="lens-list"')[0];
        const face = part.split('<details class="lens-more"')[0];
        assert.ok((face.match(/<details class="lens-card"/g) || []).length <= 3, `${id} ${lang}: more than three on the face`);
        if (!group.cards.length) assert.match(part, lang === 'en' ? /none met the rule/ : /ยังไม่พบข้อที่เข้าเกณฑ์/);
      }
      if (lang === 'en') {
        const bare = html.replace(/<span lang="th" translate="no">[^<]*<\/span>/g, '');
        assert.ok(!THAI.test(bare), `${id}: Thai outside lang="th" — ${(bare.match(/[^<>]*[\u0E00-\u0E7F][^<>]*/) || [''])[0].slice(0, 60)}`);
      }
    }
  }
  assert.equal(lensCardsHTML(doc, 'no-such-place', {lang: 'th'}), '');
});

test('the page: the block opens the neighbourhood’s context, and its file is optional', () => {
  const app = read('js/app.js');
  assert.match(app, /import \{LENS_CARDS_FILE, validLensCards, lensCardsHTML\} from '\.\/lens-cards\.js';/);
  assert.match(app, /\{contextHTML: lensHTML\(r\) \+ placesHTML\(r\.id\) \+ adminHTML\(r\) \+ provinceHTML\(r\.province\) \+ contextHTML\(hoodAt\(r\)\),/);
  assert.match(app, /'lens-cards': \[/);
  assert.match(app, /partial\('lens-cards'\)/);
  assert.match(read('styles.css'), /\.lens-card > summary \{ min-height: 44px;/);
});

test('the cards keep a name of their own beside the data set that colours the outlines (0.19.1)', () => {
  // 0.19.0 put the cards' file into `state.lens`, the chosen data set: the address read m=[object Object], and the block
  // disappeared as soon as a reader coloured the outlines.
  const app = read('js/app.js');
  assert.match(app, /lensCards: \{doc: null, state: 'idle'\},/);
  assert.match(app, /const s = state\.lensCards;/);
  const writes = [...app.matchAll(/state\.lens\s*=(?!=)\s*([^;\n]+)/g)].map(m => m[1].trim());
  assert.deepEqual(writes, ["state.model.dsById.has(id) ? id : ''", "state.model.dsById.has(p.get('metric')) ? p.get('metric') : ''"], 'state.lens only ever holds the id of a data set, or nothing');
});

test('what a neighbourhood leans on: one centre, a big shop that went, visitors — each from its own file, never added up (0.25.0)', {skip: fs.existsSync(path.join(ADMIN, 'data/market/coming.json')) ? false : 'Administrative Area is not checked out beside this repository'}, () => {
  const admin = f => JSON.parse(fs.readFileSync(path.join(ADMIN, f), 'utf8')), rows = JSON.parse(read('data/neighborhoods.json')).rows, coming = admin('data/market/coming.json').rows, figures = admin('data/context/province-figures.json');
  const visits = Object.fromEntries(Object.entries(admin('data/trend/visitors-year.json').areas).map(([c, v]) => [c, Object.fromEntries(v.map(p => [p[0], p[1]]))]));
  const swings = (cs, name) => cs.filter(c => c[0] === 'visit-swing').map(c => { const v = figures.provinces[name].visPc, y = visits[name], low = ['2020', '2021', '2022'].sort((a, b) => y[a] - y[b])[0]; assert.ok(v[1] >= 80 && y[low] < y['2019'] / 2, name); assert.deepEqual([c[3], c[4], doc.labels[c[5]].en, c[6], doc.labels[c[2]].en], [v[2], y['2019'], low, y[low], v[0].toFixed(1)], name); return name; });
  let one = 0, went = 0;
  for (const row of rows) {
    const cards = doc.places[row.id] || [];
    for (const c of cards.filter(x => x[0] === 'one-centre')) {
      one++; assert.ok(c[2].length >= 3, row.id);
      for (const [key, n, all] of c[2]) { assert.ok(all >= 5 && n <= all && n / all >= 0.6, `${row.id} ${key}`); assert.equal(all, row.c[key.slice(3)], `${row.id} ${key}: the page’s own count`); }
      assert.ok(JSON.parse(read(`data/hood/${row.id}.json`)).records.rows.some(r => `vc:${r[4]}` === c[1]), row.id);
      const text = lensCardText(doc, c, 'en'); assert.match(text, /\d+ of \d+/); assert.doesNotMatch(lensCardText(doc, c, 'th'), /\{\d\}|undefined/);
    }
    for (const c of cards.filter(x => x[0] === 'draw-went')) for (const part of c[1].slice(3).split('+')) { const [id, tens] = part.split('/'), r = coming.find(x => x.id === id); went++; assert.ok(r && r.kind === 'centre' && ['closed', 'closing'].includes(r.state) && r.open >= '2025', id); assert.ok(Number(tens) <= 100, 'within 1 km of the outline'); }
    swings(cards, row.province);
  }
  assert.ok(one >= 5 && went >= 5, `${one} lean on one centre, ${went} lost a big shop`);
});

test('one module in both demos', {skip: fs.existsSync(path.resolve(ROOT, '../shoppingcenter/js/lens-cards.js')) ? false : 'Shopping Center does not carry the module beside this repository'}, () => {
  for (const f of ['js/lens-cards.js', 'scripts/nearby-cards.mjs', 'scripts/build-nearby-proxies.mjs']) assert.equal(read(f), fs.readFileSync(path.resolve(ROOT, '../shoppingcenter', f), 'utf8'), f);
});
