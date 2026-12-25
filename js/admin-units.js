/**
 * (0.17.0 · VP-05) The local government or khwaeng a neighbourhood's reference point stands in, and its province, in
 * CityMETER · Administrative Area. data/admin-units.json (schema citymeter-admin-units/1) is written by Administrative
 * Area's scripts/build-members.py --write-demos: the same run lists the neighbourhood in that unit's panel, so the two
 * pages agree (owner 2026-12-25 09:27: a smaller place is a member of the larger, 1 > 2 > 3). Optional: without the file
 * the panel shows no section. A neighbourhood may span several units; the file names the one that holds its reference
 * point, the point the district of «พื้นที่นี้เปลี่ยนไปอย่างไร» is read from too.
 */
import {DEMOS, demoUrl} from './shell/datasets.js';
import {esc, L, heading} from './panel.js';
import {keepNames} from './lang.js';

export const ADMIN_UNITS_SCHEMA = 'citymeter-admin-units/1';
export const validAdminUnits = doc => Boolean(doc && doc.schema === ADMIN_UNITS_SCHEMA && doc.hoods && doc.units);

/** {at, name, nameEn, kind} of the unit a neighbourhood's reference point stands in, or null. */
export function adminUnitOf(doc, id) {
  const u = doc?.units?.[doc?.hoods?.[id]];
  return u ? {at: u[0], name: u[1], nameEn: u[2], kind: u[3]} : null;
}

/** A unit (`PTE/M/03130301`, `BKK/S/101804`) or a province (`PTE`) in Administrative Area; English on an English page. */
export function adminHref(at, en = false) {
  const demo = DEMOS.find(x => x.path === 'administrativearea');
  return demo ? `${demoUrl(demo)}?at=${String(at).replace(/[^A-Za-z0-9/]/g, '')}${en && demo.en ? '&lang=en' : ''}` : '';
}

/** «พื้นที่ที่ย่านตั้งอยู่»: the unit and the province, each a link into Administrative Area ('' without a unit). */
export function adminSectionHTML(r, doc, {provinceLabel = '', en = false} = {}) {
  const u = adminUnitOf(doc, r?.id);
  if (!u) return '';
  // A khwaeng's name comes without its word (แขวง); a local government's name has no English in Administrative Area's
  // index, so it stays Thai on an English page, as there.
  const th = u.kind === 'S' ? `แขวง${u.name}` : u.name;
  if (en && !u.nameEn) keepNames([th]);
  const link = (at, text) => `<a class="source-link" href="${esc(adminHref(at, en))}">${esc(text)}</a>`;
  const unit = link(u.at, en ? u.nameEn || th : th);
  const province = provinceLabel ? ` · ${link(r.province, provinceLabel)}` : '';
  return `<section class="panel-section nb-where"><div class="section-heading">${heading('area', L('พื้นที่ที่ย่านตั้งอยู่', 'The area the neighbourhood sits in'))}</div>
    <p class="nb-where-line">${esc(L('ดูใน Administrative Area:', 'In Administrative Area:'))} ${unit}${province}</p></section>`;
}
