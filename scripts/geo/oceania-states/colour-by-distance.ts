/**
 * Holder colours for oceania-states, run after colour-holders.ts --write.
 * colour-holders.ts colours by shared borders, and island holders share almost
 * none, so it gave Britain and France (and Germany, the United States and New
 * Zealand) the same colour. Here the colonial powers get fixed colours, and
 * every other holder the colour whose nearest same-coloured holder (in any
 * keyframe, km between outline vertices) is farthest away.
 *
 *   pnpm tsx scripts/geo/oceania-states/colour-by-distance.ts
 */
import { readFileSync } from 'node:fs';
import type { FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';
import { feature } from 'topojson-client';
import { writeJson } from '../lib/common';

const CONTROL = 'src/content/topics/oceania-states/data/control.json';
const ENTITIES = 'src/content/topics/oceania-states/data/entities.json';
/** Colonial powers, and two holders that share a colour with one of them but never appear in the same frame. */
const FIXED: Record<string, number> = { spain: 7, 'hawaii-kingdom': 6, britain: 1, france: 2, germany: 3, usa: 4, japan: 5, australia: 6, 'new-zealand': 7, netherlands: 8 };

type Topology = Parameters<typeof feature>[0];
type TopoObject = Parameters<typeof feature>[1];
const control = JSON.parse(readFileSync(CONTROL, 'utf8')) as { topology: Topology & { objects: Record<string, TopoObject> }; keyframes: { object: string }[] };

/** Per keyframe: holder -> every fifth outline vertex. */
const frames: Map<string, Position[]>[] = control.keyframes.map((k) => {
  const fc = feature(control.topology, control.topology.objects[k.object]!) as unknown as FeatureCollection<Polygon | MultiPolygon>;
  const m = new Map<string, Position[]>();
  for (const f of fc.features) {
    const holder = String(f.properties?.holder);
    const list = m.get(holder) ?? [];
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const p of polys) p[0]!.forEach((q, i) => i % 5 === 0 && list.push(q));
    m.set(holder, list);
  }
  return m;
});

function km(a: Position, b: Position): number {
  const [ax = 0, ay = 0] = a;
  const [bx = 0, by = 0] = b;
  let dx = Math.abs(ax - bx);
  if (dx > 180) dx = 360 - dx;
  dx *= Math.cos((((ay + by) / 2) * Math.PI) / 180);
  return Math.hypot(dx, ay - by) * 111;
}

/** Smallest distance between two holders in any frame where both appear. */
const near = new Map<string, number>();
const pair = (a: string, b: string) => [a, b].sort().join(' ');
for (const m of frames) {
  const holders = [...m.keys()];
  holders.forEach((a, i) => {
    for (const b of holders.slice(i + 1)) {
      let d = Infinity;
      for (const p of m.get(a)!) {
        for (const q of m.get(b)!) d = Math.min(d, km(p, q));
        if (d < 50) break;
      }
      near.set(pair(a, b), Math.min(near.get(pair(a, b)) ?? Infinity, d));
    }
  });
}

const colour: Record<string, number> = { ...FIXED };
const others = [...new Set(frames.flatMap((m) => [...m.keys()]))].filter((h) => !(h in FIXED));
for (const h of others) {
  let best = 1;
  let bestKm = -1;
  for (let k = 1; k <= 8; k++) {
    let d = Infinity;
    for (const [o, c] of Object.entries(colour)) if (c === k) d = Math.min(d, near.get(pair(h, o)) ?? Infinity);
    if (d > bestKm) {
      bestKm = d;
      best = k;
    }
  }
  colour[h] = best;
  console.log(`${h.padEnd(26)} holder-${best}  nearest same colour ${Number.isFinite(bestKm) ? `${Math.round(bestKm)} km` : 'never together'}`);
}

const entities = JSON.parse(readFileSync(ENTITIES, 'utf8')) as { id: string; color?: string }[];
for (const e of entities) if (colour[e.id]) e.color = `token:holder-${colour[e.id]}`;
writeJson(ENTITIES, entities, true);
