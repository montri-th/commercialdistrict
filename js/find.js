/**
 * CityMETER · Commercial District — the names a reader of this page may type (js/shell/finder.js lists them and opens what they name).
 * A commercial neighbourhood by its name in the central register, a collection still waiting for its outline, or a place where
 * several kinds of business gather and that the registry does not have (js/gatherings.js); since 0.24.0 also a part of a wide
 * neighbourhood and an area outside every outline (js/areas.js).
 */
import {decodeData} from './model.js';
import {LANG} from './shell/i18n.js';

export const SEARCH_KINDS = Object.freeze([{id: 'hood', level: 'locale', auto: true}, {id: 'outside', auto: true}, {id: 'part', auto: true}]);
export const SEARCH_HEADS = Object.freeze([['ย่านการค้า', 'ย่าน'], 'ตลาด']);
export const SEARCH_HINT = 'ลองชื่อย่าน ตลาด หรือจังหวัด';
/** Words of the notes in English that js/shell/finder.js does not know. */
export const SEARCH_EN = Object.freeze({'นอกทะเบียนย่าน': 'Outside the registry'});

export function* searchEntries({model, outside = [], parts = null, provinceName = () => []}) {
  for (const r of model.rows) yield {id: r.id, kind: 'hood', name: r.name, nameEn: r.nameEn || undefined, aka: r.aliases?.length ? r.aliases : undefined, within: provinceName(r.province), province: r.province || '', area: r.id, at: r.ref, row: r};
  for (const o of outside) yield {id: o.id, kind: 'outside', name: o.name, nameEn: o.nameEn || undefined, aka: o.name.startsWith('รอบ') ? [o.name.slice(3).trim()] : undefined, within: provinceName(o.province), province: o.province, at: [o.lon, o.lat]};
  // A part whose name people use, or the street it stands on: a name of the neighbourhood itself is found above.
  for (const [code, list] of parts || []) { const r = model.byId.get(code); if (r && list.length > 1) for (const p of list) if (p.how !== 'd') yield {id: p.id, kind: 'part', name: p.name, within: [r.name, ...provinceName(r.province)], province: r.province, of: code, note: r.name, at: [p.lon, p.lat]}; }
}

export function searchNote(entry, {provinceName = () => []}) { return [entry.kind === 'outside' ? 'นอกทะเบียนย่าน' : entry.kind === 'part' ? entry.note : 'ย่าน', provinceName(entry.province)[0]].filter(Boolean).join(' · '); }

/** The address a name opens, in the shared grammar (js/shell/url.js). */
export const searchAddress = entry => (entry.kind === 'part' ? `f.neighborhood=${encodeURIComponent(entry.of)}&z=${encodeURIComponent(entry.id)}` : `${entry.kind === 'outside' ? 'z' : 'f.neighborhood'}=${encodeURIComponent(entry.id)}`);

/** The files the names come from, and how they are read, for the pictures and titles of shared links. */
export const SEARCH_FILES = Object.freeze({rows: 'data/neighborhoods.json', names: 'data/neighbourhood-names-en.json', provinces: 'data/provinces.geojson'});
export function searchContext(f) {
  const names = new Map(f.provinces.features.map(p => [p.id || p.properties.code, [p.properties.name, p.properties.nameEn]]));
  return {model: decodeData(f.rows, {english: LANG === 'en' ? f.names?.names || null : null}), provinceName: code => names.get(code) || []};
}
