/**
 * (0.19.0 · VP-07) «โอกาส อุปสรรค ความเสี่ยง»: data/lens-cards.json and js/lens-cards.js.
 * The file is rebuilt only by scripts/build-lens-cards.mjs; a card is a fact the panel already shows, filed by a fixed
 * rule — no score, no gradient, no data colour (Location Intelligence Profile for LDS 0.9.7, li.opportunity, li.threat).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {LENS_CARDS_SCHEMA, validLensCards, lensCardsHTML, lensCardsOf, lensCardText} from '../js/lens-cards.js';
import {decodeData, setProvinces} from '../js/model.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const doc = JSON.parse(read('data/lens-cards.json'));
const rules = Object.fromEntries(doc.rules.map(r => [r.id, r]));
const THAI = /[\u0E00-\u0E7F]/;
const ADMIN = path.resolve(ROOT, '../administrativearea');
const sideBySide = fs.existsSync(path.join(ADMIN, 'data/context/province-figures.json'));

test('the file is a fresh build of the data it reads', {skip: sideBySide ? false : 'Administrative Area is not checked out beside this repository'}, () => {
  const out = execFileSync('node', ['scripts/build-lens-cards.mjs', '--admin', ADMIN, '--check'], {cwd: ROOT, encoding: 'utf8'});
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
      if (k.startsWith('inres-')) { assert.ok(c[1] > 2, `${id}: ${k}`); assert.ok(k === 'inres-up' ? c[4] > c[3] : c[4] < c[3], `${id}: ${k} direction`); }
    }
    const order = list.map(c => doc.lenses.findIndex(l => l.id === rules[c[0]].lens));
    assert.deepEqual(order, [...order].sort((x, y) => x - y), `${id}: order`);
  }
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

test('one module in both demos', {skip: fs.existsSync(path.resolve(ROOT, '../shoppingcenter/js/lens-cards.js')) ? false : 'Shopping Center does not carry the module beside this repository'}, () => {
  assert.equal(read('js/lens-cards.js'), fs.readFileSync(path.resolve(ROOT, '../shoppingcenter/js/lens-cards.js'), 'utf8'));
});
