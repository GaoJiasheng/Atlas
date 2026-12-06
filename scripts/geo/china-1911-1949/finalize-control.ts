/**
 * After simplify.ts: mark the control areas whose holder is unsettled on the
 * frame date as `certainty: "approximate"` (docs/06 「不确定的边界」: lighter
 * tint and hatch, dashed frontier, key row "Approximate border").
 *
 *   pnpm tsx scripts/geo/china-1911-1949/finalize-control.ts
 *
 * The shared simplifier only carries holder / label / src, so the flag is
 * written on the steps of sources.json (`"certainty": "approximate"`) and
 * copied here onto the features of that keyframe with the same English label.
 * Fails when a flagged step matches no feature, and re-checks the rings.
 */
import { readFileSync } from 'node:fs';
import type { FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';
import { feature } from 'topojson-client';
import { writeJson } from '../lib/common';
import { ringIssues } from '../lib/rings';

interface Geometry { properties?: { label?: { en?: string }; certainty?: string } }
interface Step { label?: { en: string }; certainty?: string }
const path = 'src/content/topics/china-1911-1949/data/control.json';
const manifest = JSON.parse(readFileSync('scripts/geo/china-1911-1949/sources.json', 'utf8')) as { keyframes: { id: string; steps: Step[] }[] };
const control = JSON.parse(readFileSync(path, 'utf8')) as { topology: { objects: Record<string, { geometries: Geometry[] }> } };

let marked = 0;
for (const kf of manifest.keyframes) {
  const object = control.topology.objects[kf.id];
  if (!object) throw new Error(`control.json has no object ${kf.id}`);
  for (const step of kf.steps) {
    if (step.certainty !== 'approximate') continue;
    const hits = object.geometries.filter((g) => g.properties?.label?.en === step.label?.en);
    if (!hits.length) throw new Error(`${kf.id}: no feature labelled "${step.label?.en}"`);
    for (const g of hits) g.properties!.certainty = 'approximate';
    marked += hits.length;
  }
}

type Topology = Parameters<typeof feature>[0];
type TopoObject = Parameters<typeof feature>[1];
const polys: Position[][][] = [];
for (const object of Object.values(control.topology.objects)) {
  const fc = feature(control.topology as unknown as Topology, object as unknown as TopoObject) as unknown as FeatureCollection<Polygon | MultiPolygon>;
  for (const f of fc.features) polys.push(...(f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates));
}
const rings = ringIssues(polys);
if (rings.zeroArea || rings.selfCrossing) throw new Error('control.json has zero-area or self-crossing rings');
writeJson(path, control);
console.log(`${path}: ${marked} feature(s) marked approximate; rings: ${rings.rings}, zero-area ${rings.zeroArea}, self-crossing ${rings.selfCrossing}`);
