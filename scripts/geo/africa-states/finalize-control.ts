/**
 * After simplify.ts:
 * 1. Mark `certainty: "approximate"` (docs/06 「不确定的边界」: lighter tint and
 *    hatch, dashed frontier, key row "Approximate border") on every feature of
 *    the frames before 1900 (`approximate: true` in keyframes.json: Cliopatria
 *    and OpenHistoricalMap reconstructions, and the 1896 treaty borders, spec
 *    decision 6) and on the layers written approximate there (Darfur 1914,
 *    occupied Ethiopia 1936, Sinai 1975; work/approximate.json from
 *    build-keyframes.ts).
 * 2. Fail on any zero-area or self-crossing ring.
 * 3. Entities: `joined` / `left` = the first frame that draws the entity and
 *    the frame after the last one that draws it ("on the map from / until",
 *    topic.yaml `strings`); an entity no frame draws keeps its narrative date
 *    from entity-names.json `starts` (spec §4.1 lists it for the text).
 *
 *   pnpm tsx scripts/geo/africa-states/finalize-control.ts
 */
import { readFileSync } from 'node:fs';
import type { FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';
import { feature } from 'topojson-client';
import { writeJson } from '../lib/common';
import { ringIssues } from '../lib/rings';

const DIR = 'scripts/geo/africa-states';
const FILE = 'src/content/topics/africa-states/data/control.json';
const ENTITIES = 'src/content/topics/africa-states/data/entities.json';
const plan = JSON.parse(readFileSync(`${DIR}/keyframes.json`, 'utf8')) as { frames: { id: string; t: string; approximate?: boolean }[] };
const layers = JSON.parse(readFileSync(`${DIR}/work/approximate.json`, 'utf8')) as { frame: string; holder: string; label?: string }[];
const starts = (JSON.parse(readFileSync(`${DIR}/entity-names.json`, 'utf8')) as { starts: Record<string, string> }).starts;

interface Geometry { properties?: Record<string, unknown> }
const control = JSON.parse(readFileSync(FILE, 'utf8')) as { keyframes: { t: string; object: string }[]; topology: { objects: Record<string, { geometries: Geometry[] }> } };

let marked = 0;
const built = plan.frames.filter((f) => control.topology.objects[f.id]);
for (const f of built) {
  for (const g of control.topology.objects[f.id]!.geometries) {
    const props = { ...g.properties };
    const label = (props.label as { en?: string } | undefined)?.en;
    const layer = layers.some((l) => l.frame === f.id && l.holder === props.holder && (l.label === undefined || l.label === label));
    if (f.approximate || layer) {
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

const entities = JSON.parse(readFileSync(ENTITIES, 'utf8')) as { id: string; joined: string; left?: string }[];
let drawn = 0;
for (const e of entities) {
  const shown = built.filter((f) => control.topology.objects[f.id]!.geometries.some((g) => g.properties?.holder === e.id));
  if (shown.length) {
    drawn++;
    e.joined = shown[0]!.t;
    const next = plan.frames[plan.frames.findIndex((f) => f.id === shown[shown.length - 1]!.id) + 1];
    if (next) e.left = next.t;
    else delete e.left;
  } else {
    e.joined = starts[e.id]!;
    delete e.left;
  }
}
writeJson(ENTITIES, entities, true);
console.log(`${ENTITIES}: ${drawn} of ${entities.length} entities drawn on the built frames`);
