/**
 * Dated overlays of africa-states (topic.yaml `datedLayers`, spec §4.0):
 * areas and lines that appear between two keyframes or sit on top of them.
 * Every geometry is a dataset feature, unchanged except for light
 * simplification; dates are decimal years ([f, u), docs/06 「按年份出现的图层」).
 *
 *   pnpm tsx scripts/geo/africa-states/build-overlays.ts
 *   (after ohm-export.ts + ohm-rings.ts: work/ohm-biafra.geojson)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import type { Feature, FeatureCollection } from 'geojson';
import { mapshaper, mapshaperApi } from '../lib/common';

const DIR = 'scripts/geo/africa-states';
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8')) as FeatureCollection;
const admin1 = read(`${DIR}/raw/ne_10m_admin_1_states_provinces.geojson`);
const countries = read(`${DIR}/raw/ne_10m_admin_0_countries.geojson`);
const disputed = read(`${DIR}/raw/ne_10m_admin_0_disputed_areas.geojson`);

/** ISO date -> decimal year (start of that day). */
const year = (iso: string): number => {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const start = Date.UTC(y, 0, 1);
  const days = (Date.UTC(y + 1, 0, 1) - start) / 864e5;
  return Math.round((y + (Date.UTC(y, m - 1, d) - start) / 864e5 / days) * 1000) / 1000;
};
const provinces = (admin: string, names: string[]): Feature[] => {
  const hit = admin1.features.filter((f) => f.properties?.admin === admin && names.includes(String(f.properties?.name)));
  if (hit.length !== names.length) throw new Error(`Natural Earth admin-1 ${admin}: found ${hit.length} of ${names.join(', ')}`);
  return hit;
};

interface Overlay { file: string; kind: 'area' | 'line'; features: Feature[]; f: string; u?: string; src: string; dissolve?: boolean }
const overlays: Overlay[] = [
  { file: 'africa-states-katanga-1960', kind: 'area', features: provinces('Democratic Republic of the Congo', ['Katanga']), f: '1960-07-11', u: '1963-01-15', src: 'G6' },
  { file: 'africa-states-south-kasai-1960', kind: 'area', features: provinces('Democratic Republic of the Congo', ['Kasaï-Oriental']), f: '1960-08-08', u: '1962-10-01', src: 'G6' },
  { file: 'africa-states-biafra-1967', kind: 'area', features: read(`${DIR}/work/ohm-biafra.geojson`).features, f: '1967-05-30', u: '1970-01-15', src: 'G5' },
  { file: 'africa-states-sinai-1967', kind: 'area', features: provinces('Egypt', ["Shamal Sina'", "Janub Sina'"]), f: '1967-06-10', u: '1982-04-25', src: 'G6', dissolve: true },
  { file: 'africa-states-rsf-darfur-2025', kind: 'area', features: provinces('Sudan', ['Central Darfur', 'Eastern Darfur', 'North Darfur', 'Southern Darfur', 'Western Darfur']), f: '2025-10-26', src: 'G6', dissolve: true },
];

const ms = mapshaperApi();
for (const o of overlays) {
  let fc: FeatureCollection = { type: 'FeatureCollection', features: o.features };
  fc = await mapshaper(`-i a.json ${o.dissolve ? '-dissolve2 ' : ''}-simplify dp interval=500 keep-shapes`, { a: fc });
  fc.features = fc.features.map((x) => ({ ...x, properties: { f: year(o.f), ...(o.u ? { u: year(o.u) } : {}), certainty: 'approximate', src: o.src } }));
  const out = await ms.applyCommands(`-i a.json name=${o.file} -o out.json format=topojson quantization=100000`, { 'a.json': fc });
  writeFileSync(`public/geo/${o.file}.json`, out['out.json']!.toString());
  console.log(`${o.file}: ${fc.features.length} feature(s), [${year(o.f)}, ${o.u ? year(o.u) : '∞'})`);
}

// The berm: the shared edge of Natural Earth's two Western Sahara areas
// (Moroccan-administered west of the berm, Polisario-held east of it).
const west = disputed.features.filter((f) => f.properties?.BRK_NAME === 'W. Sahara' && f.properties?.ADMIN === 'Morocco');
const east = countries.features.filter((f) => f.properties?.ADMIN === 'Western Sahara');
if (west.length !== 1 || east.length !== 1) throw new Error('Natural Earth Western Sahara areas not found');
const both: FeatureCollection = { type: 'FeatureCollection', features: [{ ...west[0]!, properties: { side: 'west' } }, { ...east[0]!, properties: { side: 'east' } }] };
const berm = await mapshaper('-i a.json snap -innerlines -simplify dp interval=500', { a: both });
if (!berm.features.length) throw new Error('no shared edge between the two Western Sahara areas');
berm.features = berm.features.map((x) => ({ ...x, properties: { f: year('1987-01-01'), certainty: 'approximate', src: 'G3' } }));
const out = await ms.applyCommands('-i a.json name=africa-states-western-sahara-berm -o out.json format=topojson quantization=100000', { 'a.json': berm });
writeFileSync('public/geo/africa-states-western-sahara-berm.json', out['out.json']!.toString());
console.log(`africa-states-western-sahara-berm: ${berm.features.length} line feature(s), from ${year('1987-01-01')}`);
