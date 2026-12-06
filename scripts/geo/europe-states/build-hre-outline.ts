/**
 * The outer border of the Holy Roman Empire after the Peace of Westphalia as a
 * dated line layer (docs/85 decision 9, §4.0 `hre-outline`):
 * public/geo/europe-states-hre-outline.json, drawn dashed (`certainty:
 * approximate` on the topic.yaml layer) over the 1648 control frame, where
 * Cliopatria gives the Empire's largest states and one "other states" holder
 * but no outline of the Empire itself.
 *
 *   pnpm tsx scripts/geo/lib/ohm-export.ts --topic europe-states   # work/ohm-k7.geojson
 *   pnpm tsx scripts/geo/europe-states/build-hre-outline.ts
 *
 * Geometry: OpenHistoricalMap relation r2831515 "Holy Roman Empire"
 * (1648-10-24 – 1659-11-07, CC0, no `license` tag), its boundary as lines,
 * simplified at 1.5 km (as the control frames' focus box). The parts that run
 * along the sea are removed (within 5 km of the sea of the basemap land,
 * Natural Earth 1:50m), so only the land border is drawn and the coast stays
 * the basemap's one line. The line is shown from the frame date to the
 * relation's end date: [1648.81, 1659.85) in decimal years.
 */
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import type { FeatureCollection } from 'geojson';
import { mapshaper, mapshaperApi } from '../lib/common';

const FILE = 'europe-states-hre-outline';
const REL = 2831515;
const F = 1648 + (31 + 28 + 31 + 30 + 31 + 30 + 31 + 31 + 30 + 23) / 366; // 1648-10-24
const U = 1659 + (31 + 28 + 31 + 30 + 31 + 30 + 31 + 31 + 30 + 31 + 6) / 365; // 1659-11-07
const BOX = [-6, 36, 30, 60] as const;

const ohm = JSON.parse(readFileSync('scripts/geo/europe-states/work/ohm-k7.geojson', 'utf8')) as FeatureCollection;
const hre: FeatureCollection = { type: 'FeatureCollection', features: ohm.features.filter((f) => f.properties?.ohm === REL) };
if (!hre.features.length) throw new Error(`work/ohm-k7.geojson has no relation ${REL}: run ohm-export.ts`);

const land = JSON.parse(readFileSync('public/geo/land-50m.json', 'utf8')) as FeatureCollection;
const [w, s, e, n] = BOX;
const box: FeatureCollection = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[[w, s], [e, s], [e, n], [w, n], [w, s]]] } }] };
const landBox = await mapshaper('-i a.json b.json combine-files -clip target=a b', { a: land, b: box });
const sea = await mapshaper('-i a.json b.json combine-files -erase target=a b', { a: box, b: landBox });
const seaBuf = await mapshaper('-i a.json -buffer radius=5km', { a: sea });
const lines = await mapshaper('-i a.json -simplify interval=1500 keep-shapes -lines', { a: hre });
const inland = await mapshaper('-i a.json b.json combine-files -erase target=a b', { a: lines, b: seaBuf });

const features = inland.features
  .filter((f) => f.geometry)
  .map((f) => ({ type: 'Feature' as const, properties: { f: Math.round(F * 100) / 100, u: Math.round(U * 100) / 100, src: 'G5' }, geometry: f.geometry }));
const out = await mapshaperApi().applyCommands(`-i lines.json name=${FILE} -o ${FILE}.json format=topojson quantization=100000`, { 'lines.json': { type: 'FeatureCollection', features } });
writeFileSync(`public/geo/${FILE}.json`, out[`${FILE}.json`]!.toString());
const kb = statSync(`public/geo/${FILE}.json`).size / 1024;
console.log(`public/geo/${FILE}.json: ${features.length} line feature(s), ${kb.toFixed(0)} KB, [${features[0]?.properties.f}, ${features[0]?.properties.u})`);
if (kb > 150) throw new Error(`${FILE} over 150 KB`);
