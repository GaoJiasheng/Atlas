/**
 * Keyframe recipes for compose.ts, the coast land of the pipeline, and the
 * entity list (docs/93 §4.1–4.2; docs/93-oceania-map-sources.md §4, §6.3).
 *
 *   pnpm tsx scripts/geo/oceania-states/build-keyframes.ts   # raw/parts.geojson, raw/coast-land.geojson, sources.json keyframes, data/entities.json
 *   pnpm tsx scripts/geo/lib/compose.ts --topic oceania-states
 *   pnpm tsx scripts/geo/lib/simplify.ts --topic oceania-states
 *   pnpm tsx scripts/geo/oceania-states/finalize-control.ts
 *   pnpm tsx scripts/geo/lib/colour-holders.ts --topic oceania-states --keep --write
 *   pnpm tsx scripts/geo/lib/check.ts --topic oceania-states
 *
 * Every step of keyframes.json names its geometry with selectors over the
 * datasets (nothing is drawn by hand):
 *   ne          Natural Earth 1:10m admin-0 unit by ADMIN; `box` keeps the single
 *               polygons whose centroid lies in one of the boxes (one island group)
 *   ne1 + adm0  Natural Earth 1:10m admin-1 units by name
 *   cs          CShapes 2.0 polygons of these GW codes valid on the frame date
 *   clio        Cliopatria v0.2.2 record valid in `year`
 * `region` (cs, clio) keeps the single polygons whose centroid lies in a named
 * region (the Pacific without the Americas, Australia, New Zealand, western New Guinea = inside Natural Earth's
 * Papua and Papua Barat provinces, Rapa Nui). The resolved polygons go to
 * raw/parts.geojson tagged `{ frame, step }`; sources.json gets one compose
 * step per plan step reading them back (`geojson` selector), with holder,
 * label and source ids. Steps paint in order, later over earlier.
 *
 * Coast land (survey §6.3, option 2): the runtime basemap is Natural Earth
 * 1:50m, which lacks most atolls, so the pipeline clips to the 1:50m land plus
 * every 1:10m island (world-atlas land-10m, Natural Earth, public domain) in
 * Oceania that no 1:50m polygon covers. Large coasts stay those of the drawn
 * basemap; atoll states keep a tint.
 *
 * Entities: `joined` = date of the first frame that draws the holder, `left` =
 * date of the next frame after the last that draws it (none when the last
 * frame draws it). Entities no frame draws (movement holders, the
 * Kīngitanga) keep their dates. Colours written by colour-holders.ts are kept.
 */
import { readFileSync } from 'node:fs';
import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';
import { feature as topoFeature } from 'topojson-client';
import { pointInPolygon, writeJson } from '../lib/common';
import type { Keyframe, Sources, Step } from '../lib/manifest';

const DIR = 'scripts/geo/oceania-states';
const RAW = `${DIR}/raw`;
const ENTITIES = 'src/content/topics/oceania-states/data/entities.json';

type Box = [number, number, number, number];
type Label = { en: string; zh: string };
type Geom =
  | string
  | { ne: string; box?: Box[] }
  | { ne1: string[]; adm0: string }
  | { cs: number[]; region?: string; date?: string }
  | { clio: string; year: number; region?: string };
interface PlanStep { holder: string; geom: Geom[]; src: string[]; note: string; label?: Label; approximate?: boolean }
interface Frame { id: string; t: string; approximate?: boolean; approximateHolders?: string[]; method: string; steps: PlanStep[]; checks: [string, [number, number], number, string?][] }
interface Plan { units: Record<string, Geom>; frames: Frame[] }

const plan = JSON.parse(readFileSync(`${DIR}/keyframes.json`, 'utf8')) as Plan;
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8')) as FeatureCollection;
const ne0 = read(`${RAW}/ne_10m_admin_0_countries.geojson`);
const ne1 = read(`${RAW}/ne_10m_admin_1_states_provinces.geojson`);
const cshapes = read(`${RAW}/cshapes-2.0.geojson`);
const clio = read(`${RAW}/cliopatria-oceania.geojson`);

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */

function polysOf(f: Feature): Position[][][] {
  const g = f.geometry;
  if (!g) return [];
  if (g.type === 'Polygon') return [g.coordinates];
  if (g.type === 'MultiPolygon') return g.coordinates;
  return [];
}
function centroid(poly: Position[][]): [number, number] {
  const r = poly[0]!;
  let x = 0;
  let y = 0;
  for (const p of r) {
    x += p[0] ?? 0;
    y += p[1] ?? 0;
  }
  return [x / r.length, y / r.length];
}
const inBox = ([x, y]: [number, number], [w, s, e, n]: Box) => x >= w && x <= e && y >= s && y <= n;
/** Rings that span more than 180° of longitude (data that wraps the antimeridian) are moved to one side and split by compose's clip. */
function fixWrap(poly: Position[][]): Position[][] {
  const xs = poly[0]!.map((p) => p[0] ?? 0);
  if (Math.max(...xs) - Math.min(...xs) <= 180) return poly;
  return poly.map((r) => r.map((p) => [(p[0] ?? 0) < 0 ? (p[0] ?? 0) + 360 : (p[0] ?? 0), p[1] ?? 0]));
}

const papuaProvinces = ne1.features.filter((f) => f.properties?.admin === 'Indonesia' && ['Papua', 'Papua Barat'].includes(String(f.properties?.name)));
const REGIONS: Record<string, (c: [number, number]) => boolean> = {
  aus: ([x, y]) => x >= 110 && x <= 160 && y < -9.5,
  nz: ([x, y]) => (x >= 160 || x <= -175) && y < -28,
  'aus-nz': (c) => REGIONS.aus!(c) || REGIONS.nz!(c),
  'west-papua': (c) => papuaProvinces.some((f) => polysOf(f).some((p) => pointInPolygon(c, p))),
  'rapa-nui': (c) => inBox(c, [-110, -28, -109, -26.9]),
  /** The Pacific islands, without the Mexican coast that the Spanish Empire's records also cover. */
  pacific: ([x]) => x >= 110 || x <= -125,
};

function validOn(f: Feature, date: string): boolean {
  const d = (s: string) => {
    const [dd, mm, yyyy] = s.slice(0, 10).split('.');
    return `${yyyy}-${mm}-${dd}`;
  };
  // CShapes dates are written in CET as the evening before (31.12.1885 23:00 = 1 January 1886).
  const shift = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
  const from = shift(d(String(f.properties?.gwsdate)));
  const to = shift(d(String(f.properties?.gwedate)));
  return from <= date && date < to;
}

function resolve(g: Geom, frame: Frame): Position[][][] {
  if (typeof g === 'string') {
    const unit = plan.units[g];
    if (!unit) throw new Error(`unknown unit ${g}`);
    return resolve(unit, frame);
  }
  if ('ne' in g) {
    const hit = ne0.features.filter((f) => f.properties?.ADMIN === g.ne);
    if (!hit.length) throw new Error(`no NE unit ${g.ne}`);
    const polys = hit.flatMap(polysOf);
    return g.box ? polys.filter((p) => g.box!.some((b) => inBox(centroid(p), b))) : polys;
  }
  if ('ne1' in g) {
    const hit = ne1.features.filter((f) => f.properties?.admin === g.adm0 && g.ne1.includes(String(f.properties?.name)));
    if (hit.length !== g.ne1.length) throw new Error(`NE admin-1 ${g.adm0}: found ${hit.length} of ${g.ne1.join(', ')}`);
    return hit.flatMap(polysOf);
  }
  const keep = (polys: Position[][][], region?: string) => {
    if (!region) return polys;
    const test = REGIONS[region];
    if (!test) throw new Error(`unknown region ${region}`);
    return polys.filter((p) => test(centroid(p)));
  };
  if ('cs' in g) {
    const date = g.date ?? (frame.t.length === 4 ? `${frame.t}-07-01` : frame.t);
    const hit = cshapes.features.filter((f) => g.cs.includes(Number(f.properties?.gwcode)) && validOn(f, date));
    const codes = new Set(hit.map((f) => Number(f.properties?.gwcode)));
    for (const c of g.cs) if (!codes.has(c)) throw new Error(`${frame.id}: CShapes ${c} not valid on ${date}`);
    return keep(hit.flatMap(polysOf).map(fixWrap), g.region);
  }
  const hit = clio.features.filter((f) => f.properties?.Name === g.clio && Number(f.properties?.FromYear) <= g.year && g.year <= Number(f.properties?.ToYear));
  if (hit.length !== 1) throw new Error(`${frame.id}: Cliopatria ${g.clio} ${g.year}: ${hit.length} records`);
  return keep(hit.flatMap(polysOf), g.region);
}

/* ------------------------------------------------------------------ */
/* Parts and recipes                                                   */
/* ------------------------------------------------------------------ */

const parts: Feature<MultiPolygon>[] = [];
const keyframes: Keyframe[] = [];
const drawnIn = new Map<string, string[]>();
for (const frame of plan.frames) {
  const steps: Step[] = [];
  frame.steps.forEach((s, i) => {
    const polys = s.geom.flatMap((g) => resolve(g, frame));
    if (!polys.length) throw new Error(`${frame.id} step ${i} (${s.note}): no geometry`);
    const tag = `${frame.id}/${i}`;
    parts.push({ type: 'Feature', properties: { frame: frame.id, step: tag }, geometry: { type: 'MultiPolygon', coordinates: polys } });
    const step: Step = { note: s.note, holder: s.holder, src: s.src, from: { geojson: 'parts', where: { step: tag } } };
    if (s.label) step.label = s.label;
    steps.push(step);
    const list = drawnIn.get(s.holder) ?? [];
    if (!list.includes(frame.id)) list.push(frame.id);
    drawnIn.set(s.holder, list);
  });
  keyframes.push({
    id: frame.id,
    t: frame.t,
    method: frame.method,
    steps,
    checks: frame.checks.map(([name, center, zoom, source]) => ({ name, center, zoom, ...(source ? { source } : {}) })),
  });
}
writeJson(`${RAW}/parts.geojson`, { type: 'FeatureCollection', features: parts } satisfies FeatureCollection);

const manifestPath = `${DIR}/sources.json`;
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as Sources;
manifest.keyframes = keyframes;
writeJson(manifestPath, manifest, true);

/* ------------------------------------------------------------------ */
/* Coast land: 1:50m land plus the 1:10m islands it lacks              */
/* ------------------------------------------------------------------ */

type Topology = Parameters<typeof topoFeature>[0];
type TopoObject = Parameters<typeof topoFeature>[1];
function decode(file: string): Position[][][] {
  const data = JSON.parse(readFileSync(file, 'utf8')) as (Topology & { objects: Record<string, unknown> }) | FeatureCollection;
  if (data.type === 'FeatureCollection') return data.features.flatMap(polysOf);
  const topo = data;
  return Object.values(topo.objects).flatMap((o) => (topoFeature(topo, o as TopoObject) as unknown as FeatureCollection).features.flatMap(polysOf));
}
const oceania = (c: [number, number]) => {
  const [x, y] = c;
  if (y < -56 || y > 31) return false;
  return x >= 129 || x <= -105 || (x >= 110 && y < -9.5);
};
/** The runtime basemap (GeoJSON, rings unwrapped across ±180 by scripts/build-geo.ts). */
const land50 = decode('public/geo/land-50m.json');
const land10 = decode('node_modules/world-atlas/land-10m.json');
const bbox = (p: Position[][]) => {
  const xs = p[0]!.map((q) => q[0] ?? 0);
  const ys = p[0]!.map((q) => q[1] ?? 0);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as Box;
};
const near50 = land50.filter((p) => oceania(centroid(p)) || bbox(p)[2] > 180 || bbox(p)[0] < -180).map((p) => ({ p, b: bbox(p) }));
/** 1:10m rings that cross the antimeridian come out of topojson as a band from −180 to 180: unwrap them (east of 180 is written > 180, as land-50m does). */
const unwrap = (p: Position[][]): Position[][] => {
  const [w, , e] = bbox(p);
  return e - w > 180 ? p.map((r) => r.map((q) => [(q[0] ?? 0) < 0 ? (q[0] ?? 0) + 360 : (q[0] ?? 0), q[1] ?? 0])) : p;
};
const extra = land10.map(unwrap).filter((p) => {
  const c = centroid(p);
  if (!oceania(c)) return false;
  return !near50.some(({ p: q, b }) => inBox(c, b) && pointInPolygon(c, q));
});
const coast: FeatureCollection<Polygon> = {
  type: 'FeatureCollection',
  features: [...land50, ...extra].map((p) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: p } })),
};
writeJson(`${RAW}/coast-land.geojson`, coast);

/* ------------------------------------------------------------------ */
/* Check view of K10: the holders of ww2 K12 in Micronesia             */
/* ------------------------------------------------------------------ */

{
  const ww2 = JSON.parse(readFileSync('src/content/topics/ww2/data/control.json', 'utf8')) as { topology: Topology; keyframes: { t: string; object: string }[] };
  const k12 = ww2.keyframes.find((k) => k.t.startsWith('1945-09-02'));
  if (!k12) throw new Error('ww2 control.json has no 1945-09-02 keyframe');
  const fc = topoFeature(ww2.topology, (ww2.topology as unknown as { objects: Record<string, TopoObject> }).objects[k12.object]!) as unknown as FeatureCollection;
  const micronesia = fc.features.flatMap((f) => polysOf(f).filter((p) => inBox(centroid(p), [129, 0, 175, 23])).map((p) => ({ type: 'Feature' as const, properties: { holder: f.properties?.holder }, geometry: { type: 'Polygon' as const, coordinates: p } })));
  writeJson(`${RAW}/ww2-k12.geojson`, { type: 'FeatureCollection', features: micronesia });
}

/* ------------------------------------------------------------------ */
/* Entities                                                            */
/* ------------------------------------------------------------------ */

interface Entity { id: string; name: Label; bloc: string; joined: string; left?: string; color?: string }
const entities = JSON.parse(readFileSync(ENTITIES, 'utf8')) as Entity[];
const order = plan.frames.map((f) => f.id);
const dateOf = (id: string) => plan.frames.find((f) => f.id === id)!.t.slice(0, 4);
for (const e of entities) {
  const frames = drawnIn.get(e.id);
  if (!frames) continue;
  frames.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  e.joined = dateOf(frames[0]!);
  const last = order.indexOf(frames[frames.length - 1]!);
  if (last === order.length - 1) delete e.left;
  else e.left = dateOf(order[last + 1]!);
}
for (const holder of drawnIn.keys()) if (!entities.some((e) => e.id === holder)) throw new Error(`holder ${holder} is not in entities.json`);
writeJson(ENTITIES, entities.map(({ id, name, bloc, joined, left, color }) => ({ id, name, bloc, joined, ...(left ? { left } : {}), ...(color ? { color } : {}) })), true);

console.log(`parts: ${parts.length} steps in ${plan.frames.length} frames; coast land: ${land50.length} 1:50m + ${extra.length} 1:10m polygons`);
for (const [h, f] of drawnIn) console.log(`  ${h.padEnd(26)} ${f.join(' ')}`);
