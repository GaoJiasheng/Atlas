/**
 * Where the drawings of model `cubes` go on the stage (docs/81 §3.1): the
 * isometric camera of `lib/project.ts`, what each drawing takes up, the rows
 * they stand in, and the one scale they all share. Pure.
 */
import type { CubesSpec } from '../schema';
import { apartOf, cellsOf, dotAt, dotHeight, extent, layerCount, type Dot } from './cubes';
import { camera, project, type Camera } from './project';
import type { Vec3 } from './solid';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The camera on isometric grid paper. */
export const ISO: Camera = camera(1, 0);
/** One unit edge on the paper: a column of dots apart, a step up. */
export const COL = Math.SQRT1_2;
export const STEP = Math.sqrt(2 / 3);

/** World to paper (y up). */
export const flat = (p: Vec3): [number, number] => {
  const q = project(p, ISO);
  return [q.x, q.y];
};

export interface Place {
  /** Pixels per unit of the paper. */
  k: number;
  ox: number;
  oy: number;
  /** The middle of the drawing's cell, and where its caption stands. */
  cx: number;
  captionY: number;
}

export const toPx = (f: Place, [x, y]: readonly [number, number]): [number, number] => [f.ox + x * f.k, f.oy - y * f.k];
export const at3 = (f: Place, p: Vec3): [number, number] => toPx(f, flat(p));

/** Where a dot sits on the paper, the foot of the nearest upright edge at `at`. */
export function dotPoint(d: Dot, at: Dot, l: number): [number, number] {
  const [x, y] = flat([l, 0, 0]);
  return [x + (d[0] - at[0]) * COL, y + (dotHeight(d) - dotHeight(at)) * STEP];
}

/** The dot paper behind a drawing: a ring of dots wider than the solid. */
export function paperFor(size: readonly [number, number, number]): { cols: number; rows: number; at: Dot } {
  const [l, b, h] = size;
  const at: Dot = [l + 1, 1];
  const top = dotAt([0, b, h], [l, b, h], at);
  return { cols: l + b + 3, rows: top[1] + 2, at };
}

export function paperDots(cols: number, rows: number): Dot[] {
  return Array.from({ length: cols * rows }, (_, i): Dot => [i % cols, Math.floor(i / cols)]);
}

/** The outside of a drawing: length × breadth × height with its layers lifted. */
export function outer(s: CubesSpec): { min: Vec3; size: [number, number, number] } {
  if (s.tank) return { min: [0, 0, 0], size: [...s.tank.size] };
  const cells = cellsOf(s);
  if (!cells) return { min: [0, 0, 0], size: [1, 1, 1] };
  const n = layerCount(s);
  if (s.size) return { min: [0, 0, 0], size: [s.size[0], s.size[1], n + (n - 1) * apartOf(s)] };
  const e = extent(cells);
  return { min: [e.min[0], e.min[1], e.min[2]], size: [e.size[0], e.size[1], e.size[2] + (e.size[2] - 1) * apartOf(s)] };
}

interface Bounds {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

const boundsOfPts = (pts: readonly (readonly [number, number])[]): Bounds => ({
  x0: Math.min(...pts.map((p) => p[0])),
  x1: Math.max(...pts.map((p) => p[0])),
  y0: Math.min(...pts.map((p) => p[1])),
  y1: Math.max(...pts.map((p) => p[1])),
});

export function boundsOf(s: CubesSpec, paper?: { cols: number; rows: number; at: Dot; l: number }): Bounds {
  // A flat sheet is as long on the paper as the same edge of a cube.
  if (s.flat) return { x0: 0, x1: s.flat[0] * STEP, y0: 0, y1: s.flat[1] * STEP };
  const own = paper ?? (s.paper && s.size ? { ...paperFor(s.size), l: s.size[0] } : null);
  if (own) return boundsOfPts(paperDots(own.cols, own.rows).map((d) => dotPoint(d, own.at, own.l)));
  const { min, size } = outer(s);
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((i): Vec3 => [min[0] + (i & 1 ? size[0] : 0), min[1] + (i & 2 ? size[1] : 0), min[2] + (i & 4 ? size[2] : 0)]);
  return boundsOfPts(corners.map(flat));
}

/** Room for the numbers and words round a drawing, in pixels. */
function pads(s: CubesSpec, mini: boolean): { l: number; r: number; t: number; b: number } {
  const p = mini ? { l: 5, r: 5, t: 5, b: 5 } : { l: 10, r: 10, t: 8, b: 8 };
  if (s.dims) {
    p.b += s.dims === true || typeof s.dims === 'string' ? 26 : s.dims.l || s.dims.b ? 26 : 0;
    p.l += s.tank ? 62 : 34;
    p.r += 58;
  }
  if (s.ruler) p.l += 96;
  if (s.count) p.b += 14;
  if (s.label) p.b += 26;
  return p;
}

export interface LayoutOptions {
  /** At most this high. */
  maxH?: number;
  mini?: boolean;
  /** Pixels per unit shared with other pictures (at most). */
  unit?: number;
  paper?: { cols: number; rows: number; at: Dot; l: number };
}

/** One unit edge is never longer than this on the screen. */
const MAX_EDGE = 120;

function scaleIn(items: readonly CubesSpec[], w: number, h: number, o: LayoutOptions): number {
  return Math.min(
    ...items.map((s) => {
      const b = boundsOf(s, o.paper);
      const p = pads(s, !!o.mini);
      return Math.max(0.01, Math.min((w - p.l - p.r) / (b.x1 - b.x0), (h - p.t - p.b) / (b.y1 - b.y0)));
    }),
  );
}

/** The drawings in one row (or more, where that lets them be larger), all to one scale, each in the middle of its cell. */
export function layoutCubes(items: readonly CubesSpec[], box: Box, o: LayoutOptions = {}): Place[] {
  const H = Math.min(box.h, o.maxH ?? Infinity);
  const GAP = o.mini ? 6 : 18;
  let best = { cols: items.length, rows: 1, k: 0 };
  for (let cols = items.length; cols >= 1; cols--) {
    const rows = Math.ceil(items.length / cols);
    const k = scaleIn(items, (box.w - GAP * (cols - 1)) / cols, (H - GAP * (rows - 1)) / rows, o);
    // More rows only when the drawings gain by it.
    if (k > best.k * 1.15) best = { cols, rows, k };
  }
  const k = Math.min(best.k, MAX_EDGE / STEP, o.unit ?? Infinity);
  const cw = (box.w - GAP * (best.cols - 1)) / best.cols;
  // Rows as high as the drawings are, not as high as they could be.
  const need = Math.max(
    ...items.map((s) => {
      const b = boundsOf(s, o.paper);
      const p = pads(s, !!o.mini);
      return (b.y1 - b.y0) * k + p.t + p.b;
    }),
  );
  const top = box.y + (box.h - (need * best.rows + GAP * (best.rows - 1))) / 2;
  return items.map((s, i) => {
    const row = Math.floor(i / best.cols);
    const inRow = Math.min(best.cols, items.length - row * best.cols);
    const x = box.x + (box.w - (cw * inRow + GAP * (inRow - 1))) / 2 + (i % best.cols) * (cw + GAP);
    const y = top + row * (need + GAP);
    const b = boundsOf(s, o.paper);
    const p = pads(s, !!o.mini);
    const cx = x + p.l + (cw - p.l - p.r) / 2;
    const foot = y + need - p.b;
    return { k, ox: cx - ((b.x0 + b.x1) / 2) * k, oy: foot + b.y0 * k, cx, captionY: y + need - 8 };
  });
}

/** The scale a row of pictures shares (`unit` of each). */
export const sharedCubeUnit = (all: readonly CubesSpec[][], w: number, h: number): number => Math.min(...all.map((items) => layoutCubes(items, { x: 0, y: 0, w, h }, { mini: true })[0]!.k));

export const mixPlace = (a: Place, b: Place, t: number): Place => {
  const m = (x: number, y: number) => x + (y - x) * t;
  return { k: m(a.k, b.k), ox: m(a.ox, b.ox), oy: m(a.oy, b.oy), cx: m(a.cx, b.cx), captionY: m(a.captionY, b.captionY) };
};
