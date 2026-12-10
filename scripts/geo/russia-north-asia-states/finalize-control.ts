/**
 * After simplify.ts: mark control features `certainty: "approximate"` (docs/06
 * 「不确定的边界」: lighter tint and hatch, dashed frontier, key row
 * "Approximate border"), per docs/92 decisions 8 and 12:
 * - every feature of the frames before 1886 (keyframes.json `approximate`);
 * - in the later frames, the breakaway areas (Natural Earth lines are their
 *   post-2008 extent) and the occupied parts of mainland Ukraine (2015 line;
 *   hromada precision from 2022); Crimea keeps a certain border.
 * Fails on any zero-area or self-crossing ring.
 *
 *   pnpm tsx scripts/geo/russia-north-asia-states/finalize-control.ts
 */
import { readFileSync } from 'node:fs';
import type { FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';
import { feature } from 'topojson-client';
import { writeJson } from '../lib/common';
import { ringIssues } from '../lib/rings';

const FILE = 'src/content/topics/russia-north-asia-states/data/control.json';
const plan = JSON.parse(readFileSync('scripts/geo/russia-north-asia-states/keyframes.json', 'utf8')) as { planned: { id: string }[]; frames: { id: string; approximate?: boolean }[] };
const approximateFrames = new Set(plan.frames.filter((f) => f.approximate).map((f) => f.id));
const APPROXIMATE_HOLDERS = new Set(['transnistria', 'abkhazia', 'south-ossetia']);
const isApproximate = (frame: string, p: Record<string, unknown>) =>
  approximateFrames.has(frame) ||
  APPROXIMATE_HOLDERS.has(String(p.holder)) ||
  (p.holder === 'russia-occupied-ukraine' && !String((p.label as { en?: string } | undefined)?.en ?? '').startsWith('Crimea'));

interface Geometry { properties?: Record<string, unknown> }
const control = JSON.parse(readFileSync(FILE, 'utf8')) as { topology: { objects: Record<string, { geometries: Geometry[] }> } };

let marked = 0;
for (const { id } of plan.planned) {
  const object = control.topology.objects[id];
  if (!object) throw new Error(`control.json has no object ${id}`);
  for (const g of object.geometries) {
    const props = { ...g.properties };
    if (isApproximate(id, props)) {
      props.certainty = 'approximate';
      marked++;
    } else delete props.certainty;
    g.properties = props;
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
if (rings.zeroArea || rings.selfCrossing) throw new Error(`control.json has bad rings: ${JSON.stringify(rings)}`);
writeJson(FILE, control);
console.log(`${FILE}: ${marked} feature(s) marked approximate; rings: ${rings.rings}, zero-area ${rings.zeroArea}, self-crossing ${rings.selfCrossing}`);
