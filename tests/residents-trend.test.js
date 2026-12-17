import assert from 'node:assert/strict';
import test from 'node:test';
import {readJSON} from './helpers.js';
import {peopleSection} from '../js/people.js';
import {residentsDoc, residentsSection, validResidents} from '../js/residents-trend.js';
import {chipsOf, direction, shiftPeriod, windowOf} from '../js/shell/trend.js';

const meta = readJSON('data/residents/meta.json');
const at = 'fixture';
const values = Array.from({length: 167}, (_, i) => i + 1200);
values[0] = 0;
values[1] = 7;
values[2] = null;
const series = Object.fromEntries(Object.keys(meta.measures).map(id => [id, values]));
const pack = {schema: meta.schema.split('#')[0], basis: 'modelled', id: at, start: meta.start, end: meta.end, series};

test('residents: separate states for a missing month, a zero estimate and a small estimate', () => {
  assert.ok(validResidents(pack, meta, at));
  assert.equal(validResidents({...pack, series: {population: [null]}}, meta, at), false);
  const doc = residentsDoc(pack, meta, 'population');
  assert.deepEqual(doc.areas[at].slice(0, 3), [
    ['2013-01', 0, 'measured_zero'], ['2013-02', 7, 'measured'], ['2013-03', null, 'no_data'],
  ]);
  const html = residentsSection(pack, meta, {chip: 'all'});
  assert.match(html, /data-tip="ม\.ค\. 2556\n0 คน"/);
  assert.match(html, /data-tip="ก\.พ\. 2556\nไม่ถึง 10 คน"/);
  assert.match(html, /data-tip="มี\.ค\. 2556\nไม่มีข้อมูล"/);
  assert.match(html, /data-state="measured_zero">0 คน</);
  assert.match(html, /data-state="no_data">ไม่มีข้อมูล</);
  assert.equal((html.match(/class="trend-line" d=/g) || []).length, 3, 'one additional run for the missing month');
});

test('residents: break in October 2015 applies only to the registered total', () => {
  const doc = residentsDoc(pack, meta, 'population');
  assert.deepEqual(doc.segments.map(s => [s.from, s.to]), [['2013-01', '2015-09'], ['2015-10', '2026-11']]);
  assert.deepEqual(chipsOf(doc, at), ['1y', '5y', '10y', 'all']);
  assert.equal(windowOf(doc, at, '10y').start, '2016-12');
  assert.equal(direction(doc, at, {span: {end: shiftPeriod('2015-10', 11)}}).reason, 'break');
  const all = residentsSection(pack, meta, {chip: 'all', lang: 'en'});
  assert.match(all, /class="trend-break"/);
  assert.match(all, /definition changes from Oct 2015/);
  const ages = residentsSection(pack, meta, {chip: 'all', lang: 'en', measure: 'age-0-14'});
  assert.doesNotMatch(ages, /class="trend-break"/);
});

test('residents: model heading, source, translated values and the no-building state', () => {
  const html = residentsSection(pack, meta, {lang: 'en', measure: 'female-15-59'});
  assert.equal((html.match(/data-residents-measure=/g) || []).length, 5);
  assert.match(html, /data-residents-measure="female-15-59" aria-pressed="true"/);
  assert.match(html, /changed \(modelled\)/);
  assert.match(html, /12-month average.*about 1,400 people/);
  assert.match(html, /Source · CityMETER production · population \(civil register\) · CityMETER Building V4 · Built 17 Dec 2026 · Boundary · the outline this page draws/);
  assert.match(html, /Show as a table/);
  assert.doesNotMatch(html, /[ก-๙]/);
  const empty = residentsSection({...pack, series: null}, meta);
  assert.match(empty, /ยังไม่มีข้อมูลอาคารในขอบนี้/);
  assert.match(empty, /residents-trend-source/);
  assert.doesNotMatch(empty, /trend-svg|measured_zero/);
});

function summaryFor(base, latest, lang) {
  const population = values.map((value, i) => {
    if (i < values.length - 24) return value;
    return i < values.length - 12 ? base : latest;
  });
  const html = residentsSection({...pack, series: {...series, population}}, meta, {lang});
  const summary = html.match(/<p class="trend-summary">([^<]+)<\/p>/)[1];
  assert.ok(html.includes(`role="img" aria-label="${summary}"`), 'chart and visible summary use the same comparison');
  return summary;
}

test('residents: two averages that round to the same hundred are shown to the nearest ten in Thai and English', () => {
  assert.match(summaryFor(1249, 1200, 'th'), /ราว 1,200 คน จาก ราว 1,250 คน ใน 12 เดือนก่อน \(−3\.9%\)/);
  assert.match(summaryFor(1249, 1200, 'en'), /about 1,200 people, from about 1,250 people over the previous 12 months \(−3\.9%\)/);
});

test('residents: a change within the same rounded ten shows the percentage alone in Thai and English', () => {
  const th = summaryFor(1244, 1240, 'th');
  const en = summaryFor(1244, 1240, 'en');
  assert.match(th, /ต่างจาก 12 เดือนก่อน −0\.3%/);
  assert.match(en, /changed −0\.3% compared with the previous 12 months/);
  assert.doesNotMatch(th, /ราว|1,240/);
  assert.doesNotMatch(en, /about|1,240/);
  assert.match(summaryFor(0, 0, 'th'), /0 คน ทั้งสองช่วง/);
  assert.match(summaryFor(0, 0, 'en'), /0 people in both periods/);
});

test('residents: the trend sits after the people tiles and before their attribution', () => {
  const html = peopleSection({}, {s: {}}, null, {residentsHTML: residentsSection(pack, meta), prov: '<p id="tile-source"></p>'});
  const tiles = html.indexOf('class="people-grid"');
  const chart = html.indexOf('id="residents-trend"');
  const attribution = html.indexOf('id="tile-source"');
  assert.ok(tiles >= 0 && chart > tiles && attribution > chart);
});
