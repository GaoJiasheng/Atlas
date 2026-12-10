/**
 * After ohm-export.ts: osmtogeojson returns a relation made of a single closed
 * outer way as that way's feature, not as `relation/<id>`, so ohm-export.ts
 * reports "no area geometry" for it (Great Zimbabwe, early Kongo, Torwa,
 * Rozvi). This script assembles the rings of every relation of a set that is
 * missing from work/ohm-<set>.geojson straight from the Overpass response
 * (`out geom`): member ways joined end to end into closed rings, outer and
 * inner by role. Nodes are not moved; nothing is added.
 *
 *   pnpm tsx scripts/geo/africa-states/ohm-rings.ts
 */
import { existsSync, readFileSync } from 'node:fs';
import type { Feature, FeatureCollection, Position } from 'geojson';
import { pointInRing, writeJson } from '../lib/common';

const DIR = 'scripts/geo/africa-states';
interface Member { type: string; role: string; geometry?: { lat: number; lon: number }[] }
interface Rel { type: string; id: number; tags: Record<string, string>; members: Member[] }
const sources = JSON.parse(readFileSync(`${DIR}/sources.json`, 'utf8')) as { ohm: Record<string, { date: string; relations: Record<string, string> }> };

const key = (p: Position) => `${p[0]!.toFixed(7)},${p[1]!.toFixed(7)}`;
function rings(ways: Position[][]): Position[][] {
  const open = ways.map((w) => [...w]);
  const out: Position[][] = [];
  while (open.length) {
    let ring = open.shift()!;
    let grew = true;
    while (key(ring[0]!) !== key(ring[ring.length - 1]!) && grew) {
      grew = false;
      for (let i = 0; i < open.length; i++) {
        const w = open[i]!;
        const end = key(ring[ring.length - 1]!);
        if (key(w[0]!) === end) ring = [...ring, ...w.slice(1)];
        else if (key(w[w.length - 1]!) === end) ring = [...ring, ...[...w].reverse().slice(1)];
        else continue;
        open.splice(i, 1);
        grew = true;
        break;
      }
    }
    if (key(ring[0]!) !== key(ring[ring.length - 1]!)) throw new Error(`ring does not close (${ring.length} nodes)`);
    out.push(ring);
  }
  return out;
}

for (const [set, def] of Object.entries(sources.ohm)) {
  const rawFile = `${DIR}/raw/ohm-${set}.json`;
  const workFile = `${DIR}/work/ohm-${set}.geojson`;
  if (!existsSync(rawFile) || !existsSync(workFile)) continue;
  const data = JSON.parse(readFileSync(rawFile, 'utf8')) as { elements: Rel[] };
  const fc = JSON.parse(readFileSync(workFile, 'utf8')) as FeatureCollection;
  const have = new Set(fc.features.map((f) => Number(f.properties?.ohm)));
  let added = 0;
  for (const relId of Object.keys(def.relations).map(Number)) {
    if (have.has(relId)) continue;
    const rel = data.elements.find((e) => e.type === 'relation' && e.id === relId);
    if (!rel) throw new Error(`ohm-${set}: relation ${relId} not in the Overpass response`);
    const ways = (role: string) => rel.members.filter((m) => m.type === 'way' && (m.role || 'outer') === role && m.geometry?.length).map((m) => m.geometry!.map((g) => [g.lon, g.lat] as Position));
    const outer = rings(ways('outer'));
    const inner = rings(ways('inner'));
    const polys = outer.map((o) => [o, ...inner.filter((h) => pointInRing(h[0]!, o))]);
    const name = rel.tags['name:en'] ?? rel.tags.name ?? '';
    const f: Feature = {
      type: 'Feature',
      properties: { ohm: relId, name, start_date: rel.tags.start_date ?? null, end_date: rel.tags.end_date ?? null },
      geometry: polys.length === 1 ? { type: 'Polygon', coordinates: polys[0]! } : { type: 'MultiPolygon', coordinates: polys },
    };
    fc.features.push(f);
    added++;
    console.log(`ohm-${set}: r${relId} ${name}: ${outer.length} outer, ${inner.length} inner ring(s) from ${rel.members.filter((m) => m.type === 'way').length} way(s)`);
  }
  if (added) writeJson(workFile, fc);
}
