/**
 * Commercial District · page language (citymeter-shell, js/shell/i18n.js). js/app.js imports this module first, so an English
 * page is translated before anything renders. The fixed words are in js/lang-en.js; the sentences built from data are
 * written in English where they are built (js/panel.js). Names come from the data's own English and are never
 * translated here (demo-platform-review §5.8): provinces from the CityMETER production outlines (data/provinces.geojson
 * nameEn), datasets from their demo's English name. The central neighbourhood registry carries no English names: since
 * 0.21.3 the English page reads a draft one per neighbourhood (data/neighbourhood-names-en.json, js/model.js#decodeData)
 * with the Thai name under the heading. Other names, the names waiting for an outline and the registry's notes stay Thai.
 */
import {LANG, registerDictionary, registerNames, keepThai, startTranslation} from './shell/i18n.js';
import {provinces} from './model.js';
import NEIGHBORHOOD_EN from './lang-en.js';

const THAI = /[ก-ฺเ-๎]/;

if (LANG === 'en') {
  registerDictionary(NEIGHBORHOOD_EN);
  startTranslation();
  // The English is a draft until reviewed (demo-platform-review §5.8): the help dialog says so.
  const note = () => {
    const intro = document.querySelector('.usage-dialog .help-intro');
    if (!intro || document.getElementById('draft-english-note')) return;
    const p = document.createElement('p');
    p.id = 'draft-english-note';
    p.className = 'help-intro';
    p.textContent = 'English is a draft translation from the Thai. The English names of the neighbourhoods are drafts too: the registry itself is in Thai. Other names and the registry’s notes stay in Thai. The product statement is in Thai.';
    intro.after(p);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', note, {once: true}); else note();
}

/**
 * The names on a round map that OpenStreetMap gives only in Thai (0.7.1, map.ctx.L): names, not sentences, so they stay
 * Thai on the English page as «รอบศูนย์นี้» keeps them.
 */
export function registerPlaceNames(rec) {
  if (LANG !== 'en') return;
  // (0.8.0) an “English” name that is still the Thai one (OpenStreetMap's name where it has no name:en, e.g. the ferry
  // “ตากใบ - Pengkalan Kubor”) has no English to show either: it stays as OpenStreetMap writes it
  const noEn = (en, th) => !en || THAI.test(en) || en === th;
  const thai = (rec?.map?.ctx?.L || []).filter(l => noEn(l[5], l[4]) && THAI.test(l[4] || '')).map(l => l[4]);
  // (0.7.5) a crossing or a river OpenStreetMap names only in Thai stays Thai in the English line under the tiles
  for (const c of rec?.map?.x?.c || []) if (noEn(c[4], c[3]) && THAI.test(c[3] || '')) thai.push(c[3], ...(c[4] && c[4] !== c[3] ? [c[4]] : []));
  for (const r of rec?.map?.x?.r || []) if (noEn(r[1], r[0]) && THAI.test(r[0] || '')) thai.push(r[0], ...(r[1] && r[1] !== r[0] ? [r[1]] : []));
  if (thai.length) keepThai(thai);
}

/** (0.10.0) Names a source gives only in Thai (a centre of the Shopping Center file without an English name): they stay Thai. */
export function keepNames(list) {
  if (LANG !== 'en') return;
  const thai = (list || []).filter(v => v && THAI.test(v));
  if (thai.length) keepThai(thai);
}

/** Register the English the data carries (model = js/model.js#decodeData, after setProvinces). */
export function registerDataNames(model) {
  if (LANG !== 'en') return;
  const pairs = [];
  for (const p of provinces()) if (p.en) pairs.push([p.th, p.en], [`จังหวัด${p.th}`, p.en]);
  const bangkok = provinces().find(p => p.code === 'BKK')?.en;
  if (bangkok) pairs.push(['กรุงเทพฯ', bangkok]);
  for (const ds of model?.datasets || []) pairs.push([ds.nameTh, ds.name]);
  for (const r of model?.rows || []) if (r.nameTh) pairs.push([r.nameTh, r.name]);
  registerNames(pairs);
  const exact = {};
  for (const r of model?.roles || []) if (r.th && r.en) exact[r.th] = r.en;
  registerDictionary({exact});
  const thai = [];
  for (const r of model?.rows || []) thai.push(r.name, ...(r.aliases || []));
  for (const p of model?.pending || []) thai.push(p.name);
  keepThai(thai.filter(v => v && THAI.test(v)));
}
