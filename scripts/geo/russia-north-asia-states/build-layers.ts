/**
 * Dated layers of russia-north-asia-states (docs/92 §4.0), both from Natural
 * Earth 5.1.2 (public domain), nothing drawn by hand:
 *
 * - claim-southern-kurils-rna (area, from 1945-09-01): the Natural Earth
 *   disputed area "Kuril Is." ("Admin. by Russia; Claimed by Japan"), hatched
 *   over the Russian fill.
 * - ukraine-border-rna (line, from 1991-12-26): Ukraine's internationally
 *   recognised land border = the outline of Natural Earth Ukraine joined with
 *   the Natural Earth disputed area "Crimea", kept where one of its neighbours
 *   (Russia without Crimea, Belarus, Poland, Slovakia, Hungary, Romania,
 *   Moldova) lies within 1 km. Coasts are not drawn; the edge between Crimea
 *   and mainland Ukraine is not a border and falls away in the join.
 *
 *   pnpm tsx scripts/geo/russia-north-asia-states/build-layers.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import type { Feature, FeatureCollection } from 'geojson';
import { mapshaper, mapshaperApi } from '../lib/common';

const RAW = 'scripts/geo/russia-north-asia-states/raw';
const read = (f: string) => JSON.parse(readFileSync(`${RAW}/${f}`, 'utf8')) as FeatureCollection;
const countries = read('ne_10m_admin_0_countries.geojson');
const disputed = read('ne_10m_admin_0_disputed_areas.geojson');
const byAdmin = (name: string) => countries.features.filter((f) => f.properties?.ADMIN === name);
const brk = (name: string) => {
  const hit = disputed.features.filter((f) => f.properties?.BRK_NAME === name);
  if (hit.length !== 1) throw new Error(`Natural Earth disputed areas: ${hit.length} features named ${name}`);
  return hit[0]!;
};
/** Decimal year of a calendar date (the engine's numeric `f` / `u`). */
const decimalYear = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const start = Date.UTC(y, 0, 1);
  return y + (Date.UTC(y, m - 1, d) - start) / (Date.UTC(y + 1, 0, 1) - start);
};
const ms = mapshaperApi();
async function write(file: string, fc: FeatureCollection) {
  const out = await ms.applyCommands(`-i a.json name=${file} -o out.json format=topojson quantization=100000`, { 'a.json': fc });
  writeFileSync(`public/geo/${file}.json`, out['out.json']!.toString());
  console.log(`public/geo/${file}.json: ${fc.features.length} feature(s), ${(out['out.json']!.length / 1024).toFixed(1)} KB`);
}

// Southern Kurils: one feature per Natural Earth island polygon set, unchanged apart from a 200 m DP pass.
const kurils = await mapshaper('-i a.json -simplify dp interval=200 keep-shapes', {
  a: { type: 'FeatureCollection', features: [brk('Kuril Is.')] },
});
await write('russia-north-asia-states-claim-southern-kurils-rna', {
  type: 'FeatureCollection',
  features: kurils.features.map((f) => ({ ...f, properties: { f: decimalYear('1945-09-01'), src: 'G4' } })),
});

// Ukraine's recognised land border.
const crimea = brk('Crimea');
const ukraine = await mapshaper('-i a.json b.json combine-files -merge-layers force -dissolve2 -each "name=\'Ukraine\'"', {
  a: { type: 'FeatureCollection', features: byAdmin('Ukraine') },
  b: { type: 'FeatureCollection', features: [crimea] },
});
const russia = await mapshaper('-i a.json b.json combine-files -erase target=a b', {
  a: { type: 'FeatureCollection', features: byAdmin('Russia') },
  b: { type: 'FeatureCollection', features: [crimea] },
});
const neighbours: Feature[] = ['Belarus', 'Poland', 'Slovakia', 'Hungary', 'Romania', 'Moldova'].flatMap((n) =>
  byAdmin(n).map((f) => ({ ...f, properties: { name: n } })),
);
for (const n of ['Belarus', 'Poland', 'Slovakia', 'Hungary', 'Romania', 'Moldova', 'Russia', 'Ukraine'])
  if (!byAdmin(n).length) throw new Error(`Natural Earth admin-0: no ${n}`);
const neighbourZone = await mapshaper('-i a.json -clip bbox=20,43,42,54 -dissolve -buffer 1km', {
  a: {
    type: 'FeatureCollection',
    features: [...russia.features, ...neighbours].map((f) => ({ ...f, properties: {} })),
  },
});
// Ukraine's outline, kept only where a neighbour lies within 1 km: the land border (coasts drop out).
const outline = await mapshaper('-i a.json -lines -simplify dp interval=300', { a: ukraine });
const kept = (
  await mapshaper('-i a.json b.json combine-files -clip target=a b', { a: outline, b: neighbourZone })
).features.filter((f) => f.geometry);
if (!kept.length) throw new Error('no Ukrainian border lines');
await write('russia-north-asia-states-ukraine-border-rna', {
  type: 'FeatureCollection',
  features: kept.map((f) => ({ ...f, properties: { f: decimalYear('1991-12-26'), src: 'G4' } })),
});
