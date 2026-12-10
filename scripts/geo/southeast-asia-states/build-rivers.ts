/** Natural Earth 1:10m modern river centre lines, clipped to the regional plate.
 * Historical delta migration is not reconstructed. Source S903, public domain.
 * pnpm tsx scripts/geo/southeast-asia-states/build-rivers.ts
 */
import { readFileSync } from 'node:fs';
import type { FeatureCollection, LineString, MultiLineString, Position } from 'geojson';
import { mapshaperApi, writeJson } from '../lib/common';
const DIR = 'scripts/geo/southeast-asia-states';
const rivers = [
  ['mekong', ['Mekong'], 'Mekong (Lancang)', '湄公河（澜沧江）'],
  ['irrawaddy', ['Irrawaddy'], 'Irrawaddy', '伊洛瓦底江'],
  ['salween', ['Salween', 'Nu'], 'Salween (Nu)', '萨尔温江（怒江）'],
  ['red', ['Red'], 'Red River', '红河'],
  ['chao-phraya', ['Chao Phraya'], 'Chao Phraya', '湄南河'],
  ['pearl', ['Xi', 'Xun', 'Hongshui', 'Bei', 'Dong'], 'Pearl River system', '珠江水系'],
  ['kapuas', ['Kapuas'], 'Kapuas', '卡普阿斯河'],
  ['mahakam', ['Mahakam'], 'Mahakam', '马哈坎河'],
] as const;
const result = await mapshaperApi().applyCommands(`-i ${DIR}/raw/ne_10m_rivers_lake_centerlines.geojson -clip bbox=90,-12,142,29 -simplify dp interval=500 keep-shapes -o out.json format=geojson precision=0.00001`, {});
const fc = JSON.parse(result['out.json']!.toString()) as FeatureCollection<LineString | MultiLineString>;
const features = rivers.map(([id, names, en, zh]) => {
  const coordinates: Position[][] = fc.features.filter(f => (names as readonly string[]).includes(String(f.properties?.name_en ?? f.properties?.name))).flatMap(f => f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates);
  if (!coordinates.length) throw new Error(`Missing river: ${id}`);
  return { type: 'Feature', properties: { id: `river-${id}-sea`, name: { en, zh } }, geometry: { type: 'MultiLineString', coordinates } };
});
const file = 'public/geo/southeast-asia-states-rivers.json';
writeJson(file, { type: 'FeatureCollection', features });
console.log(`${file}: ${features.length} rivers, ${readFileSync(file).length} bytes`);
