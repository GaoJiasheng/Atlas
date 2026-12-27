/** The geometry of model `cubes` (docs/81 §3.1): what is seen, layers, water, edges, isometric dot paper. */
import { describe, expect, it } from 'vitest';
import { apartOf, cuboidCells, cuboidOf, dotAt, dotHeight, extent, floating, hiddenEdges, ISO_EDGES, onPaper, seen, segKeys, unitSteps, visibleEdges, waterDepth, type Cell } from '../../src/engines/math-scene/lib/cubes';
import { at3, dotPoint, layoutCubes, paperDots, paperFor, STEP, COL, flat } from '../../src/engines/math-scene/lib/cubes-layout';
import { camera, facesViewer, rayHit } from '../../src/engines/math-scene/lib/project';
import type { Vec3 } from '../../src/engines/math-scene/lib/solid';

/** Counted by hand on the drawings. */
const HAND: [string, Cell[], number, number][] = [
  ['1 × 1 × 1', cuboidCells([1, 1, 1]), 1, 3],
  ['2 × 2 × 2', cuboidCells([2, 2, 2]), 7, 12],
  ['3 × 2 × 2', cuboidCells([3, 2, 2]), 10, 16],
  ['3 × 3 × 2', cuboidCells([3, 3, 2]), 14, 21],
  ['4 × 3 × 1', cuboidCells([4, 3, 1]), 12, 19],
  // An L of 4 cubes lying flat, two in a row and two more behind the left one: 4 tops, 2 fronts, 3 sides.
  ['a flat L', [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 2, 0]], 4, 9],
];

describe('what is seen', () => {
  it.each(HAND)('%s: cubes and unit squares seen', (_, cells, cubes, faces) => {
    expect(seen(cells).cubes).toHaveLength(cubes);
    expect(seen(cells).faces).toBe(faces);
  });

  it('agrees with a ray through the middle of each half square', () => {
    const cam = camera(1, 0);
    for (const [, cells] of HAND) {
      // Every face of every cube turned to the viewer; a face is seen when the ray through a half's middle meets it first.
      const faces: { cell: string; pts: Vec3[] }[] = cells.flatMap(([x, y, z]) => {
        const c = String([x, y, z]);
        return [
          { cell: c, pts: [[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]] as Vec3[] },
          { cell: c, pts: [[x, y, z], [x + 1, y, z], [x + 1, y, z + 1], [x, y, z + 1]] as Vec3[] },
          { cell: c, pts: [[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]] as Vec3[] },
        ];
      });
      const hits = new Set<string>();
      for (const f of faces)
        for (const tri of [[0, 1, 2], [0, 2, 3], [0, 1, 3], [1, 2, 3]]) {
          const mid = [0, 1, 2].map((i) => tri.reduce((s, k) => s + f.pts[k]![i]!, 0) / 3) as unknown as Vec3;
          const [x, y] = flat(mid);
          const hit = rayHit(faces.map((g) => g.pts), cam, x, y);
          if (hit) hits.add(faces[hit.face]!.cell);
        }
      expect(new Set(seen(cells).cubes.map(String))).toEqual(hits);
    }
  });

  it('draws the three faces that look at the viewer', () => {
    const cam = camera(1, 0);
    expect(facesViewer([0, 0, 1], cam) && facesViewer([0, -1, 0], cam) && facesViewer([1, 0, 0], cam)).toBe(true);
    expect(facesViewer([-1, 0, 0], cam) || facesViewer([0, 1, 0], cam)).toBe(false);
  });
});

describe('solids', () => {
  it('knows a cuboid, its box and what floats', () => {
    expect(cuboidOf(cuboidCells([3, 2, 2]))).toEqual([3, 2, 2]);
    expect(cuboidOf([[0, 0, 0], [1, 0, 0], [0, 1, 0]])).toBeNull();
    expect(extent([[1, 1, 0], [2, 1, 1]]).size).toEqual([2, 1, 2]);
    expect(floating([[0, 0, 0], [0, 0, 1], [1, 0, 1]])).toEqual([[1, 0, 1]]);
  });

  it('lifts layers far enough to see the back row', () => {
    expect(apartOf({ size: [3, 2, 2], apart: true })).toBe(2);
    expect(apartOf({ size: [3, 2, 2] })).toBe(0);
    expect(apartOf({ size: [3, 2, 2], apart: 1 })).toBe(1);
  });

  it('works out the depth of the water', () => {
    expect(waterDepth({ tank: { size: [40, 25, 32], water: '3/4' } })).toBe(24);
    expect(waterDepth({ tank: { size: [30, 20, 25], water: 10 } })).toBe(10);
    expect(waterDepth({ tank: { size: [30, 20, 25] } })).toBeNull();
  });
});

describe('isometric dot paper', () => {
  it('puts both ends of every unit step of every edge on a dot', () => {
    for (const size of [[1, 1, 1], [3, 2, 2], [4, 1, 2], [2, 1, 3], [3, 3, 1]] as [number, number, number][]) {
      const { cols, rows, at } = paperFor(size);
      const dots = new Set(paperDots(cols, rows).map(String));
      for (const [a, b] of onPaper([...Object.values(visibleEdges(size)), ...hiddenEdges(size)], size, at))
        for (const [p, q] of unitSteps(a, b)!) {
          expect(dots.has(String(p)), `${size}: ${p}`).toBe(true);
          expect(dots.has(String(q)), `${size}: ${q}`).toBe(true);
        }
    }
  });

  it('agrees with the camera: a corner is drawn on its dot', () => {
    const size: [number, number, number] = [3, 2, 2];
    for (const at of [[4, 1], [3, 0], [5, 2]] as [number, number][])
      for (const p of [[0, 0, 0], [3, 2, 2], [0, 2, 2], [3, 0, 1], [1, 1, 0]] as Vec3[]) {
        const [x, y] = dotPoint(dotAt(p, size, at), at, size[0]);
        expect(x).toBeCloseTo(flat(p)[0], 9);
        expect(y).toBeCloseTo(flat(p)[1], 9);
      }
  });

  it('spaces the dots alike in the three ways', () => {
    expect(Math.hypot(COL, STEP / 2)).toBeCloseTo(STEP, 12);
    expect(dotHeight([1, 0]) - dotHeight([0, 0])).toBe(0.5);
  });

  it('cuts lines into unit steps, only along the three ways', () => {
    expect(unitSteps([0, 0], [0, 3])).toHaveLength(3);
    expect(unitSteps([0, 0], [2, 1])).toHaveLength(2);
    expect(unitSteps([0, 0], [2, 0])).toBeNull();
    expect(unitSteps([1, 1], [1, 1])).toBeNull();
    // 9 edges of 3 × 2 × 2: three of each length; no step twice.
    const size: [number, number, number] = [3, 2, 2];
    expect(segKeys(onPaper(ISO_EDGES.map((e) => visibleEdges(size)[e]), size, [4, 1])).size).toBe(3 * (3 + 2 + 2));
  });
});

describe('the layout', () => {
  it('draws a row to one scale, inside its box', () => {
    const box = { x: 10, y: 20, w: 900, h: 420 };
    const places = layoutCubes([{ size: [6, 1, 1] }, { size: [3, 2, 1] }], box);
    expect(places[0]!.k).toBe(places[1]!.k);
    for (const [i, size] of ([[6, 1, 1], [3, 2, 1]] as Vec3[]).entries())
      for (const p of [[0, 0, 0], [size[0], 0, 0], size, [0, size[1], size[2]]] as Vec3[]) {
        const [x, y] = at3(places[i]!, p);
        expect(x).toBeGreaterThanOrEqual(box.x);
        expect(x).toBeLessThanOrEqual(box.x + box.w);
        expect(y).toBeGreaterThanOrEqual(box.y);
        expect(y).toBeLessThanOrEqual(box.y + box.h);
      }
  });

  it('draws a cube of 3 × 2 × 2 at least 28 px on a phone', () => {
    const [f] = layoutCubes([{ size: [3, 2, 2] }], { x: 0, y: 0, w: 358, h: 220 });
    expect(f!.k * STEP).toBeGreaterThanOrEqual(28);
  });
});
