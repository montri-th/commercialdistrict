/** Monthly estimates inside the neighbourhood outline (TS-28). */
import {aboutPeople} from './people.js';
import {
  TREND_SCHEMA, chartHtml, chipsOf, chipsHtml, windowOf, direction, directionLabel, countsText,
  reasonText, spanLabel, dateLabel, numberText, pctText, shiftPeriod, seriesOf, cellText,
} from './shell/trend.js';

const SCHEMA = 'citymeter-commercialdistrict-residents-trend/1';
const MEASURES = ['population', 'age-0-14', 'age-15-59', 'age-60-plus', 'female-15-59'];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

export function validResidents(pack, meta, id) {
  if (pack?.schema !== SCHEMA || pack.id !== id || pack.basis !== 'modelled' ||
      meta?.schema !== SCHEMA + '#meta' || meta.basis !== pack.basis ||
      pack.start !== meta.start || pack.end !== meta.end) return false;
  if (!meta.method?.th || !meta.method?.en || !meta.source?.name || !meta.builtOn ||
      !meta.boundary?.th || !meta.boundary?.en) return false;
  return MEASURES.every(key => {
    const label = meta.measures?.[key];
    return label?.th && label.en && Array.isArray(label.breaks) &&
      (pack.series === null || (Array.isArray(pack.series?.[key]) &&
        shiftPeriod(pack.start, pack.series[key].length - 1) === pack.end &&
        pack.series[key].every(v => v === null || (Number.isSafeInteger(v) && v >= 0))));
  });
}

/** Keep the original estimates for the shared chart and direction calculation. */
export function residentsDoc(pack, meta, measure) {
  const {start, end, id, series} = pack;
  const {th, en, breaks} = meta.measures[measure];
  const starts = [start, ...breaks.filter(p => p > start && p <= end)];
  const segments = starts.map((from, i) => ({
    id: from, from, to: i + 1 < starts.length ? shiftPeriod(starts[i + 1], -1) : end,
    definition: i ? 'นิยามยอดรวมทะเบียนเปลี่ยน' : 'นิยามยอดรวมทะเบียนเดิม',
    definitionEn: i ? 'the registered population total changed definition' : 'previous definition of the registered population total',
  }));
  return {
    schema: TREND_SCHEMA,
    measure: {id: measure, th, en, unit: 'คน', unitEn: 'people', stock: true},
    time: {grain: 'month', start, end},
    segments,
    areas: {[id]: series[measure].map((v, i) => [shiftPeriod(start, i), v,
      v === null ? 'no_data' : v === 0 ? 'measured_zero' : 'measured'])},
    display: {chart: 'line', scale: 'count'},
    direction: {rule: 'monthly-12v12'},
  };
}

function estimate(value, lang, nearestTen = false) {
  const e = lang === 'en';
  const unit = e ? 'people' : 'คน';
  if (value === 0) return `0 ${unit}`;
  const magnitude = Math.abs(value);
  const rounded = Math.round(magnitude / 10) * 10;
  const amount = nearestTen ? (rounded && numberText(rounded, lang)) : aboutPeople(magnitude);
  if (!amount) return e ? 'under 10 people' : 'ไม่ถึง 10 คน';
  return `${e ? 'about' : 'ราว'} ${amount} ${unit}`;
}

function reading(doc, at, chip, lang) {
  const e = lang === 'en';
  const d = direction(doc, at, {chip});
  const heading = e ? 'Model estimate' : 'ค่าจากแบบจำลอง';
  const label = directionLabel(d, lang);
  if (d.state === 'insufficient') return `${heading} · ${label} (${reasonText(d, lang)})`;
  let latest = estimate(d.latest.value, lang);
  let base = estimate(d.base.value, lang);
  if (latest === base) {
    latest = estimate(d.latest.value, lang, true);
    base = estimate(d.base.value, lang, true);
  }
  const hasPercent = Number.isFinite(d.pct);
  const change = hasPercent ? pctText(d.pct)
    : `${d.delta < 0 ? '− ' : d.delta > 0 ? '+ ' : ''}${estimate(d.delta, lang)}`;
  const span = spanLabel(d.latest.start, d.latest.end, lang);
  const pairs = d.pairs < 12 ? (e ? `, using ${d.pairs} matched months` : ` เทียบ ${d.pairs} เดือนที่มีค่าทั้งสองปี`) : '';
  let comparison;
  if (latest !== base) {
    comparison = e ? `${latest}, from ${base} over the previous 12 months (${change}${pairs})`
      : `${latest} จาก ${base} ใน 12 เดือนก่อน (${change}${pairs})`;
  } else if (hasPercent) {
    comparison = e ? `changed ${change} compared with the previous 12 months${pairs}`
      : `ต่างจาก 12 เดือนก่อน ${change}${pairs}`;
  } else {
    comparison = e ? `${latest} in both periods${pairs}` : `${latest} ทั้งสองช่วง${pairs}`;
  }
  return e
    ? `${heading} · 12-month average (${span}) ${comparison} · ${label}, ${countsText(d, lang)}`
    : `${heading} · เฉลี่ย 12 เดือนล่าสุด (${span}) ${comparison} · ${label} ${countsText(d, lang)}`;
}

function sourceLine(meta, lang) {
  const e = lang === 'en';
  const name = e ? meta.source.name.replace('ทะเบียนราษฎร', 'civil register') : meta.source.name;
  const span = spanLabel(meta.start, meta.end, lang);
  const date = dateLabel(meta.builtOn, lang);
  const line = e
    ? `Dataset · Monthly neighbourhood residents (modelled), ${span} · Source · ${name} · Built ${date} · Boundary · ${meta.boundary.en}`
    : `ชุดข้อมูล · คนอยู่ในย่านรายเดือน (แบบจำลอง) ${span} · ที่มา · ${name} · ประมวลผล ${date} · ขอบเขต · ${meta.boundary.th}`;
  return `<p class="hint panel-foot residents-trend-source">${esc(line)}</p>`;
}

export function residentsSection(pack, meta, {measure, chip, lang = 'th', failed = false} = {}) {
  const e = lang === 'en';
  const title = e ? 'How the neighbourhood’s residents have changed (modelled)' : 'คนอยู่ในย่านเปลี่ยนไปอย่างไร (แบบจำลอง)';
  const start = `<section class="trend residents-trend" id="residents-trend" aria-labelledby="residents-trend-title"><h4 id="residents-trend-title" tabindex="-1">${title}</h4>`;
  if (!pack || !meta) {
    const status = failed ? (e ? 'The residents trend did not load' : 'โหลดแนวโน้มคนอยู่ไม่สำเร็จ')
      : (e ? 'Loading the residents trend…' : 'กำลังโหลดแนวโน้มคนอยู่…');
    const retry = failed ? ` <button type="button" class="btn" data-action="residents-retry">${e ? 'Try again' : 'ลองอีกครั้ง'}</button>` : '';
    return `${start}<p class="hint" role="status">${status}</p>${retry}</section>`;
  }
  const source = sourceLine(meta, lang);
  if (pack.series === null) {
    const message = e ? 'No building data here yet' : 'ยังไม่มีข้อมูลอาคารในขอบนี้';
    return `${start}<p class="hint" data-state="no_data">${message}</p>${source}</section>`;
  }

  const selected = MEASURES.includes(measure) ? measure : MEASURES[0];
  const doc = residentsDoc(pack, meta, selected);
  const at = pack.id;
  const chips = chipsOf(doc, at);
  const range = chips.includes(chip) ? chip : chips.includes('10y') ? '10y' : 'all';
  const langKey = e ? 'en' : 'th';
  const labelOf = key => esc(meta.measures[key][langKey]);
  const switches = `<div class="trend-chips" role="group" aria-label="${e ? 'Measure' : 'ตัวชี้วัด'}">${MEASURES.map(key =>
    `<button type="button" class="trend-chip" data-residents-measure="${key}" aria-pressed="${key === selected}">${labelOf(key)}</button>`).join('')}</div>`;
  const method = `<p class="hint residents-trend-method">${esc(meta.method[langKey])}</p>`;
  const w = windowOf(doc, at, range);
  if (!w) {
    return `${start}${switches}<p class="hint" data-state="no_data">${e ? 'No monthly figures for this measure' : 'ตัวชี้วัดนี้ไม่มีข้อมูลรายเดือน'}</p>${method}${source}</section>`;
  }

  const summary = reading(doc, at, range, lang);
  const inRange = seriesOf(doc, at).filter(p => p.period >= w.start && p.period <= w.end);
  const displayValue = p => p.value === null ? cellText(p, lang) : estimate(p.value, lang);
  // The shell renders one hit per month, ordered by period. Replace only its display text for this model;
  // keep the input counts, paths, gap handling, axes and keyboard/pointer behaviour from the shared renderer.
  let hit = 0;
  const chart = chartHtml(doc, at, {chip: range, lang, nameOf: () => e ? 'People (modelled)' : 'คน (แบบจำลอง)'})
    .replace(/data-tip="([^"\n]*)\n[^"]*"/g, (_, month) => `data-tip="${month}\n${esc(displayValue(inRange[hit++]))}"`)
    .replace(/(role="img" aria-label=")[^"]*"/, (_, open) => `${open}${esc(summary)}"`);
  const rows = inRange.slice().reverse().map(p =>
    `<tr><th scope="row">${spanLabel(p.period, p.period, lang)}</th><td data-state="${p.state}">${esc(displayValue(p))}</td></tr>`).join('');
  const table = `<details class="trend-table-fold residents-trend-table"><summary>${e ? 'Show as a table' : 'ดูเป็นตาราง'}</summary>
    <table class="trend-table"><caption>${labelOf(selected)} (${e ? 'modelled' : 'แบบจำลอง'})</caption>
      <thead><tr><th scope="col">${e ? 'Month' : 'เดือน'}</th><th scope="col">${e ? 'People' : 'คน'}</th></tr></thead>
      <tbody>${rows}</tbody></table></details>`;
  return `${start}${switches}<p class="trend-summary">${esc(summary)}</p>${chart}${chipsHtml(doc, at, {chip: range, lang})}${table}${method}${source}</section>`;
}
