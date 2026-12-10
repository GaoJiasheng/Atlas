/**
 * After simplify.ts: mark every control feature of the frames through 1800
 * (`approximate: true` in keyframes.json) `certainty: "approximate"` (docs/06
 * 「不确定的边界」: lighter tint and hatch, dashed frontier, key row
 * "Approximate border"). Cliopatria's authors call its polygons one version
 * of each territory with unquantified uncertainty (docs/85-europe-map-sources.md §1.1).
 * Fails on any zero-area or self-crossing ring.
 *
 *   pnpm tsx scripts/geo/west-asia-states/finalize-control.ts
 */
import { readFileSync } from 'node:fs';
import type { FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';
import { feature } from 'topojson-client';
import { writeJson } from '../lib/common';
import { ringIssues } from '../lib/rings';

const FILE = 'src/content/topics/west-asia-states/data/control.json';
const recipes = JSON.parse(readFileSync('scripts/geo/west-asia-states/sources.json', 'utf8')) as {keyframes:{id:string;steps:{holder:string;label?:{en:string;zh:string}}[]}[]};
const plan = JSON.parse(readFileSync('scripts/geo/west-asia-states/keyframes.json', 'utf8')) as { frames: { id: string; approximate?: boolean }[] };

interface Geometry { properties?: Record<string, unknown> }
const control = JSON.parse(readFileSync(FILE, 'utf8')) as { topology: { objects: Record<string, { geometries: Geometry[] }> } };

let marked = 0;
for (const f of plan.frames) {
  const object = control.topology.objects[f.id];
  if (!object) continue;
  for (const g of object.geometries) {
    const props = { ...g.properties };
    // Keep the 1994 label on the Gaza–Jericho agreement, before the 1995 A/B/C arrangements.
    if(f.id==='K19' && String((props.label as {en?:string}|undefined)?.en).startsWith('West Bank')) {
      props.label=recipes.keyframes.find(k=>k.id==='K19')!.steps.find(s=>s.holder==='palestinian-territory' && s.label?.en.startsWith('West Bank'))!.label;
    }
    if (f.approximate || ['artsakh','kurdistan-region'].includes(String(props.holder)) || (f.id === 'K19' && ['abkhazia','south-ossetia'].includes(String(props.holder))) || (['K14'].includes(f.id) && (props.src as string[] | undefined)?.includes('G2')) || (['K15','K16','K17','K18'].includes(f.id) && ['georgia','armenia','azerbaijan'].includes(String(props.holder)))) {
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
