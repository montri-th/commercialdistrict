/** Shared loaders for the node tests (data files are read once per process). */
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';
import {decodeData, setProvinces} from '../js/model.js';
import {LANG} from '../js/shell/i18n.js';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const cache = new Map();
// (0.11.0) a neighbourhood's people, records, logos and rings live in one file, data/hood/<id>.json
// (scripts/pack-hoods.py); the tests keep reading them by their former paths
const PART = /^data\/(people|records|logos|rings)\/(.+)\.json$/;
const partOf = path => { const m = PART.exec(path); return m && m[2] !== 'meta' ? {kind: m[1], id: m[2]} : null; };
const readFile = path => {
  const part = partOf(path);
  if (!part) return JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
  const pack = readJSON(`data/hood/${part.id}.json`);
  if (!(part.kind in pack)) throw new Error(`${path}: no ${part.kind} in data/hood/${part.id}.json`);
  return pack[part.kind];
};
export const readJSON = path => { if (!cache.has(path)) cache.set(path, readFile(path)); return cache.get(path); };
export const hoodIds = () => readdirSync(join(ROOT, 'data/hood')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)).sort();
export const hasPart = path => {
  const part = partOf(path);
  if (!part) return existsSync(join(ROOT, path));
  return existsSync(join(ROOT, `data/hood/${part.id}.json`)) && part.kind in readJSON(`data/hood/${part.id}.json`);
};
export const readBytes = path => readFileSync(join(ROOT, path));
export const sha256 = buffer => createHash('sha256').update(buffer).digest('hex');

let loaded = null;
/** The shipped data set, decoded exactly as the browser does. */
export function load() {
  if (!loaded) {
    const provincesGeo = readJSON('data/provinces.geojson');
    setProvinces(provincesGeo);
    const raw = readJSON('data/neighborhoods.json');
    const model = decodeData(raw, {english: LANG === 'en' ? readJSON('data/neighbourhood-names-en.json').names : null});
    const outlines = readJSON('data/boundaries.geojson');
    // The records of every neighbourhood (data/records/<id>.json, 0.1.3), in the shape the counts are checked in:
    // points[row index] = [[dataset index, lon, lat, subgroup]…]; shards[id] = the file as shipped.
    const shards = {}, points = [], rows = [];
    model.rows.forEach((r, i) => {
      const shard = readJSON(`data/records/${r.id}.json`);
      shards[r.id] = shard;
      const F = Object.fromEntries(shard.fields.map((f, k) => [f, k]));
      points[i] = shard.rows.map(x => [x[F.dataset], x[F.lon], x[F.lat], x[F.subgroup]]);
      for (const x of points[i]) rows.push([x[0], i, x[1], x[2], x[3]]);
    });
    loaded = {raw, model, provincesGeo, outlines, pointsRaw: {rows}, points, shards};
  }
  return loaded;
}
