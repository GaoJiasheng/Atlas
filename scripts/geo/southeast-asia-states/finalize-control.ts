/** Apply approximate certainty after simplify, then verify every decoded ring.
 * pnpm tsx scripts/geo/southeast-asia-states/finalize-control.ts
 */
import { readFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import type { FeatureCollection, Polygon, MultiPolygon, Position } from 'geojson';
import { writeJson } from '../lib/common';
import { ringIssues } from '../lib/rings';
const DIR = 'scripts/geo/southeast-asia-states';
const FILE = 'src/content/topics/southeast-asia-states/data/control.json';
const plan = JSON.parse(readFileSync(`${DIR}/keyframes.json`, 'utf8')) as {frames: {id: string; t: string; approximate: boolean}[]};
const control = JSON.parse(readFileSync(FILE, 'utf8'));
let marked = 0;
for (const frame of plan.frames) {
  const object = control.topology.objects[frame.id];
  if (!object) continue;
  for (const g of object.geometries) {
    if (frame.approximate) { g.properties.certainty = 'approximate'; }
    if (frame.id === 'K16' && ['north-vietnam', 'south-vietnam'].includes(g.properties.holder)) g.properties.certainty = 'approximate';
    // In 1976 the demarcated Timor unit is an occupied territory, not a recognised annexation.
    if (frame.id === 'K18' && g.properties.label?.en?.startsWith('East Timor')) g.properties.certainty = 'approximate';
  }
}
for (const object of Object.values(control.topology.objects) as { geometries: {properties: {certainty?: string}}[] }[]) marked += object.geometries.filter(g => g.properties.certainty === 'approximate').length;
const polys: Position[][][] = [];
for (const object of Object.values(control.topology.objects)) {
  const fc = feature(control.topology, object as Parameters<typeof feature>[1]) as unknown as FeatureCollection<Polygon | MultiPolygon>;
  for (const f of fc.features) polys.push(...(f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates));
}
const rings = ringIssues(polys);
if (rings.zeroArea || rings.selfCrossing) throw new Error(JSON.stringify(rings));
writeJson(FILE, control);
console.log(`${marked} features approximate; rings: ${rings.rings}, zero-area ${rings.zeroArea}, self-crossing ${rings.selfCrossing}`);
