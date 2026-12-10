/**
 * After simplify.ts: mark control features `certainty: "approximate"` (docs/06
 * 「不确定的边界」: lighter tint and hatch, dashed frontier, key row
 * "Approximate border") as keyframes.json says:
 *   - every feature of a frame with `approximate: true` (K1–K3, Cliopatria only);
 *   - the holders in a frame's `approximateHolders` (K4: Cliopatria's settled
 *     area of the British colonies, Spanish Guam, the Dutch claim);
 *   - the features of steps with `approximate: true` (K9, K10: war-time
 *     holdings put onto whole islands and provinces), matched by holder and label.
 * Fails on any zero-area or self-crossing ring.
 *
 *   pnpm tsx scripts/geo/oceania-states/finalize-control.ts
 */
import { readFileSync } from 'node:fs';
import type { FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';
import { feature } from 'topojson-client';
import { writeJson } from '../lib/common';
import { ringIssues } from '../lib/rings';

const FILE = 'src/content/topics/oceania-states/data/control.json';
interface PlanStep { holder: string; label?: { en: string }; approximate?: boolean }
const plan = JSON.parse(readFileSync('scripts/geo/oceania-states/keyframes.json', 'utf8')) as {
  frames: { id: string; approximate?: boolean; approximateHolders?: string[]; steps: PlanStep[] }[];
};

interface Geometry { properties?: Record<string, unknown> }
const control = JSON.parse(readFileSync(FILE, 'utf8')) as { topology: { objects: Record<string, { geometries: Geometry[] }> } };

let marked = 0;
for (const f of plan.frames) {
  const object = control.topology.objects[f.id];
  if (!object) throw new Error(`control.json has no object ${f.id}`);
  const steps = f.steps.filter((s) => s.approximate).map((s) => `${s.holder}|${s.label?.en ?? ''}`);
  for (const g of object.geometries) {
    const props = { ...g.properties };
    const label = (props.label as { en?: string } | undefined)?.en ?? '';
    const approximate = f.approximate || f.approximateHolders?.includes(String(props.holder)) || steps.includes(`${String(props.holder)}|${label}`);
    if (approximate) {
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
