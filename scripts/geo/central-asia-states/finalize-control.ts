/**
 * After simplify.ts: mark every control feature of the frames before 1800
 * (`approximate: true` in keyframes.json) `certainty: "approximate"` (docs/06
 * 「不确定的边界」: lighter tint and hatch, dashed frontier, key row
 * "Approximate border"). Cliopatria's authors call its polygons one version
 * of each territory with unquantified uncertainty (docs/85-europe-map-sources.md §1.1).
 * Fails on any zero-area or self-crossing ring.
 *
 *   pnpm tsx scripts/geo/central-asia-states/finalize-control.ts
 */
import { readFileSync } from 'node:fs';
import type { FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';
import { feature } from 'topojson-client';
import { writeJson } from '../lib/common';
import { ringIssues } from '../lib/rings';

const FILE = 'src/content/topics/central-asia-states/data/control.json';
const plan = JSON.parse(readFileSync('scripts/geo/central-asia-states/keyframes.json', 'utf8')) as { frames: { id: string; approximate?: boolean }[] };

interface Geometry { properties?: Record<string, unknown> }
const control = JSON.parse(readFileSync(FILE, 'utf8')) as { topology: { objects: Record<string, { geometries: Geometry[] }> } };

let marked = 0;
for (const f of plan.frames) {
  const object = control.topology.objects[f.id];
  if (!object) continue;
  for (const g of object.geometries) {
    const props = { ...g.properties };
    if (f.approximate || f.id === 'K14' || (f.id === 'K17' && props.holder === 'etr-1944') || (f.id === 'K13' && props.holder === 'kazakh-khanate') || String(props.holder).endsWith('-ssr') || props.holder === 'kazakh-assr-ca' || ['bukhara-prs','khorezm-prs'].includes(String(props.holder))) {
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

// All spec entities remain available to content even when a frame has no source
// polygon. For undrawn entries registry-starts.json is the narrative availability
// date (Cliopatria first record, OHM start_date, or the signed content plan), not a
// territorial claim. Drawn entities use their actual first/last built frame.
const registryFile = 'src/content/topics/central-asia-states/data/entities.json';
const registry = JSON.parse(readFileSync(registryFile, 'utf8')) as { id: string; joined: string; left?: string }[];
const starts = JSON.parse(readFileSync('scripts/geo/central-asia-states/registry-starts.json', 'utf8')) as Record<string, string>;
const dated = (JSON.parse(readFileSync('scripts/geo/central-asia-states/keyframes.json', 'utf8')) as {frames:{id:string;t:string}[]}).frames;
for (const e of registry) {
  const shown = dated.filter(f => control.topology.objects[f.id]?.geometries.some(g => g.properties?.holder === e.id));
  if (shown.length) {
    e.joined = shown[0]!.t;
    const last = dated.findIndex(f => f.id === shown[shown.length - 1]!.id);
    if (last < dated.length - 1) e.left = dated[last + 1]!.t;
    else delete e.left;
  } else {
    if (!starts[e.id]) throw new Error(`Missing narrative date for unused spec entity ${e.id}`);
    e.joined = starts[e.id]!;
    delete e.left;
  }
}
writeJson(registryFile, registry, true);
