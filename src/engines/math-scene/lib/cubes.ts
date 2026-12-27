/**
 * The geometry of model `cubes` (docs/81 §3.1), pure so it can be tested: a
 * solid as unit cells or as whole layers, how many of its cubes and of its
 * unit squares are seen from the isometric camera, a tank's water, the nine
 * edges of a cuboid seen and the three hidden, and isometric dot paper.
 *
 * Axes (the camera of `lib/project.ts`, turn 0): x runs to the right and
 * towards the viewer, y to the right and away, z up. The faces seen are the
 * top (+z), the front left (−y) and the front right (+x); the nearest upright
 * edge stands at (l, 0). One step along any axis is one step on the paper: x
 * goes one column right and half a step down, y one column right and half a
 * step up, z one step up.
 *
 * Paper dots are written `[column, dot in that column from the bottom]`; the
 * dots of the odd columns sit half a step higher.
 */
import type { CubeSize, CubesSpec, CubeTone } from '../schema';
import type { Vec3 } from './solid';

export type Cell = readonly [number, number, number];
export type Dot = readonly [number, number];

/** The nine edges of a cuboid that are seen, in the order they are drawn (`low-…` and `top-…` run from the nearest upright edge, `up`). */
export const ISO_EDGES = ['up', 'low-left', 'low-right', 'top-left', 'top-right', 'up-left', 'up-right', 'back-left', 'back-right'] as const;
export type IsoEdge = (typeof ISO_EDGES)[number];

/* ------------------------------------------------------------------ */
/* Cells and layers                                                    */
/* ------------------------------------------------------------------ */

/** The unit cells of a cuboid (its first `layers`), layer by layer from the ground. */
export function cuboidCells(size: CubeSize, layers = size[2]): Cell[] {
  const out: Cell[] = [];
  for (let z = 0; z < Math.min(layers, size[2]); z++) for (let y = 0; y < size[1]; y++) for (let x = 0; x < size[0]; x++) out.push([x, y, z]);
  return out;
}

/** The unit cells a drawing shows (`null`: a flat sheet, a tank, nothing). */
export function cellsOf(s: CubesSpec): Cell[] | null {
  if (s.cells) return s.cells;
  return s.size ? cuboidCells(s.size, s.layers) : null;
}

/** How many unit cubes a drawing shows. */
export function cubeCount(s: CubesSpec): number | null {
  if (s.cells) return s.cells.length;
  return s.size ? s.size[0] * s.size[1] * Math.min(s.layers ?? s.size[2], s.size[2]) : null;
}

/** The box round some cells: its size, from the origin of the smallest cell. */
export function extent(cells: readonly Cell[]): { min: Cell; size: CubeSize } {
  const lo = [0, 1, 2].map((i) => Math.min(...cells.map((c) => c[i]!))) as [number, number, number];
  const hi = [0, 1, 2].map((i) => Math.max(...cells.map((c) => c[i]!)) + 1) as [number, number, number];
  return { min: lo, size: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]] };
}

/** The cuboid some cells fill completely (`null`: they are not one). */
export function cuboidOf(cells: readonly Cell[]): CubeSize | null {
  if (cells.length === 0) return null;
  const { size } = extent(cells);
  return size[0] * size[1] * size[2] === new Set(cells.map(String)).size ? size : null;
}

/** Cubes in the air: not on the ground and not on another cube. */
export function floating(cells: readonly Cell[]): Cell[] {
  const on = new Set(cells.map(String));
  return cells.filter(([x, y, z]) => z > 0 && !on.has(String([x, y, z - 1])));
}

/** Layers of a drawing. */
export function layerCount(s: CubesSpec): number {
  const cells = cellsOf(s);
  return s.size ? Math.min(s.layers ?? s.size[2], s.size[2]) : cells ? extent(cells).size[2] : 0;
}

/** Are the joins between the cubes drawn (default: while every edge is at most 6)? */
export const seamsOf = (s: CubesSpec): boolean => s.seams ?? (s.size ? Math.max(...s.size) <= 6 : true);

/** How far each layer is lifted off the one below (1 = one cube); `true`: as far as the solid is deep, so the back row shows (at most 2). */
export function apartOf(s: CubesSpec): number {
  if (s.apart !== true) return s.apart || 0;
  const cells = cellsOf(s);
  const size = s.size ?? (cells ? extent(cells).size : null);
  return size ? Math.min(2, size[0], size[1]) : 0;
}

/** The colour of a cube: its own, its layer's, everything's. */
export function toneOf(s: CubesSpec, c: Cell): CubeTone {
  return s.tone?.[`[${c.join(',')}]`] ?? s.tone?.[`layer-${c[2] + 1}`] ?? s.tone?.all ?? 'cold';
}

/* ------------------------------------------------------------------ */
/* What is seen                                                        */
/* ------------------------------------------------------------------ */

/** Nearer the viewer is larger. */
export const depthOf = (c: Cell): number => c[0] - c[1] + c[2];

/** Cells in the order they are painted, farthest first. */
export const paintCells = (cells: readonly Cell[]): Cell[] => [...cells].sort((a, b) => depthOf(a) - depthOf(b));

type Face = 'top' | 'left' | 'right';

/** The two paper triangles a unit face covers (as sums of their corners on the dot lattice: unique to each triangle). */
function triangles([x, y, z]: Cell, face: Face): string[] {
  const at = (dx: number, dy: number, dz: number): [number, number] => [x + dx + y + dy, 2 * (z + dz) + (y + dy) - (x + dx)];
  const key = (...p: [number, number][]) => `${p.reduce((s, q) => s + q[0], 0)},${p.reduce((s, q) => s + q[1], 0)}`;
  if (face === 'top') return [key(at(0, 0, 1), at(1, 0, 1), at(0, 1, 1)), key(at(1, 1, 1), at(1, 0, 1), at(0, 1, 1))];
  if (face === 'left') return [key(at(0, 0, 0), at(1, 0, 1), at(1, 0, 0)), key(at(0, 0, 0), at(1, 0, 1), at(0, 0, 1))];
  return [key(at(1, 0, 0), at(1, 1, 0), at(1, 0, 1)), key(at(1, 1, 0), at(1, 1, 1), at(1, 0, 1))];
}

/**
 * The cubes and the unit squares seen from the isometric camera: a square is seen when at least half of it is (a cube in
 * front covers whole triangles of the paper), a cube when one of its squares is.
 */
export function seen(cells: readonly Cell[]): { cubes: Cell[]; faces: number } {
  const front = new Map<string, { depth: number; face: string; cell: Cell }>();
  for (const c of cells)
    for (const f of ['top', 'left', 'right'] as const)
      for (const t of triangles(c, f)) {
        const cur = front.get(t);
        if (!cur || depthOf(c) > cur.depth) front.set(t, { depth: depthOf(c), face: `${c.join(',')}${f}`, cell: c });
      }
  const cubes = new Map([...front.values()].map((v) => [String(v.cell), v.cell]));
  return { cubes: [...cubes.values()], faces: new Set([...front.values()].map((v) => v.face)).size };
}

/* ------------------------------------------------------------------ */
/* Volume and water                                                    */
/* ------------------------------------------------------------------ */

export const volumeOf = ([l, b, h]: CubeSize): number => l * b * h;

/** The depth of the water in a tank (`null`: none drawn). */
export function waterDepth(s: CubesSpec): number | null {
  const w = s.tank?.water;
  if (w === undefined || !s.tank) return null;
  if (typeof w === 'number') return w;
  const [n, d] = w.split('/').map(Number) as [number, number];
  return Math.round(((n * s.tank.size[2]) / d) * 1e6) / 1e6;
}

/* ------------------------------------------------------------------ */
/* The edges of a cuboid                                               */
/* ------------------------------------------------------------------ */

/** The ends of the nine edges seen, in the order they are drawn: the nearest upright first, each from a corner already reached. */
export function visibleEdges([l, b, h]: CubeSize): Record<IsoEdge, [Vec3, Vec3]> {
  return {
    up: [[l, 0, 0], [l, 0, h]],
    'low-left': [[l, 0, 0], [0, 0, 0]],
    'low-right': [[l, 0, 0], [l, b, 0]],
    'top-left': [[l, 0, h], [0, 0, h]],
    'top-right': [[l, 0, h], [l, b, h]],
    'up-left': [[0, 0, 0], [0, 0, h]],
    'up-right': [[l, b, 0], [l, b, h]],
    'back-left': [[l, b, h], [0, b, h]],
    'back-right': [[0, 0, h], [0, b, h]],
  };
}

/** The three edges that meet at the corner behind. */
export const hiddenEdges = ([l, b, h]: CubeSize): [Vec3, Vec3][] => [
  [[0, b, 0], [0, 0, 0]],
  [[0, b, 0], [l, b, 0]],
  [[0, b, 0], [0, b, h]],
];

/** Which of the three ways an edge runs: along the length, the breadth or the height. */
export const wayOf = ([a, b]: readonly [Vec3, Vec3]): 'l' | 'b' | 'h' => (a[0] !== b[0] ? 'l' : a[1] !== b[1] ? 'b' : 'h');

/* ------------------------------------------------------------------ */
/* Isometric dot paper                                                 */
/* ------------------------------------------------------------------ */

const half = (col: number): number => (Math.abs(col) % 2 === 1 ? 0.5 : 0);
/** How high a dot sits, in steps. */
export const dotHeight = ([c, r]: Dot): number => r + half(c);
export const sameDot = (a: Dot, b: Dot): boolean => a[0] === b[0] && a[1] === b[1];

/** The dot a corner of the solid falls on, when the foot of the nearest upright edge, `(l, 0, 0)`, is at `at`. */
export function dotAt(p: Vec3, size: CubeSize, at: Dot): Dot {
  const dx = p[0] - size[0];
  const col = at[0] + dx + p[1];
  return [col, dotHeight(at) + p[2] + (p[1] - dx) / 2 - half(col)];
}

/** The unit steps of a straight line between two dots (`null`: it does not run along the dots). */
export function unitSteps(a: Dot, b: Dot): [Dot, Dot][] | null {
  const dc = b[0] - a[0];
  const dh = dotHeight(b) - dotHeight(a);
  const n = dc === 0 ? Math.abs(dh) : Math.abs(dc);
  if (n === 0 || (dc !== 0 && Math.abs(dh) !== Math.abs(dc) / 2)) return null;
  const at = (k: number): Dot => {
    const col = a[0] + (dc * k) / n;
    return [col, dotHeight(a) + (dh * k) / n - half(col)];
  };
  return Array.from({ length: n }, (_, k) => [at(k), at(k + 1)]);
}

/** One unit step's name, the same from either end. */
export const stepKey = (a: Dot, b: Dot): string => [a, b].map((d) => d.join(',')).sort().join('|');

export const segKeys = (segs: readonly (readonly [Dot, Dot])[]): Set<string> => new Set(segs.flatMap(([a, b]) => (unitSteps(a, b) ?? []).map(([p, q]) => stepKey(p, q))));

/** Edges of the solid as lines on the paper. */
export const onPaper = (edges: readonly (readonly [Vec3, Vec3])[], size: CubeSize, at: Dot): [Dot, Dot][] => edges.map(([p, q]) => [dotAt(p, size, at), dotAt(q, size, at)]);
