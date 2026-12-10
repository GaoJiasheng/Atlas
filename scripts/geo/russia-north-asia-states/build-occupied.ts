/**
 * Areas of mainland Ukraine occupied by Russia on the frame dates K19b, K20,
 * K21 (docs/92 decision 5; map sources §7.1): Ukraine's official list
 * (raw/ualist/occupied.json, parse-ua-list.py) joined to the OCHA COD-AB
 * admin-3 hromada polygons (raw/codab/ukr_admin3.shp, assemble-codab.py).
 *
 * A hromada counts as occupied on date D when, in this order:
 * 1. the hromada has its own row in section II: one of its periods covers D;
 * 2. else its administrative centre (settlement number 001 of its KATOTTG code)
 *    has a row: one of that row's periods covers D;
 * 3. else its raion or oblast has a row (whole-raion entries of 2014 and 2022):
 *    one of those periods covers D.
 * A period [start, end) covers D when start ≤ D and (no end, or end > D).
 * Crimea and Sevastopol are left out (they are drawn from Natural Earth with
 * their own label). Villages listed on their own, without their hromada or its
 * centre, do not make the hromada occupied, and the list names communities
 * where fighting goes on as "hostilities", not "occupied": the drawn area is
 * therefore somewhat smaller than the area held (SOURCES-GEO.md).
 *
 * Output raw/ua-occupied.geojson: one dissolved feature per frame, `{ frame }`.
 *
 *   pnpm tsx scripts/geo/russia-north-asia-states/build-occupied.ts
 */
import { readFileSync } from 'node:fs';
import type { Feature, FeatureCollection } from 'geojson';
import { mapshaper, mapshaperApi, writeJson } from '../lib/common';

const DIR = 'scripts/geo/russia-north-asia-states';
const FRAMES: [string, string][] = [['K19b', '2022-03-25'], ['K20', '2022-11-12'], ['K21', '2025-12-31']];
type Row = { level: string; name: string; periods: [string, string | null][] };
const list = JSON.parse(readFileSync(`${DIR}/raw/ualist/occupied.json`, 'utf8')) as Record<string, Row>;
/** Rows by KATOTTG prefix (the 17 digits before the check digits name the unit). */
const byUnit = new Map<string, Row>();
for (const [code, row] of Object.entries(list)) byUnit.set(code.slice(0, 14), row);
const covers = (row: Row | undefined, d: string) => !!row && row.periods.some(([s, e]) => s <= d && (e === null || e > d));

const ms = mapshaperApi();
const files: Record<string, Buffer> = {};
for (const ext of ['shp', 'dbf', 'shx', 'prj', 'cpg']) files[`ukr_admin3.${ext}`] = readFileSync(`${DIR}/raw/codab/ukr_admin3.${ext}`);
const converted = await ms.applyCommands('-i ukr_admin3.shp encoding=utf8 -proj wgs84 -o out.json format=geojson', files);
const hromadas = JSON.parse(converted['out.json']!.toString()) as FeatureCollection;
const pcodeKey = Object.keys(hromadas.features[0]!.properties ?? {}).find((k) => /^adm3_srcid$/i.test(k));
if (!pcodeKey) throw new Error(`COD-AB admin-3: no adm3_srcid field (the KATOTTG prefix) (${Object.keys(hromadas.features[0]!.properties ?? {}).join(', ')})`);
console.log(`COD-AB admin-3: ${hromadas.features.length} hromadas`);

const out: Feature[] = [];
for (const [frame, d] of FRAMES) {
  const picked: Feature[] = [];
  const why = { own: 0, centre: 0, raion: 0 };
  for (const f of hromadas.features) {
    const p = String(f.properties?.[pcodeKey]); // adm3_srcid, the KATOTTG prefix: UA1404005 = oblast 14, raion 04, hromada 005
    if (p.startsWith('UA01') || p.startsWith('UA85')) continue;
    const h = `${p}00000`; // the hromada's own unit: settlement 000, district 00
    const own = byUnit.get(h);
    const centre = byUnit.get(`${p}00100`);
    const raion = byUnit.get(`${p.slice(0, 6)}00000000`);
    const oblast = byUnit.get(`${p.slice(0, 4)}0000000000`);
    let occ = false;
    if (own) { occ = covers(own, d); if (occ) why.own++; }
    else if (centre) { occ = covers(centre, d); if (occ) why.centre++; }
    else if (covers(raion, d) || covers(oblast, d)) { occ = true; why.raion++; }
    if (occ) picked.push({ ...f, properties: {} });
  }
  const dissolved = await mapshaper('-i a.json -dissolve2 -filter-slivers min-area=1km2', { a: { type: 'FeatureCollection', features: picked } });
  for (const f of dissolved.features) out.push({ ...f, properties: { frame } });
  console.log(`${frame} ${d}: ${picked.length} hromadas occupied (own row ${why.own}, centre ${why.centre}, whole raion ${why.raion})`);
}
writeJson(`${DIR}/raw/ua-occupied.geojson`, { type: 'FeatureCollection', features: out });
