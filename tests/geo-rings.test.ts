import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { feature } from 'topojson-client';
import type { FeatureCollection } from 'geojson';
import { ringIssues, selfCrosses } from '../scripts/geo/lib/rings';

describe('ringIssues', () => {
  const square = [[0, 0], [4, 0], [4, 4], [0, 4], [0, 0]];
  const bowtie = [[0, 0], [4, 4], [4, 0], [1, 5], [0, 0]];
  const flat = [[0, 0], [2, 0], [4, 0], [0, 0]];

  it('flags a bow-tie and a zero-area ring, not a plain square or a touching vertex', () => {
    expect(selfCrosses(square)).toBe(false);
    expect(selfCrosses(bowtie)).toBe(true);
    // Two lobes sharing one vertex (touching, not crossing).
    expect(selfCrosses([[0, 0], [2, 2], [4, 0], [2, -2], [2, 2], [0, 4], [0, 0]])).toBe(false);
    expect(ringIssues([[square], [bowtie], [flat]])).toEqual({ rings: 3, zeroArea: 1, selfCrossing: 1 });
  });
});

describe('control keyframes have no wedge-makers', () => {
  for (const slug of ['ww1', 'ww2', 'four-taps', 'singapore-1819-1965', 'singapore-land-use', 'ancient-civilisations', 'silk-road', 'china-1911-1949', 'europe-states', 'southeast-asia-states', 'africa-states', 'south-asia-states', 'central-asia-states']) {
    it(`${slug}: 0 zero-area and 0 self-crossing rings`, () => {
      type Topology = Parameters<typeof feature>[0];
      const data = JSON.parse(readFileSync(`src/content/topics/${slug}/data/control.json`, 'utf8')) as {
        topology: Topology & { objects: Record<string, Parameters<typeof feature>[1] & object> };
        keyframes: { object: string }[];
      };
      const polygons = data.keyframes.flatMap((k) => {
        const fc = feature(data.topology, data.topology.objects[k.object]!) as unknown as FeatureCollection;
        return fc.features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : []));
      });
      expect(ringIssues(polygons)).toMatchObject({ zeroArea: 0, selfCrossing: 0 });
    });
  }
});

describe('island-scale basemap (public/geo/land-sg.json, docs/17 C1)', () => {
  type Topology = Parameters<typeof feature>[0];
  const data = JSON.parse(readFileSync('public/geo/land-sg.json', 'utf8')) as Topology & { objects: Record<string, Parameters<typeof feature>[1] & object> };
  const fc = feature(data, data.objects['land-sg']!) as unknown as FeatureCollection;
  const polys = (kind: string) =>
    fc.features
      .filter((f) => f.properties?.kind === kind)
      .flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : []));

  it('has the land and the mask the engine draws, with no wedge-makers', () => {
    expect(polys('land').length).toBeGreaterThan(10);
    expect(polys('mask').length).toBeGreaterThan(0);
    expect(ringIssues([...polys('land'), ...polys('mask')])).toMatchObject({ zeroArea: 0, selfCrossing: 0 });
  });

  it('covers Singapore only (the island and its offshore islands)', () => {
    for (const poly of polys('land'))
      for (const [x = 0, y = 0] of poly[0]!) {
        expect(x).toBeGreaterThan(103.55);
        expect(x).toBeLessThan(104.15);
        expect(y).toBeGreaterThan(1.1);
        expect(y).toBeLessThan(1.48);
      }
  });
});
