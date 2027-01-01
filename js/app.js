/**
 * CityMETER · Commercial District — application orchestration (the CityMETER 3D demo family code base, through CityMETER ·
 * University 0.1.x, montri-th/university).
 *
 * One grain per dataset, never added across datasets (DATA_METHOD.md §3): a neighbourhood holds, for each of the 16
 * CityMETER demo datasets, the dataset's located records whose point lies inside its outline. Scopes:
 *   rows  — the neighbourhoods after the province (at) and the search: the panel, the table, the ramp of the lens.
 *   every other neighbourhood stays on the map as a quiet outline / pin (its data colour is never shown paler).
 * Readings of the map (the legend's switch, `m`): จุดเด่น (default — the pillar of each neighbourhood's first
 * highlight, LDS categorical series + shape) or one dataset (density per km², LDS density.area, all 41 samples).
 *
 * Panel views: overview (Thailand or a province) · neighbourhood. The compare tray (bottom of the map) holds up to four
 * neighbourhoods side by side; the table (รายชื่อ) is the reading without the map.
 * Map clicks: a record's pin (0.1.3) → its card; a neighbourhood's pin or outline → its view; elsewhere below the
 * neighbourhood zooms → the province. The open neighbourhood's records (js/records.js): the dataset bar on the map picks
 * one set (its pins larger with names, the others quiet dots), a pointer over a pin names it, a click opens its card.
 * URL state (own names, inside): province · search · neighborhood · show · metric · compare · view3d — written in the
 * shared grammar at · f.search · f.neighborhood · f.show · m · cmp · v3d by citymeter-shell (js/shell/url.js); opening a
 * province or a neighbourhood adds a browser history entry.
 */
import {registerDataNames, registerPlaceNames} from './lang.js';
import {provinces as provinceList, provinceByCode, provinceCodeFrom, provinceName, setProvinces, decodeData, scopeRows, scopePending, KINDS, kindMatch, cell, rowsBounds, dsName, dsUnit, dsUnitN, outWords, num, PILLARS, PILLAR_SERIES} from './model.js';
import {buildOverview, buildNeighborhood, buildCompare} from './profile.js';
import {decodeAround, aroundDistance, aroundMatches} from './around.js';
import {decodeCharacter} from './character.js';
import {decodeGatherings, gatherSection, installOutside, keySection, lineOf, boxOf, outsideAt, renderOutside, OUT_ID} from './gatherings.js';
import {AREA_ID, decodeAreas, installParts, joinOutside, partAt, partsSection, renderArea} from './areas.js';
import {decodeProfile} from './personas.js';
import {renderOverview, renderNeighborhood, renderCompare, renderFilterChips, tableHeadHTML, tableRowHTML, esc, L, dens, sharePct, thaiDate, heading} from './panel.js';
import {decodePeople, validReach, validMap, mapTabOf, DEFAULT_REACH, DEFAULT_MAP, reachWords, watchMapNames} from './people.js';
import {cellOf} from './levels.js';
import {cellWords} from './visual.js';
import {loadMapLibrary} from './shell/vendors.js';
import {installAreaLabels, installRecordLabels} from './map-layers.js';
import {installNeighborhoodLayers, pinCollection, poiCollection, pinScale, framePoints, OUTLINE_MIN_ZOOM, POI_MIN_ZOOM, PIN, PIN_CHOSEN, FIT_MAX_ZOOM} from './layers.js';
import {CONDO, ALL, resolveChosen, decodeRecords, condoDataset, decodeCondo, cellsIn, growBox, spotsOf, seriesOfDs, barSets, barHTML, labelItems, tipHTML, detailHTML, listHTML, panelListHTML, recordName} from './records.js';
import {provinceLocator} from './provinces.js';
import {contextSection, contextFile, contextDoc, validContext, viewFor} from './context-trends.js';
import {residentsSection, validResidents} from './residents-trend.js';
import {validAdminUnits, adminSectionHTML, adminHref} from './admin-units.js';
import {PROVINCE_FIGURES_FILE, validProvinceFigures, provinceFiguresHTML} from './province-context.js';
import {LENS_CARDS_FILE, validLensCards, lensCardsHTML} from './lens-cards.js';
import {placesSection, validPlacesMeta, validPlaceEntry} from './place-history.js';
import {buildMapStyle, basemapPalette, TILEJSON_URL, MASSING_BEFORE} from './shell/map-style.js';
import {installMassing, outerRings, FOCUS_MIN_ZOOM} from './massing.js';
import {decodeRail, installRailLayers, railTipHTML} from './rail.js';
import {ringsBox, cameraSquare} from './regions.js';
import {createBuildingUnitStore, cmTileUrl, CM_ATTRIBUTION} from './shell/building-units.js';
import {presetFor, applyPreset, fitPitched, fitBuilding, CAMERA} from './shell/camera.js';
import {guardRetainedTiles, guardElevationFreeze, mapBudget, budgetPixelRatio, watchContext, mapTrouble} from './shell/maplibre-guard.js';
import {buildBreadcrumb, renderBreadcrumb, breadcrumbText, DATASET} from './breadcrumb.js';
import {buildDensityRamp, classify, rampLegendHTML} from './scales.js';
import {cueMarkup} from './cues.js';
import {createCodec, createNavigator, setBeside} from './shell/url.js';
import {pageTitle} from './shell/title.js';
import {installFinder} from './shell/finder.js';
import * as FIND from './find.js';
import {LANG} from './shell/i18n.js';
import {createMarket} from './shell/market.js';
import {pageFreshness} from './shell/fresh-line.js';
import {decodeLogoShard, logoPlate} from './logos.js';

const freshness = pageFreshness();        // which source waits for its next round (data/freshness.json)

const $ = id => document.getElementById(id);
/** Release tag of this module (index.html import map) — also versions the data files fetched later. */
const RELEASE = (() => { try { return new URL(import.meta.url).searchParams.get('v') || ''; } catch { return ''; } })();
const THEME_KEY = 'citymeter-commercialdistrict-theme';
const COLLATOR = new Intl.Collator('th');
const COMPARE_MAX = 4;
const PAGE_SIZE = 50;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobilePortrait = () => matchMedia('(max-width: 760px) and (orientation: portrait)').matches;
const animate = () => !reduced();
const cssVar = (name, fallback = '') => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
const theme = () => document.documentElement.dataset.theme;
const announce = text => { $('announcement').textContent = text; };

const state = {
  // (0.12.0 · TS-68) how the area has changed: the Administrative Area files loaded so far, the view and the range chip,
  // and the district each neighbourhood stands in (data/hood-districts.json)
  context: {docs: new Map(), loading: new Set(), failed: new Set(), view: 'births-deaths', chip: '', hoods: null, hoodsState: ''},
  model: null, provincesGeo: null, outlines: null, outlineById: new Map(), locate: null,
  province: '', search: '', nb: '', lens: '', compare: [], view3d: true, page: 0,
  // records of the open neighbourhood (0.1.3): shards by neighbourhood id, the pins drawn (spots), the reader's pick
  // (`show`: a dataset id, 'condo', 'all', or '' = the default of resolveChosen), the condominium cells, the card and the tip
  records: new Map(), recordsLoading: new Set(), logoShards: new Map(), logoLoads: new Map(), spots: [], focus: '', recordsOpen: false,
  condoDs: null, condoIndex: new Set(), condoCells: new Map(), condoSpots: [], condoNear: new Map(),
  poiPopup: null, poiCard: null, poiTip: null, poiTipKey: '', recordLabels: null,
  rows: [], pending: [], overview: null, ramp: null, fills: new Map(),
  // kind of neighbourhood shown (0.2.0, `f.kind`): '' every one · registry · lodging · screen (0.5.0) · added (js/model.js KINDS)
  kind: '',
  // «ขอบเดินถึง» (0.4.0, `f.around`): data/around.json decoded (null until it arrives or if it did not), the reading
  // (in · 400 · 800: the column the table stresses and the line the map draws) and the lines, one file per neighbourhood
  around: null, distance: 'in', rings: new Map(), ringsLoading: new Set(), frameOnRing: '',
  // «ใครอยู่ตรงนี้» and the round maps (0.7.0): data/people/<id>.json by neighbourhood, its meta once, the scale (`f.reach`:
  // in · 1000 · 3000 · 5000, 1 km by default) and the map's tab (`f.map`: visit · work · res)
  people: new Map(), peopleLoading: new Set(), peopleErr: new Set(), peopleMeta: null, reach: DEFAULT_REACH, mapTab: DEFAULT_MAP,
  residents: {byId: new Map(), loading: new Set(), failed: new Set(), meta: null, measure: '', chip: ''},
  // (0.14.0 · TS-101) place histories inside the outline: the places member of data/hood/<id>.json, data/places/meta.json once
  places: {byId: new Map(), loading: new Set(), failed: new Set(), meta: null, view: '', chip: ''},
  // «ความเป็นย่าน» (0.7.10): data/character.json decoded once (null until it arrives), loading, failed
  character: null, characterLoading: false, characterErr: false,
  // (0.19.0) the evidence cards «โอกาส อุปสรรค ความเสี่ยง» (data/lens-cards.json once, when a panel first asks for it)
  lensCards: {doc: null, state: 'idle'},
  // (0.22.0) what gathers where (data/gatherings.json once, after the page reads) and the open place outside the registry (`z`)
  gather: null, out: '', outAsked: '', outLayers: null,
  // (0.24.0) the parts of a wide neighbourhood and the areas outside every outline (data/areas.json): the open part (`z` beside `f.neighborhood`)
  areas: null, part: '', partAsked: '', partLayers: null,
  // (0.9.0) the profile of every neighbourhood (data/profile.json once): price level, who stands out, the most alike
  profile: null, profileLoading: false, profileErr: false,
  map: null, loaded: false, mapTheme: '', initialCameraDone: false, tileTemplate: '', budget: null,
  layers: null, provinceLabels: null, nbLabels: null, massing: null, buildingUnits: null,
  readerPitch: false, readerMovedAt: 0,
};

/* ---------- address (citymeter-shell, js/shell/url.js) ---------- */
const nav = createNavigator(createCodec({
  dataset: DATASET, levels: ['P'], place: {}, items: {}, filters: ['search', 'neighborhood', 'show', 'kind', 'around', 'reach', 'map'], levelFilters: ['neighborhood'],
  rename: {metric: 'm', compare: 'cmp', view3d: 'v3d'},
}), {onPop: restoreFromHistory});

function saveURL() {
  const p = new URLSearchParams();
  if (state.province) p.set('province', state.province);
  if (state.search) p.set('search', state.search);
  if (state.kind) p.set('kind', state.kind);
  if (state.nb) p.set('neighborhood', state.nb);
  if (state.focus) p.set('show', state.focus);
  // the reading of «ขอบเดินถึง» belongs to an open neighbourhood; inside (the default) is never written
  if (state.nb && state.distance !== 'in') p.set('around', state.distance);
  // the scale and the map of «ใครอยู่ตรงนี้» belong to an open neighbourhood too; their defaults are never written
  if (state.nb && state.reach !== DEFAULT_REACH) p.set('reach', state.reach);
  if (state.nb && state.mapTab !== DEFAULT_MAP) p.set('map', state.mapTab);
  if (state.lens) p.set('metric', state.lens);
  if (state.compare.length) p.set('compare', state.compare.join(','));
  if (!state.view3d) p.set('view3d', '0');
  nav.commit(p);
  if (!state.outAsked && !state.partAsked) setBeside('z', state.out || state.part);
}

/* ---------- helpers ---------- */
const rowById = id => (id && state.model?.byId.get(id)) || null;
const openPlace = () => (state.out && state.gather?.outById.get(state.out)) || null;
/** The words of a group filter (0.2.0; outline words 0.2.1, when the registry admitted the lodging areas). */
const kindLabel = kind => ({registry: L('ขอบตามหลักเกณฑ์ทะเบียน', 'Outlines by the registry\'s rules'), lodging: L('ขอบร่างจากผลคัดที่พัก', 'Draft outlines from the lodging screen'),
  screen: L('ขอบร่างจากผลคัดย่านการค้า', 'Draft outlines from the commercial screen'), review: L('ขอบจากผลตรวจของทะเบียน', 'Outlines of the registry\'s review'),
  gathering: L('ย่านที่ธุรกิจเกาะกลุ่ม เพิ่ม 31 ธ.ค. 2569', 'Where business gathers, added 31 Dec 2026'), added: L('เพิ่มตั้งแต่ 16 พ.ย. 2569', 'Added since 16 Nov 2026')}[kind] || '');
const lensDs = () => (state.lens && state.model?.dsById.get(state.lens)) || null;
const openRow = () => rowById(state.nb);
const compareRows = () => state.compare.map(rowById).filter(Boolean);
/** The ramp colour of a row under the lens ('' without a lens or a value). */
const fillOfRow = r => state.fills.get(r.id)?.fill || '';
const bottomSpace = () => ($('insights')?.getBoundingClientRect().height ?? 0) + 12;
const labelBottomSpace = () => { const panel = document.querySelector('.map-panel'); return bottomSpace() + (panel ? parseFloat(getComputedStyle(panel).getPropertyValue('--attrib-height')) || 0 : 0); };
const cameraPreset = () => presetFor({view3d: state.view3d, mode: state.nb ? 'detail' : 'overview', twoPoint: false});

/* ---------- theme ---------- */
function applyTheme() {
  const value = $('theme').value;
  const next = value === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : value;
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem(THEME_KEY, value); } catch {}
  if (state.map && next !== state.mapTheme) {
    state.loaded = false;
    disposeSpatial();
    state.mapTheme = next;
    state.map.setStyle(buildMapStyle(next), {diff: false});
  }
  if (state.model) { computeFills(); renderLegend(); renderPanel(); }
}

function disposeSpatial() {
  closePoiCard(); hideTip();
  for (const k of ['massing', 'layers']) { try { state[k]?.dispose(); } catch (e) { console.warn('dispose', k, e); } state[k] = null; }
}

/* ---------- selection ---------- */
function refreshScope() {
  const key = `${state.province}|${state.search}|${state.kind}`;
  if (key === refreshScope.key) return;
  refreshScope.key = key;
  state.rows = scopeRows(state.model, {province: state.province, search: state.search, kind: state.kind});
  state.pending = scopePending(state.model, {province: state.province, search: state.search, kind: state.kind});
  state.page = 0;
  renderTable.stale = true;
}

/** Fill and pin of every neighbourhood under the current reading (js/layers.js). */
function computeFills() {
  const model = state.model, ds = lensDs();
  const inScope = new Set(state.rows.map(r => r.id));
  const fills = new Map();
  if (ds) {
    const values = state.rows.map(r => cell(r, ds)).filter(c => c.state === 'measured').map(c => c.density);
    state.ramp = buildDensityRamp(values, {unit: `${dsUnit(ds)} ${L('ต่อ ตร.กม.', 'per km²')}`});
    for (const r of model.rows) {
      const quiet = !inScope.has(r.id), c = cell(r, ds);
      if (c.state === 'out_of_scope') fills.set(r.id, {fill: null, quiet, icon: quiet ? 'pin:quiet' : 'pin:none'});
      else if (c.state === 'measured_zero') fills.set(r.id, {fill: state.ramp.zero.fill, zero: true, quiet, icon: quiet ? 'pin:quiet' : 'pin:zero'});
      else {
        const k = classify(c.density, state.ramp);
        fills.set(r.id, {fill: k.fill, quiet, icon: quiet ? 'pin:quiet' : `pin:l${k.index}`, sort: k.index});
      }
    }
  } else {
    state.ramp = null;
    for (const r of model.rows) {
      const quiet = !inScope.has(r.id), series = r.pillar ? PILLAR_SERIES[r.pillar] : 0;
      fills.set(r.id, {fill: series ? cssVar(`--series-${series}-fill`) : null, series, quiet, icon: quiet ? 'pin:quiet' : series ? `pin:s${series}` : 'pin:none', sort: series ? 10 + r.strong : 0});
    }
  }
  if (state.nb && fills.has(state.nb)) fills.set(state.nb, {...fills.get(state.nb), open: true});
  state.fills = fills;
}

function update({fit = false} = {}) {
  refreshScope();
  if (state.nb || (state.out && openPlace()?.province !== state.province)) state.out = '';
  if (state.nb && !openRow()) state.nb = '';
  if (state.areas && state.part && state.areas.partOf.get(state.part) !== state.nb) state.part = '';
  state.compare = state.compare.filter(id => rowById(id)).slice(0, COMPARE_MAX);
  if (!state.around && state.distance !== 'in') state.distance = 'in';
  computeFills();
  $('search').value = state.search;
  $('province').value = state.province;
  $('kind').value = state.kind;
  $('lens').value = state.lens;
  renderFilterSummary();
  renderPanel();
  renderLegend();
  renderCompareTray();
  if (!$('results').hidden) renderTable();
  updateSpatialLayers();
  saveURL();
  if (fit) fitMap();
}

/* ---------- breadcrumb ---------- */
function renderCrumbs() {
  const r = openRow();
  const g = openPlace(), crumbs = buildBreadcrumb({province: state.province, zone: r ? {id: r.id, name: r.name, province: r.province} : g ? {id: g.id, name: g.name, province: g.province} : null});
  $('crumbs').innerHTML = renderBreadcrumb(crumbs);
  // Tab title: what the view shows, then the product, ≤ 60 characters (LDS FAVICON-01, js/shell/title.js).
  const ds = lensDs();
  const place = state.province ? provinceName(state.province) : L('ประเทศไทย', 'Thailand');
  document.title = pageTitle(r ? L(`ย่าน${r.name}`, r.name) : g ? g.name : ds ? `${dsName(ds)} ${L('ในย่าน', 'in neighbourhoods,')} ${place}` : L(`ย่าน${place}`, `Neighbourhoods · ${place}`));
  return crumbs;
}

/* ---------- panel ---------- */
const panelCtx = () => ({meta: state.model.meta, datasetCount: state.model.datasets.length});

// Reading the market (shared shell, js/shell/market.js): the area on screen, or the whole country without one, or the neighbourhood that is open.
const market = createMarket({fetchJSON, dataset: 'commercialdistrict'});
/** An open neighbourhood has its cards, its surroundings and its hours above: the section adds the way to 2573 of the area it stands in. Without the file of the cards it answers itself. */
function marketView() {
  const r = openRow(), at = r && String(hoodAt(r)).split('/');
  if (r) return {lon: r.ref[0], lat: r.ref[1], province: r.province, district: at[2]?.slice(0, 4) || '', hoodId: r.id, self: false, answer: state.lensCards.state === 'error', skip: ['around', 'inside', 'week']};
  const g = state.out && state.gather?.outById.get(state.out);
  if (g) return {lon: g.lon, lat: g.lat, province: g.province, district: g.district, self: false};
  return {code: state.province || 'TH'};
}

function renderPanel() {
  const view = $('panel-view');
  renderCrumbs();
  const r = openRow();
  let html;
  if (r) {
    html = renderNeighborhood(buildNeighborhood(state.model, r), state.model, {contextHTML: lensHTML(r) + placesHTML(r.id) + adminHTML(r) + provinceHTML(r.province) + contextHTML(hoodAt(r)), gatherHTML: partsSection(state.areas, r, {open: state.part}) + gatherSection(state.gather, state.model, r), inCompare: state.compare.includes(r.id), compareFull: state.compare.length >= COMPARE_MAX,
      fillOf: ds => (state.lens === ds.id ? fillOfRow(r) : ''), ctx: panelCtx(), recordsHTML: panelListHTML(state.records.get(r.id) ?? null, {open: state.recordsOpen}),
      around: state.around, distance: state.distance, venueLogo: id => state.logoShards.get(r.id)?.venues.get(id) || null,
      people: state.people.get(r.id) || null, peopleMeta: state.peopleMeta, peopleState: state.peopleErr.has(r.id) ? 'error' : 'loading', reach: state.reach, mapTab: state.mapTab,
      residentsHTML: residentsHTML(r.id), character: state.character, characterState: state.characterErr ? 'error' : 'loading',
      profile: state.profile, profileState: state.profileErr ? 'error' : 'loading'});
    $('map-aha').hidden = true;
  } else {
    state.overview = buildOverview(state.model, {rows: state.rows, province: state.province, ds: lensDs(), pending: state.pending});
    state.overview.searching = Boolean(state.search || state.kind);
    const g = openPlace();
    html = g ? (g.kinds.length ? renderOutside(state.gather, state.model, g) : renderArea(state.areas, state.model, g)) + keySection(state.gather, state.model, state.province, {limit: 5}) : renderOverview(state.overview, state.model, {keyHTML: state.search || state.kind ? '' : keySection(state.gather, state.model, state.province), fillOf: fillOfRow, ctx: panelCtx(), around: state.around, contextHTML: contextHTML(state.province || 'TH')});
    renderMapAha(state.overview);
  }
  // (0.7.0) a re-render of the same view (a file arriving, a switch pressed) keeps the folds the reader opened and the
  // control that had the focus; a new view starts closed at the top
  const same = renderPanel.lastKey === `${r || openPlace() ? 'neighborhood' : 'overview'}:${state.nb}${state.out}:${state.province}:${state.lens}`;
  const kept = same ? keepPlace(view) : null;
  view.innerHTML = html;
  if (kept) restorePlace(view, kept);
  watchMapNames(view);   // (0.7.2) the names over the round map, fitted at the width the panel draws it
  market.mount(view, marketView());
  if (r) { ensureLogos(r); ensurePeople(r); ensureResidents(r.id); ensurePlaces(r.id); ensureCharacter(); ensureProfile(); }
  const mode = r || openPlace() ? 'neighborhood' : 'overview';
  view.dataset.mode = mode;
  $('panel').dataset.mode = mode;
  $('sheet-back').hidden = !r && !state.province;
  // (0.4.0, D-5) a neighbourhood: the dataset heading, the search and the filters step aside (kept for screen
  // readers, styles.css) and the back button sits in the breadcrumb's row, as Shopping Center's venue panel
  $('panel-back').hidden = !r && !openPlace();
  const key = `${mode}:${state.nb}${state.out}:${state.province}:${state.lens}`;
  if (key !== renderPanel.lastKey) { $('panel').scrollTop = 0; setSheet(restSheet()); state.readerPitch = false; state.readerMovedAt = 0; }
  renderPanel.lastKey = key;
}

/** The open folds (by class and order) and the focused control (by id or action and value) of the panel. */
function keepPlace(view) {
  const foldKey = el => { const same = [...view.querySelectorAll('details')].filter(x => x.className === el.className); return `${el.className}|${same.indexOf(el)}`; };
  const open = [...view.querySelectorAll('details[open]')].map(foldKey);
  const a = document.activeElement;
  let focus = null;
  if (a && view.contains(a)) {
    if (a.id) focus = `#${CSS.escape(a.id)}`;
    else if (a.matches('#residents-trend [data-residents-measure]')) focus = `#residents-trend [data-residents-measure="${CSS.escape(a.dataset.residentsMeasure)}"]`;
    else if (a.matches('#residents-trend [data-trend-chip]')) focus = `#residents-trend [data-trend-chip="${CSS.escape(a.dataset.trendChip)}"]`;
    else if (a.matches('#residents-trend .trend-plot')) focus = '#residents-trend .trend-plot';
    else if (a.matches('#place-history [data-place-view]')) focus = `#place-history [data-place-view="${CSS.escape(a.dataset.placeView)}"]`;
    else if (a.matches('#place-history [data-trend-chip]')) focus = `#place-history [data-trend-chip="${CSS.escape(a.dataset.trendChip)}"]`;
    else if (a.matches('#place-history .trend-plot')) focus = '#place-history .trend-plot';
    else if (a.dataset.action) focus = `[data-action="${CSS.escape(a.dataset.action)}"]${a.dataset.value != null ? `[data-value="${CSS.escape(a.dataset.value)}"]` : ''}`;
    else if (a.tagName === 'SUMMARY' && a.parentElement?.tagName === 'DETAILS') focus = {fold: foldKey(a.parentElement)};
  }
  return {open, focus};
}
function restorePlace(view, {open, focus}) {
  const folds = [...view.querySelectorAll('details')];
  const byKey = new Map(folds.map(el => [`${el.className}|${folds.filter(x => x.className === el.className).indexOf(el)}`, el]));
  for (const k of open) { const el = byKey.get(k); if (el) el.open = true; }
  if (!focus) return;
  const el = typeof focus === 'string' ? view.querySelector(focus) : byKey.get(focus.fold)?.querySelector('summary');
  el?.focus({preventScroll: true});
}

/** The phone's first finding on the map (the dock): the overview's Aha in one line. */
function renderMapAha(o) {
  const el = $('map-aha');
  if (!o?.count || !(o.lens || o.lead)) { el.hidden = true; return; }
  el.hidden = $('panel').classList.contains('is-open');
  const crumb = `<p class="map-aha-crumb">${esc(breadcrumbText(buildBreadcrumb({province: state.province})))}</p>`;
  const where = state.province ? L(`ใน${provinceName(state.province)}`, ` in ${provinceName(state.province)}`) : L('ทั้งประเทศ', ' nationwide');
  if (o.lens) {
    const ds = o.lens.ds, best = o.lens.ranking[0];
    el.innerHTML = `<div>${crumb}<h2><span class="nowrap">${sharePct(o.lens.share)}</span> ${esc(L(`ของ${ds.nameTh}ที่มีพิกัด${where} อยู่ในย่าน`, `of ${dsName(ds)} records with a location${where} lie in neighbourhoods`))}</h2>${best ? `<p>${esc(L('แน่นที่สุด', 'Densest'))}: <span>${esc(best.row.name)}</span></p>` : ''}</div><button type="button" class="btn" data-action="open-sheet">${L('ดู', 'View')}</button>`;
    return;
  }
  el.innerHTML = `<div>${crumb}<h2><span class="nowrap">${sharePct(o.lead.share)}</span> ${esc(L(`ของ${o.lead.ds.nameTh}ที่มีพิกัด${where} อยู่ในย่าน ${num(o.count)} แห่ง`, `of ${dsName(o.lead.ds)} records with a location${where} lie in ${num(o.count)} neighbourhoods`))}</h2><p>${esc(L(`ย่านกินพื้นที่ ${sharePct(o.areaShare)}`, `covering ${sharePct(o.areaShare)} of the area`))}</p></div><button type="button" class="btn" data-action="open-sheet">${L('ดู', 'View')}</button>`;
}

/** Search and lens as chips under the filters (clear one by one). */
function renderFilterSummary() {
  const chips = [];
  if (state.search) chips.push({label: `“${state.search}”`, action: 'clear-search'});
  if (state.kind) chips.push({label: kindLabel(state.kind), action: 'clear-kind'});
  if (state.province) chips.push({label: provinceName(state.province), action: 'leave-province'});
  const ds = lensDs();
  if (ds) chips.push({label: dsName(ds), action: 'clear-lens'});
  $('filter-chips').innerHTML = renderFilterChips(chips);
  const active = [state.province, state.search, state.kind].filter(Boolean).length;
  $('filter-count').textContent = active ? `(${num(active)})` : '';
}

/* ---------- actions ---------- */
function selectNb(id, {fit = true} = {}) {
  const r = rowById(id);
  if (!r) return;
  // A neighbourhood opens on its own highlight (0.1.4): the pick made in another one does not follow.
  if (r.id !== state.nb) state.focus = '';
  state.nb = r.id;
  state.province = r.province;
  // The search found it: it gives way, so the province behind the neighbourhood reads whole (the browser's back button
  // returns to the search, which is in the address of the previous entry).
  state.search = '';
  // On a phone the sheet opens first, so the outline is fitted to the map the sheet leaves free (0.2.3).
  openMobilePanel({frame: false});
  update({fit});
  announce(`${L('ย่าน', 'Neighbourhood')} · ${r.name} · ${provinceName(r.province)}`);
}

/** (0.22.0) A place the registry does not have: its draft outline on the map, what gathers there in the panel. */
function openOutside(id, {fit = true} = {}) {
  const g = state.gather?.outById.get(id);
  if (!g) return;
  state.nb = ''; state.search = ''; state.kind = ''; state.province = g.province; state.out = g.id;
  openMobilePanel({frame: false});
  update({fit});
  announce(g.name);
}
function closeOutside() { state.out = ''; update({fit: true}); }
/** (0.24.0) A part of the open neighbourhood: its outline and its number stand out and the map goes there; pressed again, the whole neighbourhood is back. */
const partsOf = id => state.areas?.parts.get(id) || [];
const showParts = () => { const list = partsOf(state.nb); state.partLayers?.show(list.length > 1 ? list : [], state.part); };
function openPart(id, {toggle = true} = {}) {
  const p = partsOf(state.nb).find(x => x.id === id);
  if (!p) return;
  state.part = toggle && state.part === id ? '' : id;
  update({fit: true});
  announce(state.part ? p.name : openRow()?.name || '');
}
/** data/gatherings.json once, after the page reads: the blocks and the dashed outlines come when it does; without it the page is as before. */
function loadGatherings() {
  // the areas (data/areas.json, 0.24.0) come with them: without that file the page has the gatherings alone
  const areas = fetchJSON(`data/areas.json${V()}`).then(decodeAreas).catch(e => { console.warn('Areas unavailable', e); return null; });
  Promise.all([fetchJSON(`data/gatherings.json${V()}`), areas]).then(([json, found]) => {
    state.areas = found;
    state.gather = joinOutside(decodeGatherings(json), found);
    for (const g of state.gather.outside) state.outlineById.set(g.id, {type: 'Feature', properties: {id: g.id}, geometry: {type: 'Polygon', coordinates: [lineOf(g)]}});
    const asked = state.outAsked, part = state.partAsked; state.outAsked = ''; state.partAsked = '';
    if (part && found?.partOf.get(part) === state.nb) state.part = part;
    installOutsideLayers();
    const holder = asked && !state.nb ? found?.partOf.get(asked) : '';         // a short link names a part alone (/district/A…): it opens in the neighbourhood that holds it
    if (holder && rowById(holder)) { state.nb = holder; state.province = rowById(holder).province; state.part = asked; update({fit: true}); }
    else if (asked && state.gather.outById.has(asked) && !state.nb) openOutside(asked); else update({fit: Boolean(state.part)});
  }).catch(e => { state.outAsked = ''; state.partAsked = ''; console.warn('Gatherings unavailable', e); });
}
function installOutsideLayers() {
  if (!state.loaded || !state.gather || state.outLayers) return;
  try { state.outLayers = installOutside(state.map, state.gather, {before: MASSING_BEFORE, ink: cssVar('--text-secondary', '#4E5B52'), selected: cssVar('--map-selected-stroke', '#176B82')}); state.outLayers.select(state.out); }
  catch (e) { console.warn('Outside outlines unavailable', e); }
  if (state.areas) {
    try { state.partLayers = installParts(state.map, {before: MASSING_BEFORE, ink: cssVar('--text-primary', '#182327'), paper: cssVar('--surface-card', '#FFFFFF'), selected: cssVar('--map-selected-stroke', '#176B82')}); showParts(); }
    catch (e) { console.warn('Outlines of the parts unavailable', e); }
  }
  $('legend-outside').hidden = false;
}

function selectProvince(code) {
  const p = provinceByCode(code);
  if (!p) return;
  state.province = p.code; state.nb = ''; state.out = '';
  update({fit: true});
  announce(provinceName(p.code));
}

function leaveProvince() {
  state.province = ''; state.nb = '';
  update({fit: true});
}

function goBack() {
  if (state.nb) { state.nb = ''; update({fit: true}); return; }
  if (state.out) { closeOutside(); return; }
  if (state.province) leaveProvince();
}

/**
 * The reading of «ขอบเดินถึง» (0.4.0, NL-05): inside, or within 400 m or 800 m around. The table stresses that column,
 * the map draws the line at that distance and frames it whole; inside draws no line and frames the outline.
 */
function setDistance(value) {
  const next = aroundDistance(value);
  if (next === state.distance) return;
  state.distance = next;
  update();
  // the switch was redrawn with the panel: the focus goes back to the button just pressed
  document.querySelector(`#panel-view [data-action="set-around"][data-value="${next}"]`)?.focus({preventScroll: true});
  // one camera move: fitNb frames now when the line is known (or inside), else once it arrives (ensureRing)
  if (state.nb) { const r = openRow(); ensureRing(r); if (state.loaded) fitNb(r); }
  // (0.7.5) the line is drawn straight from the outline; the figures count across a river through the crossings
  const ruled = Boolean(state.around?.meta?.crossing);
  announce(next === 'in' ? L('ในย่าน', 'Inside') : ruled
    ? L(`ขอบเดินถึง ${num(+next)} ม. · เส้นวาดตรงจากขอบย่าน ตัวเลขนับอีกฝั่งแม่น้ำผ่านทางข้าม ไม่ใช่ระยะเดินจริง`, `Walkable edge ${num(+next)} m · the line is drawn straight from the outline; the figures count across a river through a crossing, not a walking route`)
    : L(`ขอบเดินถึง ${num(+next)} ม. · เส้นตรงจากขอบย่าน ไม่ใช่ระยะเดินจริง`, `Walkable edge ${num(+next)} m · a straight line from the outline, not a walking route`));
}

/** A glance tile goes to its dataset's row of the table and moves the focus there (the row's own button). */
function jumpToAround(dsId) {
  // (0.6.0) the dataset's row on the axes; a dataset with no row there (none inside, or out of scope) in the table folded
  // under them, opened first
  let el = document.getElementById(`axis-${dsId}`);
  if (!el) {
    el = document.getElementById(`around-${dsId}`);
    const fold = el?.closest('details');
    if (fold) fold.open = true;
  }
  if (!el) return;
  el.scrollIntoView({block: 'center', behavior: reduced() ? 'auto' : 'smooth'});
  el.focus({preventScroll: true});
}

/**
 * A neighbourhood's people, records, logos, rings and residents trend arrive in one file, data/hood/<id>.json
 * (scripts/pack-hoods.py · the portal's host counts files): fetched once, each loader takes its own member. A failed
 * fetch is forgotten, so the panel's «ลองอีกครั้ง» fetches again.
 */
const hoodLoads = new Map();
function hoodPart(id, kind) {
  if (!hoodLoads.has(id)) {
    hoodLoads.set(id, fetchJSON(`data/hood/${encodeURIComponent(id)}.json${V()}`)
      .catch(e => { hoodLoads.delete(id); throw e; }));
  }
  return hoodLoads.get(id).then(pack => {
    if (!pack || pack.id !== id || !(kind in pack)) throw new Error(`No ${kind} in the neighbourhood file`);
    return pack[kind];
  });
}

/** The line of the open neighbourhood at the chosen distance (the rings of data/hood/<id>.json, once per neighbourhood). */
/**
 * «ใครอยู่ตรงนี้» of a neighbourhood (0.7.0): its file and, once, the meta beside it; the panel says it is loading, and on
 * failure says so with a button to try again (the rest of the panel stays whole).
 */
function ensurePeople(r) {
  if (!r || state.people.has(r.id) || state.peopleLoading.has(r.id) || state.peopleErr.has(r.id)) return;
  state.peopleLoading.add(r.id);
  const meta = state.peopleMeta ? Promise.resolve(state.peopleMeta) : fetchJSON(`data/people/meta.json${V()}`);
  Promise.all([meta, hoodPart(r.id, 'people')])
    .then(([m, json]) => {
      const rec = decodePeople(json, r.id);
      if (!rec || !m?.schema) throw new Error('Invalid people file');
      state.peopleMeta = m;
      registerPlaceNames(rec);
      state.people.set(r.id, rec);
      if (state.nb === r.id && mapTabOf(rec.map, state.mapTab) !== state.mapTab) { state.mapTab = mapTabOf(rec.map, state.mapTab); saveURL(); }
    })
    .catch(e => { partial('people'); console.warn('People figures unavailable', r.id, e); state.peopleErr.add(r.id); })
    .finally(() => { state.peopleLoading.delete(r.id); if (state.nb === r.id) renderPanel(); });
}
function residentsHTML(id) {
  const r = state.residents;
  return residentsSection(r.byId.get(id), r.meta, {measure: r.measure, chip: r.chip, lang: LANG, failed: r.failed.has(id)});
}

/** The trend uses the same neighbourhood request as the people tiles, with one shared metadata request. */
let residentsMetaLoad;
function ensureResidents(id) {
  const r = state.residents;
  if (r.byId.has(id) || r.loading.has(id) || r.failed.has(id)) return;
  r.loading.add(id);
  const meta = r.meta ?? (residentsMetaLoad ??= fetchJSON(`data/residents/meta.json${V()}`).finally(() => {
    residentsMetaLoad = null;
  }));
  Promise.all([meta, hoodPart(id, 'residents')])
    .then(([meta, pack]) => {
      if (!validResidents(pack, meta, id)) throw new Error('Invalid neighbourhood residents trend');
      r.meta = meta;
      r.byId.set(id, pack);
    })
    .catch(error => { r.failed.add(id); console.warn('Residents trend unavailable', error); })
    .finally(() => { r.loading.delete(id); if (state.nb === id) renderPanel(); });
}

/**
 * (0.14.0 · TS-101) Place histories inside the outline (js/place-history.js, the same file in Shopping Center): students
 * by year, centres by the year they opened and the latest staff round of health facilities, from the places member of
 * the neighbourhood's pack and one meta file. On failure the section says so with a retry; the rest of the panel stays.
 */
function placesHTML(id) {
  const p = state.places;
  // (0.23.0) admitted between two data rounds: its places' histories are counted with everyone's in the next one
  if (p.byId.get(id)?.later) return `<section class="trend place-history" id="place-history"><h4>${L('สถานที่ในย่านนี้เปลี่ยนไปอย่างไร', 'How the places in the neighbourhood have changed')}</h4><p class="hint" data-state="not_yet">${L('ย่านนี้เพิ่งรับเข้าทะเบียน ประวัติโรงเรียน สถานี และศูนย์จะนับพร้อมทุกย่านในรอบข้อมูลถัดไป', 'Admitted to the registry in this release: the histories of its schools, stations and centres are counted with every neighbourhood in the next data round')}</p></section>`;
  return placesSection(p.byId.get(id), p.meta, {
    title: {th: 'สถานที่ในย่านนี้เปลี่ยนไปอย่างไร', en: 'How the places in the neighbourhood have changed'},
    scope: {th: 'ในขอบย่าน', en: 'inside the neighbourhood outline'},
    view: p.view, chip: p.chip, lang: LANG, failed: p.failed.has(id)});
}
let placesMetaLoad;
function ensurePlaces(id) {
  const p = state.places;
  if (p.byId.has(id) || p.loading.has(id) || p.failed.has(id)) return;
  p.loading.add(id);
  const meta = p.meta ?? (placesMetaLoad ??= fetchJSON(`data/places/meta.json${V()}`).finally(() => { placesMetaLoad = null; }));
  Promise.all([meta, hoodPart(id, 'places')])
    .then(([m, entry]) => {
      if (!validPlacesMeta(m) || !validPlaceEntry(entry, m)) throw new Error('Invalid neighbourhood place history');
      p.meta = m;
      p.byId.set(id, entry);
    })
    .catch(error => { p.failed.add(id); partial('places'); console.warn('Place history unavailable', error); })
    .finally(() => { p.loading.delete(id); if (state.nb === id) renderPanel(); });
}

/** «ความเป็นย่าน» (0.7.10): the three levels of every neighbourhood, once; on failure the section says so with a retry. */
function ensureCharacter() {
  if (state.character || state.characterLoading || state.characterErr) return;
  state.characterLoading = true;
  fetchJSON(`data/character.json${V()}`)
    .then(json => { state.character = decodeCharacter(json); })
    .catch(e => { partial('character'); console.warn('Character levels unavailable', e); state.characterErr = true; })
    .finally(() => { state.characterLoading = false; if (state.nb) renderPanel(); });
}
/** (0.9.0) The profile of every neighbourhood, once; on failure its parts of the panel stay away (the rest stays whole). */
function ensureProfile() {
  if (state.profile || state.profileLoading || state.profileErr) return;
  state.profileLoading = true;
  fetchJSON(`data/profile.json${V()}`)
    .then(json => { state.profile = decodeProfile(json); if (!state.profile) throw new Error('Invalid profile file'); })
    .catch(e => { partial('profile'); console.warn('Profile unavailable', e); state.profileErr = true; })
    .finally(() => { state.profileLoading = false; if (state.nb) renderPanel(); });
}
/** The scale of «ใครอยู่ตรงนี้» (in · 1 · 3 · 5 km from the edge); the focus goes back to the button pressed. */
function setReach(value) {
  const next = validReach(value);
  if (next === state.reach) return;
  state.reach = next;
  renderPanel();
  saveURL();
  document.querySelector(`#panel-view [data-action="set-reach"][data-value="${next}"]`)?.focus({preventScroll: true});
  announce(reachWords(next));
}
/** The tab of the round map (visit · work · res). */
function setMapTab(value) {
  const next = validMap(value);
  if (next === state.mapTab) return;
  state.mapTab = next;
  renderPanel();
  saveURL();
  document.querySelector(`#panel-view [data-action="set-map"][data-value="${next}"]`)?.focus({preventScroll: true});
}

function ensureRing(r) {
  if (!r || state.distance === 'in' || state.rings.has(r.id) || state.ringsLoading.has(r.id)) return;
  state.ringsLoading.add(r.id);
  // the open neighbourhood's line is framed when it arrives, unless the reader moves the map meanwhile (movestart)
  if (r.id === state.nb) state.frameOnRing = r.id;
  hoodPart(r.id, 'rings')
    .then(json => { if (json?.id === r.id && json.rings) state.rings.set(r.id, json.rings); else throw new Error('Invalid ring file'); })
    .catch(e => { partial('rings'); console.warn('Surroundings line unavailable', r.id, e); state.rings.set(r.id, null); })
    .finally(() => {
      state.ringsLoading.delete(r.id);
      if (state.nb !== r.id) return;
      if (state.loaded) {
        updateSpatialLayers();
        if (state.frameOnRing === r.id) fitNb(r);
      }
      if (state.frameOnRing === r.id) state.frameOnRing = '';
      renderLegend();
    });
}
/** The ring geometry the map draws now (none inside, without a neighbourhood, or before its file arrives). */
const ringGeometry = () => (state.nb && state.distance !== 'in' ? state.rings.get(state.nb)?.[state.distance] || null : null);

function setLens(id) {
  state.lens = state.model.dsById.has(id) ? id : '';
  // With a neighbourhood open, the set being read is also the set its records show (resolveChosen; the bar follows).
  if (state.nb) state.focus = '';
  update();
  const ds = lensDs();
  announce(ds ? L(`ระบายสีย่านตาม${ds.nameTh}`, `Neighbourhoods coloured by ${dsName(ds)}`) : L('ระบายสีตามจุดเด่น', 'Coloured by highlights'));
}

function compareSet(ids, {open = true} = {}) {
  state.compare = [...new Set(ids)].filter(id => rowById(id)).slice(0, COMPARE_MAX);
  update();
  if (open) openInsights(true, {fit: false});
  if (state.compare.length > 1 && state.loaded && !state.nb) fitRows(compareRows(), {maxZoom: 14});
}

/** The top three of the view: under a lens the densest (ranked), else the most distinctive. */
function compareTop(dsId = '') {
  const ds = dsId ? state.model.dsById.get(dsId) : lensDs();
  const list = ds
    ? buildOverview(state.model, {rows: state.rows, province: state.province, ds}).lens.ranking.map(x => x.row)
    : (state.overview?.multi?.length ? state.overview.multi : [...state.rows].sort((a, b) => b.strong - a.strong));
  compareSet(list.slice(0, 3).map(r => r.id));
}

function onPanelAction(event) {
  const residentsMeasure = event.target.closest('#residents-trend [data-residents-measure]');
  const residentsChip = event.target.closest('#residents-trend [data-trend-chip]');
  if (residentsMeasure || residentsChip) {
    const attr = residentsMeasure ? 'data-residents-measure' : 'data-trend-chip';
    const value = (residentsMeasure || residentsChip).getAttribute(attr);
    if (residentsMeasure) state.residents.measure = value;
    else state.residents.chip = value;
    renderPanel();
    document.querySelector(`#residents-trend [${attr}="${CSS.escape(value)}"]`)?.focus({preventScroll: true});
    return;
  }
  // (0.14.0 · TS-101) the views of the place histories and their range chips
  const placeView = event.target.closest('#place-history [data-place-view]');
  const placeChip = event.target.closest('#place-history [data-trend-chip]');
  if (placeView || placeChip) {
    const attr = placeView ? 'data-place-view' : 'data-trend-chip';
    const value = (placeView || placeChip).getAttribute(attr);
    if (placeView) { state.places.view = value; state.places.chip = ''; } else state.places.chip = value;
    renderPanel();
    document.querySelector(`#place-history [${attr}="${CSS.escape(value)}"]`)?.focus({preventScroll: true});
    return;
  }
  // (0.12.0 · TS-68) the switch of the area's views and the range chips of the view on show
  const ctxView = event.target.closest('#ctx-trend [data-context-view]');
  const ctxChip = event.target.closest('#ctx-trend [data-trend-chip]');
  if (ctxView || ctxChip) {
    if (ctxView) { state.context.view = ctxView.dataset.contextView; state.context.chip = ''; } else state.context.chip = ctxChip.dataset.trendChip;
    renderPanel();
    const key = ctxView ? `[data-context-view="${CSS.escape(ctxView.dataset.contextView)}"]` : `[data-trend-chip="${CSS.escape(ctxChip.dataset.trendChip)}"]`;
    document.querySelector(`#ctx-trend ${key}`)?.focus({preventScroll: true});
    return;
  }
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const {action, id, value} = el.dataset;
  if (el.tagName === 'A' && el.getAttribute('href')) return;
  event.preventDefault();
  if (action === 'select-nb') selectNb(id);
  else if (action === 'open-outside') openOutside(id);
  else if (action === 'close-outside') closeOutside();
  else if (action === 'open-part') openPart(id);
  else if (action === 'select-province' || action === 'crumb-province') { if (action === 'crumb-province' && !state.nb && state.province === id) return; selectProvince(id); }
  else if (action === 'crumb-country' || action === 'leave-province') leaveProvince();
  else if (action === 'crumb-zone') { if (state.nb || state.out) fitMap(); }
  else if (action === 'set-lens') { setLens(state.lens === value && el.closest('.share-list') ? '' : value); }
  else if (action === 'set-around') setDistance(value);
  else if (action === 'set-reach') setReach(value);
  else if (action === 'set-map') setMapTab(value);
  else if (action === 'people-retry') { const r = openRow(); if (r) { state.peopleErr.delete(r.id); renderPanel(); $('nb-people')?.focus({preventScroll: true}); } }
  else if (action === 'residents-retry' && state.nb) {
    state.residents.failed.delete(state.nb);
    renderPanel();
    $('residents-trend-title')?.focus({preventScroll: true});
  }
  else if (action === 'places-retry' && state.nb) {
    state.places.failed.delete(state.nb);
    renderPanel();
    $('place-history-title')?.focus({preventScroll: true});
  }
  else if (action === 'character-retry') { state.characterErr = false; renderPanel(); $('nb-character')?.focus({preventScroll: true}); }
  else if (action === 'around-jump') jumpToAround(value);
  else if (action === 'clear-lens') setLens('');
  else if (action === 'clear-search') { state.search = ''; update({fit: true}); }
  else if (action === 'clear-kind') { state.kind = ''; update({fit: true}); }
  else if (action === 'set-kind') { state.kind = KINDS.includes(value) ? value : ''; state.nb = ''; update({fit: true}); announce(state.kind ? kindLabel(state.kind) : L('ทุกย่าน', 'Every neighbourhood')); }
  else if (action === 'cmp-add') compareSet([...state.compare, id]);
  else if (action === 'cmp-remove') compareSet(state.compare.filter(x => x !== id), {open: state.compare.length > 1});
  else if (action === 'cmp-clear') compareSet([], {open: false});
  else if (action === 'cmp-top') compareTop(value);
  else if (action === 'cmp-similar') { const r = rowById(id); const sim = state.profile?.rows.get(id)?.sim || []; if (r) compareSet([r.id, ...sim.map(x => x[0]).filter(x => rowById(x)).slice(0, 3)]); }
  else if (action === 'goto-personas') { const sec = $('nb-personas'); if (sec) { sec.scrollIntoView({block: 'start', behavior: reduced() ? 'auto' : 'smooth'}); const h = sec.querySelector('h3'); h?.setAttribute('tabindex', '-1'); h?.focus({preventScroll: true}); } }
  else if (action === 'open-table') openTable();
  else if (action === 'open-record') openRecordFromList(+value);
  else if (action === 'open-compare') openInsights(true);
  else if (action === 'open-sheet') openMobilePanel();
  else if (action === 'back') goBack();
}

/**
 * (0.6.0, §4.5) The readout of a matrix cell: the neighbourhood, then the cell in full words (js/visual.js#cellWords),
 * written into the line under its table (aria-live polite) on pointing, tapping or focusing it. The cell's own words
 * stay inside it for screen readers.
 */
function matrixReadout(event) {
  const td = event.target.closest?.('td.mx-c');
  const tr = td?.closest('tr[data-nb]');
  if (!tr) return;
  const row = rowById(tr.dataset.nb), ds = state.model.datasets[td.cellIndex - 1];
  const out = td.closest('.mx-wrap')?.nextElementSibling;
  if (!row || !ds || !out?.classList.contains('mx-readout')) return;
  const text = `${row.name} · ${cellWords(cellOf(state.model, row, ds, state.around), {hl: (row.hl || []).some(h => h.d === ds.id)})}`;
  if (out.textContent !== text) out.textContent = text;
}

/**
 * (0.6.0) The keyboard's way through a matrix: one tab stop per table (js/visual.js#matrix gives the first cell
 * tabindex 0, the others −1); the arrows move one cell, Home and End to the row's first and last, Ctrl+Home and
 * Ctrl+End to the table's; the cell that takes focus becomes the table's tab stop and writes its readout.
 */
function matrixKeys(event) {
  const td = event.target.closest?.('td.mx-c');
  const table = td?.closest('table.mx');
  if (!table || event.altKey || event.metaKey) return;
  const rows = [...table.querySelectorAll('tr[data-nb]')].map(tr => [...tr.querySelectorAll('td.mx-c')]);
  const r = rows.findIndex(cells => cells.includes(td)), c = rows[r]?.indexOf(td);
  if (r < 0 || c < 0) return;
  const last = rows[r].length - 1;
  const to = {
    ArrowLeft: [r, c - 1], ArrowRight: [r, c + 1], ArrowUp: [r - 1, c], ArrowDown: [r + 1, c],
    Home: event.ctrlKey ? [0, 0] : [r, 0], End: event.ctrlKey ? [rows.length - 1, last] : [r, last],
  }[event.key];
  if (!to) return;
  const next = rows[Math.max(0, Math.min(rows.length - 1, to[0]))]?.[Math.max(0, Math.min(last, to[1]))];
  event.preventDefault();
  if (!next || next === td) return;
  for (const cell of table.querySelectorAll('td.mx-c[tabindex="0"]')) cell.tabIndex = -1;
  next.tabIndex = 0;
  next.focus();
}

/* ---------- legend ---------- */
function renderLegend() {
  const ds = lensDs(), steps = $('legend-steps');
  $('legend-title').textContent = ds ? `${dsName(ds)} · ${dsUnit(ds)} ${L('ต่อ ตร.กม.', 'per km²')}` : L('ย่าน · เด่นเรื่องแรก', 'Neighbourhood · first highlight');
  if (ds) {
    const out = state.rows.filter(r => cell(r, ds).state === 'out_of_scope').length;
    const zero = state.rows.some(r => cell(r, ds).state === 'measured_zero');
    steps.innerHTML = state.ramp?.levels.length
      ? `${rampLegendHTML(state.ramp, {zero, zeroTitle: L(`0 ${dsUnit(ds)} ในขอบย่าน`, `0 ${dsUnit(ds)} inside the outline`)})}${out ? `<span class="legend-step legend-out" title="${esc(state.rows.some(r => r.later?.includes(ds.id)) ? L('ชุดนี้ไม่มีข้อมูลในจังหวัดของย่าน หรือยังไม่ได้นับในย่านที่เพิ่มรุ่นนี้', 'This dataset has no data in the neighbourhood’s province, or is not counted yet in one new in this release') : L('ชุดนี้ไม่มีข้อมูลในจังหวัดของย่าน', 'This dataset has no data in the neighbourhood’s province'))}"><i class="legend-outline" aria-hidden="true"></i>${L('ไม่มีข้อมูล', 'No data')}</span>` : ''}`
      : `<span class="hint">${esc(L(`ไม่มี${ds.nameTh}ในขอบย่าน`, `No ${dsName(ds)} inside the outlines`))}</span>`;
  } else {
    steps.innerHTML = `${PILLARS.map(p => `<span class="legend-cat">${cueMarkup(PILLAR_SERIES[p])}${esc(p)}</span>`).join('')}<span class="legend-cat" title="${esc(L('ยังไม่มีชุดข้อมูลไหนเด่นเกินเกณฑ์', 'No dataset stands out above the threshold'))}">${cueMarkup(8, {className: 'cue-none'})}${L('ยังไม่เด่น', 'None yet')}</span>`;
  }
  spaceTicks(steps);
  $('legend-areas').title = ds
    ? L(`สีย่าน = ${ds.nameTh}ต่อ ตร.กม. ของพื้นที่ขอบย่าน · 41 ระดับตามลำดับค่า เทียบย่านในมุมมองนี้ สีเข้ม = แน่น · จุดในแผงข้อมูลเป็นอีกค่าหนึ่ง: ระดับของจำนวนกับความแน่นเฉลี่ยกัน เทียบย่านทั่วประเทศที่มีตั้งแต่ 3 รายการ`, `Colour = ${dsName(ds)} per km² of the outline area · 41 steps by rank among the neighbourhoods in view, darker = denser · the panel's dots read another value: the level of count and density averaged, among the neighbourhoods nationwide with at least 3 records`)
    : L('สีและรูปทรง = หมวดของจุดเด่นแรกของย่าน (Land · Location · Living)', 'Colour and shape = pillar of the neighbourhood’s first highlight (Land · Location · Living)');
  const poiItem = $('legend-poi');
  if (poiItem) poiItem.hidden = !state.nb;
  // (0.4.0) the line of «ขอบเดินถึง», named by its distance, drawn in the key as on the map
  const aroundItem = $('legend-around');
  if (aroundItem) {
    const on = Boolean(ringGeometry());
    aroundItem.hidden = !on;
    if (on) {
      $('legend-around-label').textContent = L(`แนวขอบเดินถึง ${num(+state.distance)} ม.`, `Walkable edge ${num(+state.distance)} m`);
      aroundItem.title = state.around?.meta?.crossing
        ? L(`เส้นวาดตรงจากขอบย่าน ${num(+state.distance)} ม. ไม่ใช่ระยะเดินจริง · ตัวเลขในตาราง «ขอบเดินถึง» นับอีกฝั่งแม่น้ำผ่านทางข้าม`, `Drawn straight ${num(+state.distance)} m from the outline's edge, not a walking route · the figures in the panel's table “The walkable edge” count across a river through a crossing`)
        : L(`เส้นตรงจากขอบย่าน ${num(+state.distance)} ม. ไม่ใช่ระยะเดินจริง · ตัวเลขอยู่ในตาราง «ขอบเดินถึง» ของแผงข้อมูล`, `Straight line ${num(+state.distance)} m from the outline's edge, not a walking route · the figures are in the panel's table “The walkable edge”`);
    }
  }
  const railItem = $('legend-rail'), rail = state.railData?.meta;
  if (railItem) {
    railItem.hidden = !rail;
    if (rail) {
      const date = rail.asOf ? thaiDate(rail.asOf) : '';
      railItem.title = L(`ระบบราง (บริบท ไม่นับรวมในย่าน): เส้นทึบ = เปิดให้บริการ · เส้นประ = กำลังก่อสร้าง · จุดโปร่ง = สถานีของโครงการที่กำลังก่อสร้าง · เส้นบาง = ทางรถไฟจาก OpenStreetMap · สี่เหลี่ยม = ที่หยุดรถไฟทางไกลที่มีเที่ยวตามตาราง · ${rail.dataset?.th || ''} · ${rail.linesSource || ''} · ข้อมูล ${date} · ${rail.boundary?.th || ''} และที่หยุดรถไฟทางไกล ${num(rail.counts?.srtStops || 0)} จุดทั่วประเทศ`,
        `Rail (context, never counted in a neighbourhood): solid = in service · dashed = under construction · hollow dot = station of a project under construction · thin line = railway from OpenStreetMap · square = conventional rail stop with scheduled trips · ${rail.dataset?.en || ''} · OTP GTFS (CC BY 4.0) and project alignments · data of ${date} · ${rail.boundary?.en || ''}, and ${num(rail.counts?.srtStops || 0)} conventional rail stops nationwide`);
    }
  }
  const panel = document.querySelector('.map-panel');
  panel.classList.toggle('is-3d', state.view3d);
  panel.dataset.reading = ds ? 'lens' : 'highlights';
}

/** Ramp tick labels on the ramp's actual width: a label that would touch the one before it steps aside. */
function spaceTicks(root) {
  for (const ramp of root?.querySelectorAll('.ramp-ticks') || []) {
    const ticks = [...ramp.querySelectorAll('.ramp-tick')];
    ticks.forEach(t => t.classList.remove('is-crowded'));
    if (ticks.length < 3 || !ramp.offsetWidth) continue;
    const shown = [ticks[0]];
    for (const t of ticks.slice(1)) {
      const last = t === ticks.at(-1);
      while (shown.length > 1 && shown.at(-1).getBoundingClientRect().right + 4 > t.getBoundingClientRect().left) {
        if (!last) break;
        shown.pop().classList.add('is-crowded');
      }
      if (shown.at(-1).getBoundingClientRect().right + 4 > t.getBoundingClientRect().left && !last) { t.classList.add('is-crowded'); continue; }
      shown.push(t);
    }
  }
}

/* ---------- compare tray ---------- */
function renderCompareTray() {
  const rows = compareRows();
  $('compare-count').textContent = rows.length ? `${num(rows.length)}/${num(COMPARE_MAX)}` : '';
  $('compare-clear').hidden = !rows.length;
  $('chart-scope').textContent = rows.length ? rows.map(r => r.name).join(' · ') : L('ยังไม่ได้เลือกย่าน', 'No neighbourhood chosen yet');
  $('compare-view').innerHTML = renderCompare(buildCompare(state.model, rows), state.model, {max: COMPARE_MAX, around: state.around});
  state.layers?.setCompare(rows.map(r => r.id));
}

function openInsights(open, {fit = true} = {}) {
  $('insight-content').hidden = !open;
  $('insights').classList.toggle('is-collapsed', !open);
  $('toggle-insights').setAttribute('aria-expanded', String(open));
  $('toggle-insights').textContent = open ? L('ย่อ', 'Collapse') : L('เปิด', 'Open');
  requestAnimationFrame(() => {
    syncBottomPanel();
    // Opened by the reader with two or more neighbourhoods in it: frame them above the tray (0.1.1).
    if (fit && open && state.compare.length > 1 && !state.nb && state.loaded && state.map) fitRows(compareRows(), {maxZoom: 14});
  });
}

function syncBottomPanel() {
  const tray = $('insights');
  if (!tray) return;
  document.documentElement.style.setProperty('--bottom-panel-height', `${tray.getBoundingClientRect().height}px`);
  state.provinceLabels?.layout();
  state.nbLabels?.layout();
}

/* ---------- table ---------- */
function openTable() {
  $('results').hidden = false;
  renderTable();
  closeMobilePanel();
  $('toggle-table').focus();
}

function tableOrder() {
  const ds = lensDs();
  const list = [...state.rows];
  if (ds) return list.sort((a, b) => (b.density[ds.id] ?? -1) - (a.density[ds.id] ?? -1) || COLLATOR.compare(a.name, b.name));
  return list.sort((a, b) => b.strong - a.strong || (b.hl?.length || 0) - (a.hl?.length || 0) || COLLATOR.compare(provinceName(a.province), provinceName(b.province)) || COLLATOR.compare(a.name, b.name));
}

function renderTable() {
  renderTable.stale = false;
  const list = tableOrder(), start = state.page * PAGE_SIZE;
  const ds = lensDs();
  $('results-title').textContent = state.province ? L(`ย่านใน${provinceName(state.province)}`, `Neighbourhoods in ${provinceName(state.province)}`) : L('ย่านทั้งประเทศ', 'Neighbourhoods nationwide');
  $('table-hint').textContent = ds
    ? L(`เรียงตาม${ds.nameTh}ต่อ ตร.กม. · ตัวเลข = จำนวนในขอบย่าน · — = ชุดนี้ไม่มีข้อมูลในจังหวัด`, `Sorted by ${dsName(ds)} per km² · figures = records inside the outline · — = no data in the province`)
    : L('เรียงตามจำนวนจุดเด่น · ตัวเลข = จำนวนในขอบย่าน · — = ชุดนี้ไม่มีข้อมูลในจังหวัด · กดชื่อเพื่อดูย่าน', 'Sorted by highlights · figures = records inside the outline · — = no data in the province · choose a name to open it');
  $('result-head').innerHTML = tableHeadHTML(state.model, state.lens);
  $('result-rows').innerHTML = list.slice(start, start + PAGE_SIZE).map(r => tableRowHTML(r, state.model)).join('')
    || `<tr><td colspan="${4 + state.model.datasets.length}">${L('ไม่พบย่านตามตัวกรอง', 'No neighbourhood matches')}</td></tr>`;
  $('page-label').textContent = list.length ? `${num(start + 1)}–${num(Math.min(start + PAGE_SIZE, list.length))} / ${num(list.length)}` : '0';
  $('prev-page').disabled = state.page === 0;
  $('next-page').disabled = start + PAGE_SIZE >= list.length;
}

/* ---------- map: camera ---------- */
function cameraPadding() {
  const height = $('map').clientHeight, tray = $('insights').getBoundingClientRect().height;
  const edge = Math.min(48, Math.max(12, (height - tray) / 6));
  const mapBox = $('map').getBoundingClientRect(), mapTop = mapBox.top, toolbar = document.querySelector('.map-toolbar').getBoundingClientRect();
  const aha = $('map-aha'), legend = $('map-legend');
  // The comparison open on a wide screen (0.1.1): the tray covers the bottom of the map and the legend floats above it
  // at the left, so the view frames the strip above the tray and right of the legend. Framing above the legend left too
  // thin a strip, and the legend moves up only after the tray has opened (syncBottomPanel).
  if (!$('insight-content').hidden && !mobilePortrait()) {
    const chrome = [aha, legend].filter(el => !el.hidden && el.offsetHeight).map(el => el.getBoundingClientRect().right - mapBox.left);
    return {top: Math.max(edge, toolbar.bottom - mapTop + 12 + barRoom()), left: Math.max(edge, ...chrome.map(x => x + 12)), right: edge, bottom: Math.min(height * 0.7, tray + edge)};
  }
  const chromeTop = !aha.hidden && aha.offsetHeight ? aha.getBoundingClientRect().top : legend.offsetHeight ? legend.getBoundingClientRect().top : null;
  let bottom = chromeTop != null ? height - (chromeTop - mapTop) + 12 : tray + edge;
  if (mobilePortrait() && $('panel').classList.contains('is-open')) bottom = Math.max(bottom, Math.round(sheetHeight()) - (window.innerHeight - height - mapTop) + 8);
  return {top: Math.max(edge, toolbar.bottom - mapTop + 12 + barRoom()), left: edge, right: edge, bottom: Math.min(height * 0.7, bottom)};
}
/**
 * The phone sheet's height at rest (0.2.3). Its max-height eases from the overview's 42 % to a neighbourhood's 34 %
 * (styles.css), and a fit made while that ran framed the view above the taller sheet: the easing of max-height is
 * dropped for the read (it settles at once), the slide of the sheet keeps going.
 */
function sheetHeight() {
  const panel = $('panel');
  panel.style.transitionProperty = 'transform';
  const height = panel.getBoundingClientRect().height;
  panel.style.transitionProperty = '';
  return height;
}
/** Room the dataset bar takes under the toolbar while a neighbourhood is open (0.1.3; kept before its records arrive). */
const barRoom = () => (state.nb ? 48 : 0);

function boundsOf(boxes) {
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
  for (const b of boxes) if (b) { w = Math.min(w, b[0][0]); s = Math.min(s, b[0][1]); e = Math.max(e, b[1][0]); n = Math.max(n, b[1][1]); }
  return Number.isFinite(w) ? new maplibregl.LngLatBounds([w, s], [e, n]) : null;
}
const countryBox = () => [[97.34, 5.61], [105.64, 20.47]];

function fitBox(box, {preset = 'plan', maxZoom = 12, minZoom = 4, instant = false} = {}) {
  const b = boundsOf([box]);
  if (!b || !state.map) return;
  fitPitched(state.map, b, {preset, padding: cameraPadding(), maxZoom, minZoom, animate: animate() && !instant, shift: mobilePortrait() ? -0.08 : null});
}

/** Rows framed flat (a province's neighbourhoods, a comparison), never closer than `maxZoom`. */
function fitRows(rows, {maxZoom = 13.5, instant = false} = {}) {
  const b = rowsBounds(rows);
  if (!b) return;
  fitBox([[b[0], b[1]], [b[2], b[3]]], {maxZoom, minZoom: 4.5, instant});
}

/**
 * A neighbourhood fitted to the free map (0.2.3, js/layers.js#framePoints): its outline with a margin is centred in the
 * map the toolbar, the dataset bar, the legend and the phone's sheet leave free, and fills FIT_FILL of it, in the model
 * preset (plan with 3D off). js/shell/camera.js#fitBuilding pans and zooms until it does (fitPitched kept the centre of
 * the outline's box, which a 60° camera shows low: 262 px were free above the largest outline, 36 px below it). On a
 * phone the outline's own margin replaces the 48 px sides of the map, and there is no floor at the phone's 3D focus
 * zoom any more: an outline wider than that view reads whole, its buildings rise when the reader comes closer.
 */
const FIT_FILL = 0.94;
function fitNb(r, {instant = false} = {}) {
  if (!r || !state.map) return;
  // (0.4.0) a distance chosen and its line not here yet: frame once, when the line arrives (ensureRing), never the
  // outline first and the line after — opening a neighbourhood, the switch and back/forward all come this way
  if (r.id === state.nb && state.distance !== 'in' && !state.rings.has(r.id)) { state.frameOnRing = r.id; ensureRing(r); return; }
  const [w, s, e, n] = r.bbox;
  // (0.4.0) with a distance of «ขอบเดินถึง» chosen, the line at that distance is framed whole (NL-05)
  const ring = r.id === state.nb ? ringGeometry() : null;
  const geometry = ring || state.outlineById?.get(r.id)?.geometry || {type: 'Polygon', coordinates: [[[w, s], [e, s], [e, n], [w, n], [w, s]]]};
  const points = framePoints(geometry, ring ? {margin: 0.04} : {});
  if (!points.length) return;
  const map = state.map, pad = cameraPadding(), c = map.getContainer();
  const side = mobilePortrait() ? 12 : null;
  const box = {left: side ?? pad.left, top: pad.top, right: c.clientWidth - (side ?? pad.right), bottom: c.clientHeight - pad.bottom};
  const preset = state.view3d ? 'model' : 'plan';
  fitBuilding(map, points, {box, preset, bearing: CAMERA[preset].bearing, minZoom: 11, maxZoom: FIT_MAX_ZOOM, fill: FIT_FILL, animate: animate() && !instant});
}

function fitMap({instant = false} = {}) {
  if (!state.loaded) return;
  const r = openRow(), part = r && state.part && partsOf(r.id).find(p => p.id === state.part);
  if (part) { fitNb({id: part.id, bbox: boxOf(part)}, {instant}); return; }
  if (r) { fitNb(r, {instant}); return; }
  const g = openPlace();
  if (g) { fitNb({id: g.id, bbox: boxOf(g)}, {instant}); return; }
  // The comparison open: frame the neighbourhoods side by side.
  if (state.compare.length > 1 && !$('insight-content').hidden) { fitRows(compareRows(), {maxZoom: 14, instant}); return; }
  if (state.province) {
    if (state.rows.length) fitRows(state.rows, {instant});
    else { const p = provinceByCode(state.province); if (p?.bbox) fitBox([[p.bbox[0], p.bbox[1]], [p.bbox[2], p.bbox[3]]], {maxZoom: 9, instant}); }
    return;
  }
  if (state.search && state.rows.length && state.rows.length <= 40) { fitRows(state.rows, {instant}); return; }
  fitBox(countryBox(), {maxZoom: 7, instant});
}

/* ---------- map: layers ---------- */
/** Province chips below the neighbourhood zooms: provinces with neighbourhoods in scope, with their count. */
function provinceLabelItems() {
  const counts = new Map();
  for (const r of state.rows) counts.set(r.province, (counts.get(r.province) || 0) + 1);
  return [...counts].sort((a, b) => (b[0] === state.province) - (a[0] === state.province) || b[1] - a[1]).map(([code, n]) => {
    const p = provinceByCode(code);
    return p ? {id: code, name: provinceName(code), value: num(n), state: 'measured', selected: code === state.province, quiet: false, center: p.label,
      title: L(`${provinceName(code)} · ${num(n)} ย่าน`, `${provinceName(code)} · ${num(n)} neighbourhoods`)} : null;
  }).filter(Boolean);
}

/** Neighbourhood chips at the city zooms: name + the reading (the first highlight, or the density under the lens). */
function nbLabelItems() {
  const ds = lensDs();
  const inScope = state.rows;
  const items = inScope.map(r => {
    const c = ds ? cell(r, ds) : null;
    const first = !ds && r.hl?.[0] ? state.model.dsById.get(r.hl[0].d) : null;
    const value = ds ? (c.state === 'measured' ? dens(c.density) : c.state === 'measured_zero' ? '0' : '—') : first ? dsName(first) : '';
    const title = ds
      ? `${r.name} · ${c.state === 'out_of_scope' ? outWords(c, 'ไม่มีข้อมูลในจังหวัด', 'no data in the province') : `${num(c.count || 0)} ${dsUnitN(ds, c.count || 0)} · ${dens(c.density || 0)} ${L('ต่อ ตร.กม.', 'per km²')}`}`
      : `${r.name}${first ? ` · ${L('เด่นเรื่อง', 'stands out for')} ${dsName(first)}` : ''}`;
    const kind = ds ? (c.state === 'measured_zero' ? 'zero' : c.state === 'out_of_scope' ? 'out' : 'measured') : value ? 'text' : 'none';
    return {id: r.id, name: r.name, value, title, state: kind, selected: r.id === state.nb, quiet: false, center: r.ref,
      swatch: state.fills.get(r.id)?.fill || '', rank: r.id === state.nb ? 1e9 : state.compare.includes(r.id) ? 1e8 : ds ? (c.density || 0) : r.strong * 100 + (r.hl?.length || 0)};
  });
  // (0.22.0) the places the registry does not have, after its neighbourhoods; the open one first
  for (const g of ds ? [] : state.gather?.outside || []) {
    if (state.province && g.province !== state.province) continue;
    if (!g.kinds.length) {
      items.push({id: g.id, name: g.name, value: num(g.area.n), title: `${g.name} · ${L('ยังไม่อยู่ในทะเบียนย่าน', 'not in the registry')} · ${L(`ร้านและบริการ ${num(g.area.n)} แห่ง`, `${num(g.area.n)} places`)}`, state: 'none', selected: g.id === state.out, quiet: true,
        center: [g.lon, g.lat], swatch: '', rank: g.id === state.out ? 1e9 : g.area.n / 1e4});
      continue;
    }
    const kinds = L(`${num(g.kinds.length)} ชนิด`, `${num(g.kinds.length)} kinds`);
    items.push({id: g.id, name: g.name, value: kinds, title: `${g.name} · ${L('ยังไม่อยู่ในทะเบียนย่าน', 'not in the registry')} · ${L(`ธุรกิจ${kinds}เกาะกลุ่ม`, `${kinds} of business gather`)}`, state: 'none', selected: g.id === state.out, quiet: false,
      center: [g.lon, g.lat], swatch: '', rank: g.id === state.out ? 1e9 : g.kinds.length});
  }
  return items.sort((a, b) => b.rank - a.rank);
}

function scheduleLabelView() {
  clearTimeout(scheduleLabelView.timer);
  // record names after the neighbourhood chips (they keep clear of the chips' final places)
  scheduleLabelView.timer = setTimeout(() => { if (state.loaded) { state.provinceLabels?.layout(); state.nbLabels?.layout(); state.recordLabels?.layout(); } }, 60);
}

/** Provinces whose building units the massing regions need: the open neighbourhood's, and those under each region. */
function massingProvinces(regions) {
  const codes = new Set([state.province, openRow()?.province].filter(Boolean));
  if (state.locate) {
    for (const ring of regions) {
      if (!ring.length) continue;
      const [w, s, e, n] = ringsBox([ring]);
      for (const p of [[(w + e) / 2, (s + n) / 2], [w, s], [e, s], [e, n], [w, n]]) { const code = state.locate(p); if (code) codes.add(code); }
    }
  }
  return [...codes];
}

/**
 * Where buildings are drawn in full (0.1.4): inside the open neighbourhood's outline only. Owner 2026-11-16 23:28,
 *: surrounding 3D buildings look odd — the University square of surroundings (1 km and more round the
 * subject) rose round every neighbourhood as a block wider than the neighbourhood itself. Round it the basemap's
 * buildings stay quiet and fade with distance (js/massing.js SCENE and FADE_*), as in the Hotel demo.
 */
function subjectRegions() {
  const r = openRow() || openPlace();
  const f = r ? state.outlineById.get(r.id) : null;
  return f ? outerRings(f) : [];
}

/** The camera's square while it looks outside the subject's own focus, from FOCUS_MIN_ZOOM in (js/regions.js). */
function cameraContext(base = subjectRegions()) {
  const map = state.map;
  if (!map || typeof map.getZoom !== 'function') return null;
  return cameraSquare(map.getCenter().toArray(), map.getZoom(), {base, minZoom: FOCUS_MIN_ZOOM});
}

/**
 * The focus tier's regions: the open neighbourhood only. The camera's cell is still followed (cameraKey), so the quiet
 * buildings round the reader come back where the camera has gone (an anchor of the fade, updateSpatialLayers).
 */
function massingRegions() {
  const base = subjectRegions();
  const camera = cameraContext(base);
  state.cameraKey = camera?.key || '';
  state.cameraAway = !!camera;
  return base;
}

/** After a move: read again round the camera when it has left its cell or crossed FOCUS_MIN_ZOOM. */
function followCamera() {
  if (!state.loaded || !state.massing) return;
  if ((cameraContext()?.key || '') !== state.cameraKey) updateSpatialLayers();
}

function updateSpatialLayers() {
  if (!state.loaded || !state.layers) return;
  const L_ = state.layers;
  L_.paint(state.fills);
  L_.setPins(pinCollection(state.model.rows, r => state.fills.get(r.id)?.icon || 'pin:none', r => state.fills.get(r.id)?.sort || 0));
  L_.select(state.nb);
  state.outLayers?.select(state.out);
  showParts();
  L_.setCompare(state.compare);
  L_.setProvince(state.province);
  const r = openRow();
  if (r) { ensureRecords(r); ensureRing(r); }
  L_.setAround(ringGeometry());
  if (state.poiCard && state.poiCard.row?.id !== state.nb) closePoiCard();
  const recs = r ? state.records.get(r.id) : null, chosen = chosenSet();
  state.spots = recs ? spotsOf(recs) : [];
  L_.setPoints(recs ? poiCollection(state.spots, seriesOfDs, {chosen}) : null);
  refreshCondo();
  renderFocusBar();
  state.provinceLabels?.update(provinceLabelItems());
  state.nbLabels?.update(nbLabelItems());
  state.recordLabels?.layout();
  const regions = massingRegions();
  const codes = massingProvinces(regions);
  state.buildingUnits?.ensureMany(codes);
  if (!state.buildingUnits || codes.every(c => state.buildingUnits.settled(c))) {
    const zones = state.buildingUnits?.zonesFor(regions) || [];
    const centre = state.map.getCenter().toArray();
    const anchors = r ? (state.cameraAway ? [r.ref, centre] : [r.ref]) : [centre];
    state.massing?.update({regions, hosts: [], anchors, zones, enabled: true, city: state.view3d, zoom: state.map.getZoom(), latitude: state.map.getCenter().lat})?.catch(e => console.warn('Massing', e));
  }
}

function provinceAt(point) {
  if (!state.locate) return '';
  return state.locate(state.map.unproject(point).toArray());
}

function onMapClick(e) {
  // A record's pin first (0.1.3): its card; a click elsewhere closes an open card and reads the map as before.
  const spots = state.nb ? spotsAt(e.point) : [];
  if (spots.length) { openPoiCard(spots); return; }
  if (state.poiPopup) { closePoiCard(); return; }
  const id = state.layers?.hitTest(e.point);
  if (id && id === state.nb) { const at = state.map.unproject(e.point), p = partAt(partsOf(id), at.lng, at.lat); if (p && p.id !== state.part) openPart(p.id); return; }
  if (id) { selectNb(id); return; }
  if (state.gather && state.map.getZoom() >= OUTLINE_MIN_ZOOM) { const at = state.map.unproject(e.point), g = outsideAt(state.gather, at.lng, at.lat); if (g) { if (g.id !== state.out) openOutside(g.id); return; } }
  if (state.map.getZoom() < OUTLINE_MIN_ZOOM) {
    const code = provinceAt(e.point);
    if (code && code !== state.province) selectProvince(code);
  }
}

function onMapMove(e) {
  onMapMove.point = e.point;
  if (onMapMove.frame) return;
  onMapMove.frame = requestAnimationFrame(() => {
    onMapMove.frame = 0;
    const map = state.map, p = onMapMove.point;
    if (!map || !state.loaded || !p) return;
    const spots = state.nb ? spotsAt(p) : [];
    if (spots.length) {
      state.layers?.hover('');
      hideRailTip();
      if (HOVER() && !state.poiPopup) showTip(spots);
      map.getCanvas().style.cursor = 'pointer';
      return;
    }
    hideTip();
    // A station or stop under the pointer: its name and lines (0.2.3); the neighbourhood under it still answers.
    const rails = HOVER() && !state.poiPopup && state.rail ? state.rail.hit(p) : [];
    if (rails.length) showRailTip(rails); else hideRailTip();
    const id = state.layers?.hitTest(p) || '';
    state.layers?.hover(id && id !== state.nb ? id : '');
    let over = Boolean(id) && id !== state.nb;
    if (!over && map.getZoom() < OUTLINE_MIN_ZOOM) { const code = provinceAt(p); over = Boolean(code) && code !== state.province; }
    map.getCanvas().style.cursor = over ? 'pointer' : '';
  });
}

/* ---------- map: records of the open neighbourhood (0.1.3) ---------- */
const HOVER = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const V = () => (RELEASE ? `?v=${RELEASE}` : '');

/**
 * (0.12.0 · TS-68) How the area has changed: the context Administrative Area publishes, one chart at a time
 * (js/context-trends.js). A neighbourhood reads the district its point stands in (data/hood-districts.json, built by
 * scripts/build-hood-districts.py), or its province where the point is not placed (a small island); the overview reads
 * the province of the filter or the country. Starts the loads the view on show still needs.
 */
function hoodAt(r) {
  const c = state.context;
  if (!c.hoods && c.hoodsState !== 'loading' && c.hoodsState !== 'error') {
    c.hoodsState = 'loading';
    fetchJSON(`data/hood-districts.json${V()}`)
      .then(json => { c.hoods = json; c.hoodsState = 'ready'; })
      .catch(e => { c.hoodsState = 'error'; console.warn('hood districts', e); })
      .finally(() => renderPanel());
  }
  return c.hoods?.map?.[r.id] || r.province;
}
/**
 * (0.17.0 · VP-05) «พื้นที่ที่ย่านตั้งอยู่»: the local government or khwaeng the neighbourhood's reference point stands in,
 * and its province, each a link into Administrative Area (data/admin-units.json, js/admin-units.js; owner 2026-12-25 09:27:
 * a smaller place is a member of the larger, 1 > 2 > 3). Loaded once; a failure is said once and the panel goes on.
 */
function adminHTML(r) {
  const a = state.admin || (state.admin = {doc: null, state: 'idle'});
  if (a.state === 'idle') {
    a.state = 'loading';
    fetchJSON(`data/admin-units.json${V()}`)
      .then(json => { if (!validAdminUnits(json)) throw new Error('Invalid admin units'); a.doc = json; a.state = 'ready'; })
      .catch(e => { a.state = 'error'; partial('admin-units'); console.warn('admin units', e); })
      .finally(() => renderPanel());
  }
  if (!a.doc) return '';
  const pn = provinceName(r.province);
  return adminSectionHTML(r, a.doc, {provinceLabel: L(r.province === 'BKK' || /^กรุงเทพ/.test(pn) ? pn : `จังหวัด${pn}`, pn), en: LANG === 'en'});
}
/**
 * (0.19.0 · VP-07) «โอกาส อุปสรรค ความเสี่ยง»: the evidence the neighbourhood's data files under the Location Intelligence
 * Profile's lenses (js/lens-cards.js, the same file in Shopping Center; data/lens-cards.json, written only by
 * scripts/build-lens-cards.mjs). No score and no data colour: a card is one fact the panel already shows, filed by a
 * fixed rule. Loaded once; a failure is said once and the panel goes on.
 */
function lensHTML(r) {
  const s = state.lensCards; // its own name: `state.lens` is the data set that colours the outlines (0.19.1)
  if (s.state === 'idle') {
    s.state = 'loading';
    fetchJSON(`${LENS_CARDS_FILE}${V()}`, {timeout: 60000})
      .then(json => { if (!validLensCards(json)) throw new Error('Invalid lens cards'); s.doc = freshness.cards(json); s.state = 'ready'; })
      .catch(e => { s.state = 'error'; partial('lens-cards'); console.warn('lens cards', e); })
      .finally(() => renderPanel());
  }
  if (!s.doc) return '';
  return lensCardsHTML(s.doc, r.id, {lang: LANG, hint: L('จากข้อมูลในย่าน รอบย่าน อำเภอ และจังหวัด', 'from the data in and around the neighbourhood, its district and its province')});
}
/**
 * (0.18.0 · VP-02) «จังหวัดนี้เทียบ 77 จังหวัด»: the province's figures against the 77 provinces from Administrative Area
 * (js/province-context.js, the same file in Shopping Center). Read once by URL, as the area trends; a site without
 * Administrative Area shows no block.
 */
function provinceHTML(code) {
  const s = state.pfig || (state.pfig = {doc: null, state: 'idle'});
  if (s.state === 'idle') {
    s.state = 'loading';
    fetchJSON(PROVINCE_FIGURES_FILE, {timeout: 60000})
      .then(json => { if (!validProvinceFigures(json)) throw new Error('Invalid province figures'); s.doc = freshness.figures(json); s.state = 'ready'; })
      .catch(e => { s.state = 'error'; console.warn('province figures', e); })
      .finally(() => renderPanel());
  }
  if (!s.doc || !code) return '';
  const pn = provinceName(code);
  return provinceFiguresHTML(s.doc, code, {lang: LANG, name: L(code === 'BKK' || /^กรุงเทพ/.test(pn) ? pn : `จังหวัด${pn}`, pn), href: adminHref(code, LANG === 'en')});
}
/** A place's name in the page's language: the country, a province, or a district of the placement file. */
function contextName(at) {
  if (at === 'TH') return L('ประเทศไทย', 'Thailand');
  const [code, , district] = at.split('/');
  if (!district) return provinceName(code);
  const d = state.context.hoods?.districts?.[district];
  return d ? L(`${code === 'BKK' ? 'เขต' : 'อำเภอ'}${d[0]}`, d[1]) : at;
}
function contextHTML(at) {
  const c = state.context;
  const view = viewFor(at, c.view);
  loadContext(view.id, contextFile(view.id, at));
  return contextSection(c.docs, at, {view: c.view, chip: c.chip, nameOf: contextName, lang: LANG,
    pending: c.loading, failed: c.failed, heading: (title, hint) => `<div class="section-heading">${heading('history', title)}<span class="hint">${esc(hint)}</span></div>`});
}
/** Fetch one context file once (no release query: the file is Administrative Area's); a 404 is a site without it. */
function loadContext(view, file) {
  const c = state.context;
  if (c.docs.has(file) || c.loading.has(file) || c.failed.has(file)) return;
  c.loading.add(file);
  fetchJSON(file, {timeout: 90000})
    .then(json => {
      const doc = contextDoc(view, json);
      if (!validContext(view, doc)) throw new Error(`Invalid trend file ${file}`);
      c.docs.set(file, doc);
    })
    .catch(e => { c.failed.add(file); console.warn('context trend', e); })
    .finally(() => { c.loading.delete(file); renderPanel(); });
}

/** The set whose records stand out ('' = every set alike): js/records.js resolveChosen. */
function chosenSet() {
  const r = openRow();
  if (!r) return '';
  return resolveChosen(state.focus, {records: state.records.get(r.id) || [], highlights: (r.hl || []).map(h => h.d), lens: state.lens,
    condo: !!(state.condoDs && state.condoNear.get(r.id))});
}

/**
 * (0.5.1) A neighbourhood's logo shard (the logos of data/hood/<id>.json, js/logos.js), once, from the moment it opens: the records
 * take their logos when they are decoded, the centres «รอบย่านนี้» names take theirs in place (the panel keeps its
 * scroll). Optional: without it the names show alone (`partial('logos')`).
 */
function ensureLogos(r) {
  if (!state.logoLoads.has(r.id)) {
    state.logoLoads.set(r.id, hoodPart(r.id, 'logos')
      .then(json => decodeLogoShard(json))
      .catch(e => { partial('logos'); console.warn('Logos unavailable', r.id, e); return null; })
      .then(shard => { state.logoShards.set(r.id, shard); if (state.nb === r.id) patchVenueLogos(shard); return shard; }));
  }
  return state.logoLoads.get(r.id);
}

function patchVenueLogos(shard) {
  if (!shard) return;
  for (const a of document.querySelectorAll('#panel-view .venue-links a[data-venue]')) {
    const logo = shard.venues.get(a.dataset.venue);
    if (logo && !a.querySelector('.logo-plate')) a.insertAdjacentHTML('afterbegin', logoPlate(logo, {height: 16, cls: 'inline-logo'}));
  }
}

/** The open neighbourhood's records (the records of data/hood/<id>.json), once; the map, the bar and the panel list follow. */
function ensureRecords(r) {
  if (!r || state.records.has(r.id) || state.recordsLoading.has(r.id)) return;
  state.recordsLoading.add(r.id);
  Promise.all([hoodPart(r.id, 'records'), ensureLogos(r)])
    .then(([json, shard]) => state.records.set(r.id, decodeRecords(json, state.model, shard)))
    .catch(e => { partial('records'); console.warn('Records unavailable', r.id, e); state.records.set(r.id, []); })
    .finally(() => {
      state.recordsLoading.delete(r.id);
      if (state.nb !== r.id) return;
      if (state.loaded) updateSpatialLayers();
      refreshRecordsList();
    });
  // Whether condominium points lie round it: the cells of its box and 1 km round (the bar offers the set only then).
  if (state.condoDs && !state.condoNear.has(r.id)) {
    const near = growBox(r.bbox, 1000);
    loadCondoCells(cellsIn(near, state.condoDs.meta.cell, state.condoIndex)).then(rows => {
      state.condoNear.set(r.id, rows.some(x => x.lon >= near[0] && x.lon <= near[2] && x.lat >= near[1] && x.lat <= near[3]));
      if (state.nb === r.id) { renderFocusBar(); if (state.focus === CONDO && state.loaded) updateSpatialLayers(); }
    });
  }
}

/** The panel's list of names, swapped in place once the records arrive (the panel keeps its scroll). */
function refreshRecordsList() {
  const r = openRow(), el = document.querySelector('#panel-view .records-details');
  if (!r || !el) return;
  const html = panelListHTML(state.records.get(r.id) ?? null, {open: state.recordsOpen});
  if (html) el.outerHTML = html; else el.remove();
}

/** Condominium cells (data/condo/<cell>.json), each fetched once; resolves to the rows of the cells asked for. */
function loadCondoCells(keys) {
  return Promise.all(keys.map(k => {
    const have = state.condoCells.get(k);
    if (have) return have;
    const p = fetchJSON(`data/condo/${k}.json${V()}`).then(json => decodeCondo(json, state.condoDs))
      .catch(e => { partial('condo'); console.warn('Condominium cell unavailable', k, e); return []; });
    state.condoCells.set(k, p);
    p.then(rows => state.condoCells.set(k, rows));
    return p;
  })).then(parts => parts.flat());
}

/** The condominium points of the cells in view, drawn only while they are the chosen set and a neighbourhood is open. */
function refreshCondo() {
  const L_ = state.layers, map = state.map;
  if (!L_ || !map) return;
  if (chosenSet() !== CONDO || map.getZoom() < POI_MIN_ZOOM - 0.5) { state.condoSpots = []; L_.setCondo(null); updateRecordLabels(); return; }
  const b = map.getBounds(), keys = cellsIn([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()], state.condoDs.meta.cell, state.condoIndex);
  const token = (refreshCondo.token = (refreshCondo.token || 0) + 1);
  loadCondoCells(keys).then(rows => {
    if (token !== refreshCondo.token || !state.layers || chosenSet() !== CONDO) return;
    state.condoSpots = spotsOf(rows);
    state.layers.setCondo(poiCollection(state.condoSpots, seriesOfDs, {chosen: CONDO, dashed: true}));
    updateRecordLabels();
  });
}

/** Names beside pins: the chosen set's (the records' or the condominium points'), or in the all view the venues' (0.4.1). */
function updateRecordLabels() {
  const chosen = chosenSet();
  state.recordLabels?.update(chosen === CONDO ? labelItems(state.condoSpots, CONDO).map(x => ({...x, id: `c${x.id}`}))
    : labelItems(state.spots, chosen));
}

/** The dataset bar on the map: “ทั้งหมด” and the sets of the open neighbourhood (owner 2026-11-16 show one dataset at a time). */
function renderFocusBar() {
  const bar = $('focus-bar'), r = openRow();
  const recs = r ? state.records.get(r.id) : null;
  const sets = recs ? barSets(recs, {highlights: (r.hl || []).map(h => h.d), condo: state.condoDs && state.condoNear.get(r.id) ? state.condoDs : null}) : [];
  const html = sets.length ? barHTML(sets, chosenSet()) : '';
  const fresh = bar.dataset.html !== html;
  if (fresh) {
    const scroll = bar.scrollLeft;
    bar.innerHTML = html;
    bar.dataset.html = html;
    bar.scrollLeft = scroll;
  }
  bar.hidden = !html;
  // the pressed set in sight (an address that opens with one chosen, or a choice made from the panel)
  const on = fresh && bar.querySelector(`[aria-pressed="true"]:not([data-focus="${ALL}"])`);
  if (on && (on.offsetLeft < bar.scrollLeft || on.offsetLeft + on.offsetWidth > bar.scrollLeft + bar.clientWidth)) bar.scrollLeft = on.offsetLeft - 8;
  document.querySelector('.map-panel')?.style.setProperty('--focus-bar-bottom', `${html ? Math.round(bar.getBoundingClientRect().bottom - $('map').getBoundingClientRect().top) : 0}px`);
  updateRecordLabels();
}

function setFocus(id) {
  state.focus = id || '';
  closePoiCard();
  updateSpatialLayers();
  saveURL();
  const ds = id === CONDO ? state.condoDs : state.model.dsById.get(id);
  announce(ds ? L(`แสดง${dsName(ds)}พร้อมชื่อ ชุดอื่นเป็นจุดเล็ก`, `Showing ${dsName(ds)} with names; the other sets as small dots`) : L('แสดงทุกชุดข้อมูลในย่าน', 'Showing every dataset in the neighbourhood'));
}

/**
 * The records' spots under a screen point, nearest first (pins of the neighbourhood, then condominium points). With one
 * set chosen, its pins answer first: the quiet dots answer only where none of its pins is under the pointer.
 */
function spotsAt(point) {
  const spots = (state.layers?.hitPoi(point) || []).map(h => (h.layer === 'condo' ? state.condoSpots[h.id] : state.spots[h.id])).filter(Boolean);
  const chosen = chosenSet(), mine = chosen ? spots.filter(g => g.ds.id === chosen) : [];
  return mine.length ? mine : spots;
}

function showTip(spots) {
  const key = spots.map(g => `${g.ds.id}|${g.lon}|${g.lat}`).join(';');
  if (state.poiTip && state.poiTipKey === key) return;
  hideTip();
  const html = tipHTML(spots);
  if (!html || !state.map) return;
  const el = document.createElement('div');
  el.className = 'poi-tip';
  el.innerHTML = html;
  state.poiTip = new maplibregl.Popup({closeButton: false, closeOnClick: false, closeOnMove: false, focusAfterOpen: false, offset: 14, maxWidth: '280px', className: 'poi-tip-popup'})
    .setLngLat([spots[0].lon, spots[0].lat]).setDOMContent(el).addTo(state.map);
  state.poiTipKey = key;
}
function hideTip() {
  state.poiTip?.remove();
  state.poiTip = null; state.poiTipKey = '';
}

/** The card of a spot (or of the spots under a click): one record → its details; several → their names, each a card. */
function openPoiCard(spots, {index = null} = {}) {
  const items = spots.flatMap(g => g.items);
  if (!items.length || !state.map) return;
  hideTip();
  state.poiCard = {items, at: [spots[0].lon, spots[0].lat], row: openRow()};
  renderPoiCard(index ?? (items.length === 1 ? 0 : -1));
}

function renderPoiCard(index) {
  const c = state.poiCard;
  if (!c || !state.map) return;
  const one = index >= 0 ? c.items[index] : null;
  const el = document.createElement('div');
  el.className = 'poi-card-wrap';
  el.innerHTML = one ? detailHTML(one, {row: c.row, back: c.items.length > 1}) : listHTML(c.items, {row: c.row});
  el.addEventListener('click', ev => {
    const b = ev.target.closest('button[data-poi]');
    if (!b) return;
    ev.preventDefault();
    renderPoiCard(b.dataset.poi === 'list' ? -1 : +b.dataset.poi);
    state.poiPopup?.getElement()?.querySelector('.poi-card button, .poi-card a')?.focus({preventScroll: true});
  });
  const at = one ? [one.lon, one.lat] : c.at;
  state.layers?.markPoi(at);
  if (state.poiPopup) state.poiPopup.setLngLat(at).setDOMContent(el);
  else {
    const docked = mobilePortrait();
    state.poiPopup = new maplibregl.Popup({closeButton: true, closeOnClick: false, focusAfterOpen: true, offset: docked ? 0 : 16, maxWidth: docked ? 'none' : '320px',
      className: `poi-card-popup${docked ? ' is-docked' : ''}`}).setLngLat(at).setDOMContent(el).addTo(state.map);
    const popup = state.poiPopup;
    popup.on('close', () => { if (state.poiPopup !== popup) return; state.poiPopup = null; state.poiCard = null; state.layers?.markPoi(null); });
  }
  announce(one ? `${dsName(one.ds)} · ${recordName(one) || ''}` : L('รายชื่อที่จุดนี้', 'The names at this point'));
}

function closePoiCard() {
  const p = state.poiPopup;
  state.poiPopup = null; state.poiCard = null;
  p?.remove();
  state.layers?.markPoi(null);
}

/** A name of the panel's list: its card on the map (the sheet steps down on a phone so the card can be seen). */
function openRecordFromList(i) {
  const r = openRow(), rec = r && state.records.get(r.id)?.find(x => x.i === i);
  if (!rec) return;
  if (!state.map || !state.loaded) return;
  if (mobilePortrait()) setSheet('peek');
  const spot = state.spots.find(g => g.items.includes(rec));
  const c = state.map.getContainer(), p = state.map.project([rec.lon, rec.lat]);
  if (p.x < 40 || p.y < 80 || p.x > c.clientWidth - 40 || p.y > c.clientHeight - 80) state.map.easeTo({center: [rec.lon, rec.lat], duration: animate() ? 500 : 0});
  openPoiCard(spot ? [spot] : [{ds: rec.ds, lon: rec.lon, lat: rec.lat, items: [rec]}], {index: spot ? spot.items.indexOf(rec) : 0});
}

function installSpatialLayers() {
  const map = state.map;
  state.loaded = true;
  guardRetainedTiles(map, maplibregl.getVersion?.());
  guardElevationFreeze(map, maplibregl.getVersion?.());
  const palette = basemapPalette(theme());
  try {
    state.layers = installNeighborhoodLayers(map, {provinces: state.provincesGeo, outlines: state.outlines, rows: state.model.rows,
      iconOptions: () => ({lut: state.ramp?.lut || [], zero: state.ramp?.zero || {}})});
  } catch (e) { state.layers = null; console.warn('Neighbourhood layers unavailable', e); }
  state.massing = installMassing(map, {
    beforeId: MASSING_BEFORE,
    colors: {quiet: palette.massingQuiet, focus: palette.massingFocus, ground: palette.ground, venue: cssVar('--map-active-layer') || undefined},
    tileUrl: t => (state.tileTemplate ? state.tileTemplate.replace('{z}', t.z).replace('{x}', t.x).replace('{y}', t.y) : ''),
    cmTileUrl, cmAttribution: CM_ATTRIBUTION,
    budget: state.budget.level === 'full' ? null : state.budget,
    onResult: result => {
      const status = $('map-status');
      status.dataset.massing = `${result.features || 0}`;
      status.dataset.cmBuildings = `${result.cm?.kept || 0}`;
    },
  });
  state.rail = null;
  installRail();
  state.outLayers = null; state.partLayers = null; installOutsideLayers();
  updateSpatialLayers();
  if (!state.initialCameraDone) {
    state.initialCameraDone = true;
    const resume = state.resumeView; state.resumeView = null;
    if (resume) state.map.jumpTo(resume);
    else fitMap({instant: true});
  }
  scheduleLabelView();
}

/* ---------- map: rail context (0.2.3, js/rail.js) ---------- */
/** data/rail.json once, after the page reads (the map never waits for it); drawn on every style the map loads. */
function loadRail() {
  fetchJSON(`data/rail.json${V()}`)
    .then(json => { state.railData = decodeRail(json); installRail(); renderLegend(); })
    .catch(e => { partial('rail'); console.warn('Rail context unavailable', e); });
}
function installRail() {
  const map = state.map;
  if (!map || !state.loaded || !state.railData || state.rail) return;
  const meta = state.railData.meta, date = meta.asOf ? thaiDate(meta.asOf) : '';
  try {
    state.rail = installRailLayers(map, state.railData, {lang: LANG, basemapSource: 'openmaptiles',
      beforeGround: map.getStyle()?.layers?.find(l => l.type === 'fill-extrusion')?.id, beforeLabels: MASSING_BEFORE,
      attribution: L(`ระบบราง: CityMETER Transit ${date} จาก GTFS สนข. (CC BY 4.0) และ OpenStreetMap (ODbL)`, `Rail: CityMETER Transit ${date}, from OTP GTFS (CC BY 4.0) and OpenStreetMap (ODbL)`)});
  } catch (e) { state.rail = null; console.warn('Rail layers unavailable', e); }
}
function showRailTip(items) {
  const key = items.map(it => `${it.k}:${it.name}:${it.lines.join('.')}`).join(';');
  if (state.railTip && state.railTipKey === key) return;
  hideRailTip();
  const html = railTipHTML(items, state.railData, {lang: LANG});
  if (!html || !state.map) return;
  const el = document.createElement('div');
  el.className = 'poi-tip rail-tip';
  el.innerHTML = html;
  const at = state.map.unproject([onMapMove.point.x, onMapMove.point.y]);
  state.railTip = new maplibregl.Popup({closeButton: false, closeOnClick: false, closeOnMove: false, focusAfterOpen: false, offset: 12, maxWidth: '260px', className: 'poi-tip-popup rail-tip-popup'})
    .setLngLat(at).setDOMContent(el).addTo(state.map);
  state.railTipKey = key;
}
function hideRailTip() {
  state.railTip?.remove();
  state.railTip = null; state.railTipKey = '';
}

/** The attribution must stay readable: its live height becomes --attrib-height (the phone dock stays above it). */
function trackAttribution(map) {
  const panel = map.getContainer().closest('.map-panel');
  const el = map.getContainer().querySelector('.maplibregl-ctrl-attrib');
  if (!panel || !el) return null;
  const set = () => {
    panel.style.setProperty('--attrib-height', `${Math.ceil(el.getBoundingClientRect().height) + 10}px`);
    panel.classList.toggle('is-attrib-compact', el.classList.contains('maplibregl-compact') && !el.classList.contains('maplibregl-compact-show'));
  };
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(set) : null;
  observer?.observe(el);
  if (typeof MutationObserver === 'function') new MutationObserver(set).observe(el, {attributes: true, attributeFilter: ['class']});
  set();
  return observer;
}

/** The legend's height (--legend-height); its ticks are spaced again on resize. */
function trackLegend() {
  const panel = document.querySelector('.map-panel'), el = $('map-legend');
  if (!panel || !el) return null;
  const set = () => { panel.style.setProperty('--legend-height', `${Math.ceil(el.offsetParent ? el.getBoundingClientRect().height : 0)}px`); spaceTicks(el); };
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(set) : null;
  observer?.observe(el);
  set();
  return observer;
}

const MAP_LOCALE = LANG === 'en' ? {} : {
  'Map.Title': 'แผนที่ย่านและสิ่งที่อยู่ในย่าน', 'NavigationControl.ZoomIn': 'ซูมเข้า', 'NavigationControl.ZoomOut': 'ซูมออก',
  'NavigationControl.ResetBearing': 'หมุนกลับทิศเหนือ (ลากเพื่อหมุนหรือเอียง)', 'Popup.Close': 'ปิด', 'AttributionControl.ToggleAttribution': 'แสดงหรือซ่อนที่มาของแผนที่',
};

function initMap() {
  if (!window.maplibregl) throw new Error('Map library is unavailable');
  try {
    state.mapTheme = theme();
    state.budget = mapBudget();
    state.map = new maplibregl.Map({container: 'map', pixelRatio: budgetPixelRatio(state.budget), maxTileCacheZoomLevels: state.budget.cacheZoomLevels, center: [100.53, 13.74], zoom: 5.4, pitch: 0, maxPitch: 85, attributionControl: {compact: true, customAttribution: L(state.model.meta.attribution || '', 'Neighbourhood outlines: CityMETER central registry (draft) · roads, waterways and buildings used to draw them © OpenStreetMap contributors (ODbL)')}, locale: MAP_LOCALE, style: buildMapStyle(state.mapTheme)});
    state.map.addControl(new maplibregl.NavigationControl({showCompass: true, visualizePitch: true}), 'top-right');
    state.attribObserver = trackAttribution(state.map);
    state.legendObserver ||= trackLegend();
    document.fonts?.ready?.then(() => spaceTicks($('map-legend')));
    state.provinceLabels = installAreaLabels(state.map, $('map'), {className: 'province-label', hostId: 'province-labels', hostLabel: L('จังหวัดบนแผนที่', 'Provinces on the map'), minZoom: 4, maxZoom: 8.5, verb: L('กดเพื่อดูจังหวัด', 'open the province'), onSelect: code => selectProvince(code), reservedBottom: labelBottomSpace, maxLabels: mobilePortrait() ? 10 : 18, avoid: '.focus-bar'});
    state.nbLabels = installAreaLabels(state.map, $('map'), {className: 'neighborhood-label', hostId: 'nb-labels', hostLabel: L('ย่านบนแผนที่', 'Neighbourhoods on the map'), minZoom: 11.5, maxZoom: 24, verb: L('กดเพื่อดูย่าน', 'open the neighbourhood'), onSelect: id => (OUT_ID.test(id) ? openOutside(id) : selectNb(id)), reservedBottom: labelBottomSpace, maxLabels: 36, avoid: '#province-labels .area-label:not([hidden]), .focus-bar'});
    state.recordLabels = installRecordLabels(state.map, $('map'), {onSelect: id => {
      const spot = typeof id === 'string' && id.startsWith('c') ? state.condoSpots[+id.slice(1)] : state.spots[id];
      if (spot) openPoiCard([spot]);
    }, reservedBottom: labelBottomSpace, avoid: '#nb-labels .area-label:not([hidden])', pinRadius: () => ((chosenSet() ? PIN_CHOSEN : PIN) * pinScale(state.map?.getZoom() || 15)) / 2 + 1});
    state.map.on('moveend', scheduleLabelView);
    state.map.on('moveend', followCamera);
    state.map.on('moveend', () => { if (state.nb && chosenSet() === CONDO) refreshCondo(); });
    state.map.getCanvas().addEventListener('mouseleave', () => { hideTip(); hideRailTip(); });
    state.map.on('moveend', tiltWhenNear);
    state.map.on('style.load', installSpatialLayers);
    state.map.on('click', onMapClick);
    state.map.on('mousemove', onMapMove);
    state.map.on('pitchstart', e => { if (e.originalEvent) state.readerPitch = true; });
    // (0.4.0) a reader who moves the map while a line around loads keeps the view: no framing when it arrives
    state.map.on('movestart', e => { if (e.originalEvent) state.frameOnRing = ''; });
    for (const type of ['wheel', 'touchend', 'pointerup', 'dblclick']) state.map.getCanvasContainer().addEventListener(type, () => { state.readerMovedAt = Date.now(); }, {passive: true});
    state.map.on('error', e => { watchBasemap.error(e); console.warn('Map resource', e.error?.message || e); });
    state.map.on('sourcedata', watchBasemap.data);
    state.contextWatch = watchContext(state.map, () => restartMap('context-lost'));
    $('map').dataset.budget = state.budget.level;
    fetch(TILEJSON_URL).then(r => r.json()).then(j => { state.tileTemplate = j.tiles?.[0] || ''; if (state.loaded) updateSpatialLayers(); }).catch(e => { partial('basemap'); console.warn('TileJSON', e); });
  } catch (e) {
    dropMap();
    throw e;
  }
}

function dropMap() {
  state.loaded = false; state.initialCameraDone = false;
  for (const cleanup of [() => state.contextWatch?.(), () => state.attribObserver?.disconnect(), () => state.provinceLabels?.dispose(), () => state.nbLabels?.dispose(), () => state.recordLabels?.dispose(), disposeSpatial, () => state.map?.remove()]) { try { cleanup(); } catch (err) { console.warn('Map cleanup', err); } }
  state.map = null; state.provinceLabels = null; state.nbLabels = null; state.recordLabels = null; state.contextWatch = null; state.attribObserver = null;
  watchBasemap.reset();
}

/** The basemap's own tiles: when they fail and none has arrived, the page says so (`basemap` in PARTIAL). */
const watchBasemap = {
  errors: 0, loaded: false, told: false,
  reset() { this.errors = 0; this.loaded = false; },
  error: e => {
    const w = watchBasemap;
    if (w.loaded || e?.sourceId !== 'openmaptiles') return;
    if (++w.errors >= 3 && !w.told) { w.told = true; partial('basemap'); trouble('basemap-tiles'); }
  },
  data: e => {
    const w = watchBasemap;
    if (w.loaded || e?.sourceId !== 'openmaptiles' || !e.tile || e.tile.state !== 'loaded') return;
    w.loaded = true;
    if (w.told) { w.told = false; window.dispatchEvent(new CustomEvent('citymeter:partial', {detail: {id: 'basemap', resolved: true}})); }
  },
};
function trouble(kind, note = '') { window.dispatchEvent(new CustomEvent('citymeter:map-trouble', {detail: {kind, note}})); }

function restartMap(reason) {
  if (!state.map) return;
  const view = {center: state.map.getCenter(), zoom: state.map.getZoom(), pitch: state.map.getPitch(), bearing: state.map.getBearing()};
  state.mapRestarts = (state.mapRestarts || 0) + 1;
  trouble(reason, `restart ${state.mapRestarts}`);
  dropMap();
  if (state.mapRestarts > 2) {
    const el = $('map-failure');
    el.hidden = false;
    el.innerHTML = `<p>${L('แผนที่หยุดแสดงผล ข้อมูลในแผงและตารางยังใช้งานได้', 'The map stopped drawing; the panel and the table still work')}</p><button type="button" class="btn">${L('เปิดแผนที่อีกครั้ง', 'Open the map again')}</button>`;
    el.querySelector('button').onclick = event => { event.target.disabled = true; state.mapRestarts = 0; startMap(); };
    return;
  }
  state.resumeView = view;
  startMap();
}

async function startMap() {
  const el = $('map-failure');
  try { await loadMapLibrary(); el.hidden = true; initMap(); }
  catch (e) {
    el.hidden = false;
    el.innerHTML = `<p>${L('โหลดแผนที่ไม่สำเร็จ ข้อมูลในแผงและตารางยังใช้งานได้', 'The map did not load; the panel and the table still work')}</p><p class="hint">${esc(mapTrouble(e))}</p><button type="button" class="btn">${L('ลองโหลดแผนที่ใหม่', 'Try the map again')}</button>`;
    el.querySelector('button').onclick = event => { event.target.disabled = true; startMap(); };
    console.warn(e);
  }
}

/** A phone's plan view turns 3D near the buildings once the reader has moved there (the University rule of 2026-11-11). */
const TILT_ZOOM = 14, FLAT_PITCH = 20;
function tiltWhenNear() {
  clearTimeout(state.tiltTimer);
  if (state.readerPitch || Date.now() - (state.readerMovedAt || 0) > 2500) return;
  state.tiltTimer = setTimeout(() => {
    const map = state.map;
    if (!map || state.readerPitch || !state.view3d || !mobilePortrait() || map.isMoving()) return;
    if (map.getZoom() < (state.budget?.focusZoom || TILT_ZOOM) || map.getPitch() >= FLAT_PITCH) return;
    applyPreset(map, 'model', {animate: animate(), duration: 600});
  }, 220);
}

function toggle3d() {
  state.view3d = !state.view3d;
  state.readerPitch = false;
  $('toggle-3d').setAttribute('aria-pressed', String(state.view3d));
  renderLegend();
  updateSpatialLayers();
  if (state.map) {
    if (state.nb) fitNb(openRow());
    else applyPreset(state.map, state.map.getZoom() >= 12 && state.view3d ? 'model' : cameraPreset(), {animate: animate()});
  }
  saveURL();
}

/* ---------- mobile sheet ---------- */
const restSheet = () => (state.nb ? 'peek' : 'half');
function setSheet(next) {
  const panel = $('panel'), grip = $('sheet-grip');
  if (!grip || panel.dataset.sheet === next) return;
  const full = next === 'full', words = full ? L('ย่อแผ่นข้อมูล', 'Shrink the sheet') : L('ขยายแผ่นข้อมูล', 'Expand the sheet');
  panel.dataset.sheet = next;
  grip.setAttribute('aria-expanded', String(full));
  grip.title = words;
  const label = grip.querySelector('.sr-only');
  if (label) label.textContent = words;
  if (!full) panel.scrollTop = 0;
}
const toggleSheet = () => setSheet($('panel').dataset.sheet === 'full' ? restSheet() : 'full');
function installSheetSwipe() {
  const bar = $('sheet-bar'), grip = $('sheet-grip');
  if (!bar || !grip) return;
  let startY = null, pointer = null, swipedAt = 0;
  bar.addEventListener('pointerdown', e => { if (!e.target.closest('#sheet-back, #close-mobile-panel')) { startY = e.clientY; pointer = e.pointerId; } });
  const end = e => {
    if (startY === null || e.pointerId !== pointer) return;
    const dy = e.clientY - startY;
    startY = null;
    if (Math.abs(dy) < 28) return;
    swipedAt = Date.now();
    if (dy < 0) setSheet('full');
    else if ($('panel').dataset.sheet === 'full') setSheet(restSheet());
    else closeMobilePanel();
  };
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', () => { startY = null; });
  grip.addEventListener('click', () => { if (Date.now() - swipedAt > 350) toggleSheet(); });
}
function openMobilePanel({frame = true} = {}) {
  if (!mobilePortrait()) return;
  const wasOpen = $('panel').classList.contains('is-open');
  $('panel').classList.add('is-open');
  $('mobile-panel').setAttribute('aria-expanded', 'true');
  $('map-aha').hidden = true;
  if (frame && !wasOpen && state.loaded && state.nb) fitNb(openRow());
}
function closeMobilePanel() {
  const wasOpen = $('panel').classList.contains('is-open');
  $('panel').classList.remove('is-open');
  $('mobile-panel').setAttribute('aria-expanded', 'false');
  if (mobilePortrait()) {
    $('mobile-panel').focus({preventScroll: true});
    if (!state.nb) renderMapAha(state.overview);
    else if (wasOpen && state.loaded) fitNb(openRow());
  }
}

/* ---------- data loading ---------- */
function validFeatureCollection(value) {
  if (value?.type !== 'FeatureCollection' || !Array.isArray(value.features)) return false;
  const position = p => Array.isArray(p) && p.length >= 2 && p.every(Number.isFinite) && Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 90;
  const ring = r => Array.isArray(r) && r.length >= 4 && r.every(position);
  const polygon = p => Array.isArray(p) && p.length > 0 && p.every(ring);
  return value.features.every(f => {
    const g = f?.geometry, id = f?.id ?? f?.properties?.id;
    return f?.type === 'Feature' && (typeof id === 'string' || typeof id === 'number') && (g?.type === 'Polygon' ? polygon(g.coordinates) : g?.type === 'MultiPolygon' && g.coordinates.every(polygon));
  });
}

// citymeter-shell 0.7.1 (2026-12-13): right after a release a large file can take tens of seconds to arrive, so each
// data file may take at least 90 s before the page gives up on it; the launch card then reloads the page once.
const DATA_WAIT_MS = 90000;
async function fetchJSON(resource, {timeout = 20000} = {}) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), Math.max(timeout, DATA_WAIT_MS));
  try {
    const r = await fetch(resource, {signal: controller.signal, cache: 'no-cache'});
    if (!r.ok) { const e = new Error('โหลดข้อมูลไม่สำเร็จ'); e.status = r.status; throw e; }
    return await r.json();
  } catch (e) { e.resource = resource; e.phase = 'data'; throw e; }
  finally { clearTimeout(timer); }
}

function setOptions() {
  const counts = new Map();
  for (const r of state.model.rows) counts.set(r.province, (counts.get(r.province) || 0) + 1);
  const kinds = $('kind');
  for (const o of kinds.options) if (o.value) o.textContent = `${kindLabel(o.value)} (${num(state.model.rows.filter(r => kindMatch(r, o.value)).length)})`;
  const sel = $('province');
  while (sel.options.length > 1) sel.remove(1);
  for (const p of [...provinceList()].filter(p => counts.has(p.code)).sort((a, b) => COLLATOR.compare(provinceName(a.code), provinceName(b.code)))) {
    const o = document.createElement('option');
    o.value = p.code; o.textContent = `${provinceName(p.code)} (${num(counts.get(p.code))})`;
    sel.append(o);
  }
  const lens = $('lens');
  while (lens.options.length > 1) lens.remove(1);
  for (const pillar of PILLARS) {
    const group = document.createElement('optgroup');
    group.label = pillar;
    for (const ds of state.model.datasets.filter(d => d.group === pillar)) {
      const o = document.createElement('option');
      o.value = ds.id; o.textContent = dsName(ds);
      group.append(o);
    }
    lens.append(group);
  }
}

function restoreFromURL() {
  const p = nav.read();
  state.province = provinceCodeFrom(p.get('province') || '');
  state.search = (p.get('search') || '').slice(0, 80);
  state.kind = KINDS.includes(p.get('kind')) ? p.get('kind') : '';
  const nbParam = state.model.canonicalId(p.get('neighborhood') || '');
  state.nb = rowById(nbParam) ? nbParam : '';
  const show = p.get('show') || '';
  state.focus = show === CONDO || show === ALL || state.model.dsById.has(show) ? show : '';
  state.lens = state.model.dsById.has(p.get('metric')) ? p.get('metric') : '';
  state.distance = state.nb && state.around ? aroundDistance(p.get('around')) : 'in';
  state.reach = validReach(p.get('reach'));
  state.mapTab = validMap(p.get('map'));
  state.compare = (p.get('compare') || '').split(',').map(id => state.model.canonicalId(id)).filter(id => rowById(id)).slice(0, COMPARE_MAX);
  state.view3d = p.get('view3d') !== '0';
  const r = openRow();
  if (r) state.province = r.province;
  // (0.22.0) `z`: a place outside the registry, once data/gatherings.json is here
  const z = new URLSearchParams(window.location.search).get('z') || '';
  state.out = ''; state.outAsked = ''; state.part = ''; state.partAsked = '';
  if (state.nb && AREA_ID.test(z)) { if (!state.areas) state.partAsked = z; else if (state.areas.partOf.get(z) === state.nb) state.part = z; }
  if (!state.nb && OUT_ID.test(z)) { if (!state.gather) state.outAsked = z; else if (state.gather.outById.has(z)) { state.out = z; state.province = state.gather.outById.get(z).province; } else if (rowById(state.areas?.partOf.get(z))) { state.nb = state.areas.partOf.get(z); state.part = z; state.province = rowById(state.nb).province; } }
}

function restoreFromHistory() {
  restoreFromURL();
  $('toggle-3d').setAttribute('aria-pressed', String(state.view3d));
  update({fit: true});
}

function wireEvents() {
  let timer;
  $('search').addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { state.search = $('search').value.trim().slice(0, 80); state.nb = ''; update({fit: true}); }, 400);
  });
  $('province').addEventListener('change', () => { state.province = $('province').value; state.nb = ''; update({fit: true}); });
  $('kind').addEventListener('change', () => { state.kind = KINDS.includes($('kind').value) ? $('kind').value : ''; state.nb = ''; update({fit: true}); });
  $('lens').addEventListener('change', () => setLens($('lens').value));
  $('filters').addEventListener('submit', e => e.preventDefault());
  $('filters').addEventListener('reset', () => setTimeout(() => { state.search = ''; state.province = ''; state.kind = ''; state.nb = ''; update({fit: true}); }, 0));
  for (const id of ['panel-view', 'filter-chips', 'map-aha', 'crumbs', 'compare-view', 'result-rows']) $(id).addEventListener('click', onPanelAction);
  // (0.6.0) a matrix cell's full words — its level, its peers, both ranks — under the table, on pointing, tapping or
  // focusing it; the arrows move the focus from cell to cell
  for (const id of ['panel-view', 'compare-view']) {
    for (const type of ['pointerover', 'click', 'focusin']) $(id).addEventListener(type, matrixReadout);
    $(id).addEventListener('keydown', matrixKeys);
  }
  $('focus-bar').addEventListener('click', e => { const b = e.target.closest('button[data-focus]'); if (b) setFocus(b.dataset.focus); });
  $('panel-view').addEventListener('toggle', e => { if (e.target.classList?.contains('records-details')) state.recordsOpen = e.target.open; }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && state.poiPopup) { closePoiCard(); state.map?.getCanvas().focus({preventScroll: true}); } });
  $('fit-map').onclick = () => fitMap();
  $('country-map').onclick = () => { state.province = ''; state.nb = ''; state.search = ''; state.kind = ''; update({fit: true}); announce(L('ทั้งประเทศ', 'Whole country')); };
  $('toggle-3d').onclick = toggle3d;
  $('mobile-panel').onclick = () => { $('panel').classList.contains('is-open') ? closeMobilePanel() : openMobilePanel(); };
  $('close-mobile-panel').onclick = closeMobilePanel;
  $('sheet-back').onclick = goBack;
  $('panel-back').onclick = goBack;
  installSheetSwipe();
  // the skip link lands on the view's own heading: the neighbourhood's name when one is open (the dataset heading is
  // kept for screen readers only in that view, 0.4.0 D-5)
  document.querySelector('.skip').onclick = e => { e.preventDefault(); openMobilePanel(); (state.nb && document.querySelector('#panel-view .nb-title') || $('dataset-title')).focus(); };
  $('toggle-insights').onclick = () => openInsights($('insight-content').hidden);
  $('compare-clear').onclick = () => compareSet([], {open: false});
  if (typeof ResizeObserver === 'function') new ResizeObserver(syncBottomPanel).observe($('insights')); else window.addEventListener('resize', syncBottomPanel);
  $('open-table').onclick = openTable;
  $('toggle-table').onclick = () => { $('results').hidden = true; $('open-table').focus(); };
  $('prev-page').onclick = () => { state.page--; renderTable(); };
  $('next-page').onclick = () => { state.page++; renderTable(); };
  $('theme').onchange = applyTheme;
  const colorMedia = matchMedia('(prefers-color-scheme: dark)');
  const onColorChange = () => { if ($('theme').value === 'auto') applyTheme(); };
  if (colorMedia.addEventListener) colorMedia.addEventListener('change', onColorChange); else colorMedia.addListener(onColorChange);
  matchMedia('(max-width: 760px) and (orientation: portrait)').addEventListener?.('change', () => { if (!mobilePortrait()) $('panel').classList.remove('is-open'); renderPanel(); });
}

/** A part of the data that did not load is said on the page (citymeter-shell js/shell/launch.js `citymeter:partial`). */
const PARTIAL = {
  'data/provinces.geojson': ['กรอบจังหวัด', 'แผนที่ไม่แสดงขอบจังหวัด ตัวเลขในแผงยังครบ', 'Province outlines', 'The map shows no province outlines; the panel figures are complete'],
  'data/boundaries.geojson': ['ขอบย่าน', 'แผนที่แสดงเฉพาะหมุดของย่าน ตัวเลขในแผงยังครบ', 'Neighbourhood outlines', 'The map shows pins only; the panel figures are complete'],
  'records': ['จุดในย่าน', 'แผนที่ไม่แสดงจุดของย่านนี้ ตัวเลขในแผงยังครบ', 'Records inside the neighbourhood', 'The map does not draw this neighbourhood’s records; the panel figures are complete'],
  'logos': ['โลโก้', 'ชื่อในย่านนี้แสดงโดยไม่มีโลโก้ ตัวเลขยังครบ', 'Logos', 'Names in this neighbourhood show without logos; the figures are complete'],
  'condo': ['จุดคอนโดมิเนียม', 'แผนที่อาจไม่แสดงจุดคอนโดมิเนียมบางส่วน', 'Condominium points', 'Some condominium points may be missing from the map'],
  'units': ['รูปอาคารของ CityMETER', 'อาคารบางจังหวัดแสดงจากแผนที่ฐานแทนชุดอาคารของ CityMETER', 'CityMETER building shapes', 'Buildings in some provinces come from the basemap instead of the CityMETER set'],
  'basemap': ['แผนที่ฐาน', 'ถนน แหล่งน้ำ และอาคารพื้นหลังอาจไม่แสดง ข้อมูลในแผงและตารางยังใช้ได้', 'Basemap', 'Roads, water and background buildings may be missing; the panel and the table still work'],
  'rail': ['ระบบราง', 'แผนที่ไม่แสดงแนวรถไฟฟ้าและสถานี ตัวเลขในแผงยังครบ', 'Rail', 'The map shows no rail lines or stations; the panel figures are complete'],
  'around': ['ตัวเลขขอบเดินถึง', 'แผงแสดงเฉพาะตัวเลขในย่าน ยังไม่มีตัวเลขขอบเดินถึงและระดับเทียบ', 'Walkable-edge figures', 'The panel shows the figures inside only, without the walkable edge or the levels'],
  'people': ['ตัวเลขคนและแผนที่รอบย่าน', 'แผงไม่แสดงตัวเลขคนและแผนที่รอบย่านของบางย่าน ตัวเลขอื่นยังครบ', 'People figures and round maps', 'The panel shows no people figures or round maps for some neighbourhoods; the other figures are complete'],
  'places': ['ประวัติสถานที่ในย่าน', 'แผงไม่แสดงกราฟสถานที่ในย่านนี้ ตัวเลขอื่นในแผงยังครบ', 'Place histories', 'The panel shows no chart of the places in this neighbourhood; its other figures are complete'],
  'lens-cards': ['หลักฐานโอกาส อุปสรรค ความเสี่ยง', 'แผงย่านไม่แสดงส่วน «โอกาส อุปสรรค ความเสี่ยง» ตัวเลขอื่นยังครบ', 'Evidence of opportunities, obstacles and risks', 'The neighbourhood panel does not show “Opportunities, obstacles and risks”; every other figure is complete'],
  'admin-units': ['หน่วยใน Administrative Area', 'แผงย่านไม่บอกว่าตั้งอยู่ใน อปท. หรือแขวงไหน ตัวเลขในแผงยังครบ', 'Units in Administrative Area', 'The neighbourhood panel does not say which local government or khwaeng it sits in; the figures stay complete'],
  'rings': ['แนวขอบเดินถึง', 'แผนที่ไม่แสดงแนวขอบเดินถึง ตัวเลขในแผงยังครบ', 'The walkable-edge line', 'The map does not draw the walkable-edge line; the panel figures are complete'],
};
function partial(key) {
  const words = PARTIAL[key];
  if (!words || typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('citymeter:partial', {detail: {id: key, label: words[0], effect: words[1], labelEn: words[2], effectEn: words[3]}}));
}

async function init() {
  try {
    const v = RELEASE ? `?v=${RELEASE}` : '';
    const [dataJSON, provincesJSON, outlinesJSON, aroundJSON, parksJSON, namesJSON] = await Promise.all([
      fetchJSON(`data/neighborhoods.json${v}`, {timeout: 30000}),
      fetchJSON(`data/provinces.geojson${v}`, {timeout: 30000}).catch(e => { partial('data/provinces.geojson'); console.warn('Province frames unavailable', e); return null; }),
      fetchJSON(`data/boundaries.geojson${v}`, {timeout: 30000}).catch(e => { partial('data/boundaries.geojson'); console.warn('Outlines unavailable', e); return null; }),
      // (0.4.0) «ขอบเดินถึง»: without it the panel keeps the figures inside and says the rest did not load
      fetchJSON(`data/around.json${v}`, {timeout: 30000}).catch(e => { partial('around'); console.warn('Surroundings unavailable', e); return null; }),
      // (0.8.0) the parks the page can name (data/parks.json, OpenStreetMap): without it the park rows keep their figures, unnamed
      fetchJSON(`data/parks.json${v}`, {timeout: 30000}).catch(e => { console.warn('Park names unavailable', e); return null; }),
      // (0.21.3) the draft English names, read by the English page only: without them the names stay Thai
      LANG === 'en' ? fetchJSON(`data/neighbourhood-names-en.json${v}`, {timeout: 30000}).catch(e => { console.warn('English names unavailable', e); return null; }) : null,
    ]);
    try { state.around = aroundJSON ? decodeAround(aroundJSON) : null; } catch (e) { partial('around'); console.warn('Surroundings invalid', e); state.around = null; }
    state.provincesGeo = validFeatureCollection(provincesJSON) ? provincesJSON : {type: 'FeatureCollection', features: []};
    setProvinces(state.provincesGeo);
    state.locate = state.provincesGeo.features.length ? provinceLocator(state.provincesGeo) : null;
    state.model = decodeData(dataJSON, {english: namesJSON?.names || null});
    state.model.parks = Array.isArray(parksJSON?.parks) ? parksJSON.parks : null;
    // the surroundings of another data release would put figures on the wrong neighbourhoods: drop them, say so
    if (state.around && !aroundMatches(state.around, state.model)) { partial('around'); console.warn('Surroundings belong to another data release'); state.around = null; }
    state.outlines = validFeatureCollection(outlinesJSON) ? outlinesJSON : {type: 'FeatureCollection', features: []};
    state.outlineById = new Map(state.outlines.features.map(f => [String(f.properties.id), f]));
    state.condoDs = condoDataset(state.model.meta.condo);
    state.condoIndex = new Set(state.model.meta.condo?.cells || []);
    registerDataNames(state.model);
    state.buildingUnits = createBuildingUnitStore({fetchJSON, version: RELEASE, onLoad: () => { if (state.loaded) updateSpatialLayers(); },
      onError: (code, e) => { partial('units'); console.warn('Building units unavailable', code, e); if (state.loaded) updateSpatialLayers(); }});
    state.buildingUnits.loadIndex();

    setOptions();
    restoreFromURL();
    $('toggle-3d').setAttribute('aria-pressed', String(state.view3d));
    try { $('theme').value = localStorage.getItem(THEME_KEY) || 'auto'; } catch {}
    applyTheme();
    wireEvents();
    // A name typed opens what it names (js/shell/finder.js; the names of this page: js/find.js).
    state.finder = installFinder({register: FIND, context: () => ({model: state.model, outside: state.gather?.outside || [], parts: state.areas?.parts || null, provinceName: code => (state.provincesGeo?.features || []).filter(f => (f.id || f.properties.code) === code).flatMap(f => [f.properties.name, f.properties.nameEn])})});
    update();
    if (state.compare.length) openInsights(true, {fit: false});
    if (state.nb) openMobilePanel({frame: false});
    window.dispatchEvent(new CustomEvent('citymeter:ready'));
    startMap();
    loadRail();
    loadGatherings();
  } catch (e) {
    window.dispatchEvent(new CustomEvent('citymeter:load-error', {detail: {message: L('โหลดข้อมูลย่านไม่สำเร็จ กรุณาลองอีกครั้ง', 'The neighbourhood data did not load; please try again'), resource: e.resource, status: e.status, phase: e.phase || 'startup', diagnostic: e.message}}));
    console.error(e);
  }
}

// Developer hook for live tuning in a browser console (not an API; may change without notice).
window.__citymeter = {state, get map() { return state.map; }, update, fitMap, updateSpatialLayers, selectNb, selectProvince, setLens, setDistance, compareSet, applyPreset: (name, opts) => state.map && applyPreset(state.map, name, opts), fitPitched: (b, opts) => state.map && fitPitched(state.map, b, opts), cameraPadding};

init();
