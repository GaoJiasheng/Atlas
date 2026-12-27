/**
 * singapore-reclamation (docs/83 §3): the coast chain keeps the coasts of the two topics it comes from, new land appears
 * only from the date of the coast that shows it, and events, sources and the shared definition stay identical to the
 * topics they were copied from.
 */
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { feature } from 'topojson-client';
import type { FeatureCollection, Position } from 'geojson';
import { ringIssues } from '../scripts/geo/lib/rings';

type Topology = Parameters<typeof feature>[0] & {
  transform: { scale: [number, number]; translate: [number, number] };
  objects: Record<string, Parameters<typeof feature>[1] & object>;
};
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const topology = (name: string): Topology => read(`public/geo/${name}.json`);
const features = (name: string) => {
  const data = topology(name);
  return (feature(data, data.objects[name]!) as unknown as FeatureCollection).features;
};
const polygons = (f: FeatureCollection['features'][number]): Position[][][] =>
  f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [];

const chain = topology('land-sg-reclaim');
const { scale, translate } = chain.transform;
/** Every vertex as a cell of the chain's own grid. */
const cells = (polys: Position[][][]) =>
  new Set(polys.flat(2).map(([x = 0, y = 0]) => `${Math.round((x - translate[0]) / scale[0])},${Math.round((y - translate[1]) / scale[1])}`));
const eras = (name: string) => new Map(features(name).filter((f) => f.properties?.kind === 'land').map((f) => [String(f.properties!.id), f]));
const ours = eras('land-sg-reclaim');

describe('land-sg-reclaim: 13 coasts from two earlier topics', () => {
  it('leaves both source files as they were', () => {
    const sha = (name: string) => createHash('sha256').update(readFileSync(`public/geo/${name}.json`)).digest('hex');
    expect(sha('land-sg-history')).toBe('fee37dc2b137495d5b3612a1784892e755977f1750ea1330f94d69a293dd0b1b');
    expect(sha('land-sg-modern')).toBe('7dc927f06fce35a0251a6ba0b80d3407618648dac9cf72ea291a830143020caf');
  });

  it('runs L0 to L12 without a gap or an overlap', () => {
    const rows = [...ours.values()].map((f) => f.properties!);
    expect(rows.map((p) => p.id)).toEqual(Array.from({ length: 13 }, (_, i) => `L${i}`));
    for (let i = 1; i < rows.length; i++) expect(rows[i]!.from).toBe(rows[i - 1]!.to);
  });

  it.each(['L6', 'L7', 'L8', 'L9', 'L10', 'L11'])('%s is the satellite or 2019 coast, vertex for vertex', (id) => {
    expect(cells(polygons(ours.get(id)!))).toEqual(cells(polygons(eras('land-sg-modern').get(id)!)));
  });

  it.each(['L0', 'L1', 'L2', 'L3', 'L4', 'L5'])('%s is the old-map coast plus islands of 1973', (id) => {
    const mine = cells(polygons(ours.get(id)!));
    const source = cells(polygons(eras('land-sg-history').get(id)!));
    const islands = cells(polygons(ours.get('L6')!));
    expect([...source].filter((c) => !mine.has(c))).toEqual([]);
    expect([...mine].filter((c) => !source.has(c) && !islands.has(c))).toEqual([]);
  });

  it('has no zero-area or self-crossing ring', () => {
    expect(ringIssues([...ours.values()].flatMap(polygons))).toMatchObject({ zeroArea: 0, selfCrossing: 0 });
  });
});

describe('new land by period', () => {
  const starts = [...ours.values()].slice(1).map((f) => {
    const [y = 0, m = 1, d = 1] = String(f.properties!.from).split('-').map(Number);
    const day = (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000;
    return Math.floor((y + day / ((Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)) / 86400000)) * 1e4) / 1e4;
  });
  const layers = ['1822-1964', '1965-1989', '1990-2009', '2010-2025'].map((n) => `sg-rc-added-${n}`);

  it('shows a patch only from the date of the coast it first appears on', () => {
    for (const name of layers)
      for (const f of features(name)) {
        expect(starts).toContain(f.properties!.f);
        expect(f.properties!.a).toBeGreaterThan(0);
      }
  });

  it('has clean rings and stays inside its size budgets', () => {
    for (const name of [...layers, 'sg-rc-mangroves-2020'])
      expect(ringIssues(features(name).flatMap(polygons)), name).toMatchObject({ zeroArea: 0, selfCrossing: 0 });
    const kb = (names: string[]) => names.reduce((n, name) => n + statSync(`public/geo/${name}.json`).size, 0) / 1024;
    expect(kb(['land-sg-reclaim'])).toBeLessThan(550);
    expect(kb(layers)).toBeLessThan(250);
    expect(kb(['sg-rc-shore-1819'])).toBeLessThan(30);
    expect(kb(['sg-rc-mangroves-2020'])).toBeLessThan(80);
  });
});

describe('copied from other Singapore topics', () => {
  const data = (slug: string, file: string) => read(`src/content/topics/${slug}/data/${file}.json`);
  type Event = { id: string; sources: string[] };
  type Source = { id: string; text: unknown; url?: string };
  const COPIED = {
    'singapore-1819-1965': ['boat-quay-fill', 'telok-ayer-reclamation'],
    'singapore-land-use': ['east-coast-reclamation', 'marina-bay-reclamation', 'jurong-island-opens', 'tuas-reclamation', 'changi-airport-opens'],
  };
  const bare = (slug: string, id: string) => {
    const event = (data(slug, 'events') as Event[]).find((e) => e.id === id)!;
    const sources = data(slug, 'sources').sources as Source[];
    // Source numbers differ between topics; what they point to must not.
    return { ...event, sources: event.sources.map((s) => { const { text, url } = sources.find((x) => x.id === s)!; return { text, url }; }) };
  };

  it.each(Object.entries(COPIED).flatMap(([slug, ids]) => ids.map((id) => [slug, id] as const)))('%s: %s', (slug, id) => {
    expect(bare('singapore-reclamation', id)).toEqual(bare(slug, id));
  });

  it('uses the same definition of land reclamation as singapore-land-use', () => {
    const term = (slug: string) => {
      const { id, term, definition } = data(slug, 'glossary').terms.find((t: { id: string }) => t.id === 'land-reclamation');
      return { id, term, definition };
    };
    expect(term('singapore-reclamation')).toEqual(term('singapore-land-use'));
  });
});
