/**
 * The volume lesson's checks (docs/81 §3.2–3.4): cubes stacked on a base plan
 * (`build-cubes`), a cuboid finished on isometric dot paper (`draw-iso`), and
 * a number written about the solid or the tank on the stage — its actions,
 * check, solution, samples and context for the diagnosis. Pure.
 *
 * Samples: `build-cubes` `"h:2,2,2/2,2,2"` (the height of each pile, a row at
 * a time from the front); `draw-iso` `"seg:(3,0)-(3,2);(3,2)-(6,4)"` (lines
 * from dot to dot, `(column, dot in that column)`), or the edges by name,
 * `"edges:up,top-left"`, with one made longer or shorter, `"edges:up,top-left-1"`,
 * and the hidden ones, `"edges:all,hidden"`.
 */
import type { CubeSize, CubesSpec, InputSpec, MisconceptionCode, Task, TaskOf } from '../schema';
import { cellsOf, cuboidOf, dotAt, hiddenEdges, ISO_EDGES, onPaper, sameDot, segKeys, stepKey, unitSteps, visibleEdges, volumeOf, waterDepth, type Cell, type Dot, type IsoEdge } from './cubes';
import { diagnoseVolume, type VolContext, type VolWritten } from './diagnose/volume';
import { answerValues, readWritten } from './forms';
import { cubeItems, isCubesModel, isVolumeTask } from './volume-kind';
import { decimalOf, isAreaUnit, isFracValue, isUnit, LENGTH_UNITS, parseCompound, parseMeasure, type Unit } from './value';
import { parseDecimal } from './decimal';

export { isVolumeTask } from './volume-kind';

export type Seg = readonly [Dot, Dot];

export interface CubeState {
  /** build-cubes: the height of each pile, a row at a time from the front. */
  cheights: number[];
  /** build-cubes: a tap takes a cube away. */
  ctake: boolean;
  /** draw-iso: the child's lines, dot to dot. */
  isegs: Seg[];
  /** draw-iso: the first end of the next line. */
  iend: Dot | null;
}

export type CubeAction =
  /** build-cubes: a cube onto (or off) the pile at column `x`, row `y` from the front (default: as the tray's switch says). */
  | { do: 'cube'; x: number; y: number; by?: 1 | -1 }
  | { do: 'cubemode' }
  /** draw-iso: a dot picked: the first end, then the other. */
  | { do: 'idot'; at: Dot }
  /** draw-iso: a line of the child's taken away (default the last one). */
  | { do: 'iline'; index?: number };

export const CUBE_ACTIONS: ReadonlySet<string> = new Set(['cube', 'cubemode', 'idot', 'iline']);

type Build = TaskOf<'build-cubes'>;
type Draw = TaskOf<'draw-iso'>;

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */

export function cubeInitial(task: Task): CubeState {
  const none: CubeState = { cheights: [], ctake: false, isegs: [], iend: null };
  if (task.kind !== 'build-cubes') return none;
  const [cols, rows] = task.base;
  return { ...none, cheights: Array.from({ length: cols * rows }, (_, i) => Math.min(task.maxHeight, task.start?.[Math.floor(i / cols)]?.[i % cols] ?? 0)) };
}

const onSheet = (task: Draw, [c, r]: Dot): boolean => c >= 0 && c < task.paper[0] && r >= 0 && r < task.paper[1];
const sameSeg = (a: Seg, b: Seg): boolean => (sameDot(a[0], b[0]) && sameDot(a[1], b[1])) || (sameDot(a[0], b[1]) && sameDot(a[1], b[0]));

export function cubeReduce<S extends CubeState>(task: Task, s: S, a: CubeAction): S {
  if (task.kind === 'build-cubes') {
    if (a.do === 'cubemode') return { ...s, ctake: !s.ctake };
    if (a.do !== 'cube') return s;
    const [cols, rows] = task.base;
    if (a.x < 0 || a.x >= cols || a.y < 0 || a.y >= rows) return s;
    const i = a.y * cols + a.x;
    const next = Math.max(0, Math.min(task.maxHeight, s.cheights[i]! + (a.by ?? (s.ctake ? -1 : 1))));
    return next === s.cheights[i] ? s : { ...s, cheights: s.cheights.map((v, k) => (k === i ? next : v)) };
  }
  if (task.kind === 'draw-iso') {
    if (a.do === 'iline') {
      const at = a.index ?? s.isegs.length - 1;
      return at < 0 || at >= s.isegs.length ? s : { ...s, isegs: s.isegs.filter((_, i) => i !== at), iend: null };
    }
    if (a.do !== 'idot' || !onSheet(task, a.at)) return s;
    if (!s.iend) return { ...s, iend: a.at };
    if (sameDot(s.iend, a.at)) return { ...s, iend: null };
    // Not along the dots: the line starts again from here.
    if (!unitSteps(s.iend, a.at)) return { ...s, iend: a.at };
    const seg: Seg = [s.iend, a.at];
    const known = s.isegs.some((x) => sameSeg(x, seg));
    return { ...s, isegs: known ? s.isegs.filter((x) => !sameSeg(x, seg)) : [...s.isegs, seg], iend: null };
  }
  return s;
}

export function cubeClear<S extends CubeState>(task: Task, s: S): S {
  return { ...s, ...cubeInitial(task) };
}

/* ------------------------------------------------------------------ */
/* build-cubes                                                         */
/* ------------------------------------------------------------------ */

/** The cubes of a set of piles. */
export function pileCells(task: Build, heights: readonly number[]): Cell[] {
  const cols = task.base[0];
  return heights.flatMap((h, i) => Array.from({ length: h }, (_, z): Cell => [i % cols, Math.floor(i / cols), z]));
}

const sorted = (s: readonly number[]) => [...s].sort((a, b) => a - b).join(',');

export function builtRight(task: Build, heights: readonly number[]): boolean {
  const cells = pileCells(task, heights);
  const t = task.target;
  const box = cuboidOf(cells);
  if (cells.length === 0) return false;
  if (t.count !== undefined && cells.length !== t.count) return false;
  if ((t.cuboid || t.size) && !box) return false;
  if (t.size && sorted(box!) !== sorted(t.size)) return false;
  return t.height === undefined || Math.max(...heights) === t.height;
}

/** Piles that meet the target (`null`: it cannot be built on this plan). */
export function buildSolution(task: Build): number[] | null {
  const [cols, rows] = task.base;
  for (let h = 1; h <= task.maxHeight; h++)
    for (let b = 1; b <= rows; b++)
      for (let l = cols; l >= 1; l--) {
        const piles = Array.from({ length: cols * rows }, (_, i) => (i % cols < l && Math.floor(i / cols) < b ? h : 0));
        if (builtRight(task, piles)) return piles;
      }
  // Not a cuboid: a pile as high as asked, the rest one cube at a time.
  const n = task.target.count;
  if (n === undefined || task.target.cuboid || task.target.size) return null;
  const piles = Array.from({ length: cols * rows }, () => 0);
  const top = task.target.height ?? task.maxHeight;
  let left = n;
  for (let i = 0; i < piles.length && left > 0; i++) {
    piles[i] = Math.min(top, left);
    left -= piles[i]!;
  }
  return builtRight(task, piles) ? piles : null;
}

/* ------------------------------------------------------------------ */
/* draw-iso                                                            */
/* ------------------------------------------------------------------ */

export const edgeSegs = (task: Draw, names: readonly IsoEdge[]): Seg[] => {
  const all = visibleEdges(task.solid);
  return onPaper(names.map((n) => all[n]), task.solid, task.at);
};
export const givenSegs = (task: Draw): Seg[] => edgeSegs(task, task.given);
/** The edges the child is to draw. */
export const missingEdges = (task: Draw): IsoEdge[] => ISO_EDGES.filter((n) => !task.given.includes(n));
export const hiddenSegs = (task: Draw): Seg[] => onPaper(hiddenEdges(task.solid), task.solid, task.at);

/** The unit steps drawn beyond what can be seen, and those still missing. */
function drawnDiff(task: Draw, segs: readonly Seg[]): { extra: string[]; missing: string[]; mine: Set<string> } {
  const want = segKeys(edgeSegs(task, ISO_EDGES));
  const mine = segKeys(segs);
  const have = new Set([...mine, ...segKeys(givenSegs(task))]);
  return { extra: [...have].filter((k) => !want.has(k)), missing: [...want].filter((k) => !have.has(k)), mine };
}

/** How many of the child's unit steps run on from `a` towards `b` (past it too). */
function runFrom(mine: ReadonlySet<string>, a: Dot, b: Dot): number {
  const steps = unitSteps(a, b)!;
  const [p, q] = steps[0]!;
  const dc = q[0] - p[0];
  const height = (d: Dot) => d[1] + (Math.abs(d[0]) % 2 ? 0.5 : 0);
  const dh = height(q) - height(p);
  const at = (k: number): Dot => {
    const c = a[0] + dc * k;
    return [c, height(a) + dh * k - (Math.abs(c) % 2 ? 0.5 : 0)];
  };
  let n = 0;
  while (n < 20 && mine.has(stepKey(at(n), at(n + 1)))) n++;
  return n;
}

function drawShows(code: MisconceptionCode, task: Draw, segs: readonly Seg[]): boolean {
  const { extra, mine } = drawnDiff(task, segs);
  if (code === 'hidden-edge-drawn') {
    const hidden = segKeys(hiddenSegs(task));
    return extra.length > 0 && extra.every((k) => hidden.has(k));
  }
  if (code !== 'edge-length-wrong') return false;
  return edgeSegs(task, missingEdges(task)).some(([a, b]) => {
    const len = unitSteps(a, b)!.length;
    return [runFrom(mine, a, b), runFrom(mine, b, a)].some((n) => n > 0 && Math.abs(n - len) === 1);
  });
}

/* ------------------------------------------------------------------ */
/* A number written about a solid or a tank                            */
/* ------------------------------------------------------------------ */

/** An amount as the lesson writes it, in cm³ (or m³): `"3 l"`, `"2750 cm3"`, `"4 l 200 ml"`. */
export function amountOf(text: string): number | null {
  const m = parseMeasure(text);
  if (m) return perUnit(m.unit) === null ? null : (m.value.units / 1e6) * perUnit(m.unit)!;
  const c = parseCompound(text);
  return c && c.big === 'l' ? c.total : null;
}

/** How many cm³ (m³ of a drawing in metres) one unit is. */
const perUnit = (u: Unit | 'dollar' | undefined): number | null => (u === 'l' ? 1000 : u === 'ml' || u === 'cm3' || u === 'm3' ? 1 : null);

/** The drawing a written check is about: its model's (the first of several). */
export const taskCubes = (task: Task): CubesSpec | null => (isCubesModel(task.model) ? (cubeItems(task.model)[0] ?? null) : null);

/** What the number asked is worked out from (`null`: not said). */
export function volContextOf(task: Task, spec: InputSpec): VolContext | null {
  const v = spec.vol;
  if (!v) return null;
  const s = taskCubes(task);
  const size: CubeSize | null = v.size ?? s?.tank?.size ?? s?.size ?? null;
  const cells = !v.size && s && !s.tank ? cellsOf(s) : null;
  const water = v.water ?? (s ? waterDepth(s) : null);
  const base = { ask: v.ask, size, cells: cells && cells.length <= 60 && s?.seams !== false ? cells : null, water };
  const want = ((): number | null => {
    if (v.ask === 'convert') return v.from ? amountOf(v.from) : null;
    if (v.ask === 'count') return cells?.length ?? (size ? volumeOf(size) : null);
    if (v.ask === 'volume') return v.size || !cells ? (size ? volumeOf(size) : null) : cells.length;
    if (!size || water === null) return null;
    return size[0] * size[1] * (v.ask === 'water' ? water : size[2] - water);
  })();
  return want === null ? null : { ...base, want };
}

/** The answer of the task in cubes, cm³ or m³. */
export function answerAmount(spec: InputSpec): number | null {
  const a = answerValues(spec)[0];
  if (!a) return null;
  if (!isFracValue(a) && a.kind === 'cmp') return a.total;
  const d = decimalOf(a);
  return d ? (d.units / 1e6) * (perUnit(spec.unit) ?? 1) : null;
}

/** What the child wrote (`null` while a box or the unit is empty). */
export function readVolume(spec: InputSpec, input: Readonly<Record<string, string>>): VolWritten | null {
  if (spec.form === 'decimal') {
    const d = parseDecimal(input.x ?? '');
    return d ? { raw: d.units / 1e6, value: (d.units / 1e6) * (perUnit(spec.unit) ?? 1), notCubic: false } : null;
  }
  const w = readWritten(spec, input)?.[0];
  if (!w) return null;
  if (w.kind === 'cmp') return { raw: w.big * 1000 + w.small, value: w.big * 1000 + w.small, notCubic: false, parts: { big: w.big, small: w.small } };
  if (w.kind !== 'whole') return null;
  if (spec.form === 'measure') {
    const u = input.u;
    if (!isUnit(u)) return null;
    return { raw: w.n, value: w.n * (perUnit(u) ?? 1), notCubic: isAreaUnit(u) || (LENGTH_UNITS as readonly string[]).includes(u) };
  }
  return { raw: w.n, value: w.n * (perUnit(spec.unit) ?? 1), notCubic: false };
}

export interface VolumeCheck {
  ok: boolean;
  code: MisconceptionCode | null;
}
const OK: VolumeCheck = { ok: true, code: null };
const NOT_YET: VolumeCheck = { ok: false, code: null };

export function checkVolumeInput(task: Task, spec: InputSpec, input: Readonly<Record<string, string>>, codes: readonly MisconceptionCode[]): VolumeCheck {
  const got = readVolume(spec, input);
  const want = answerAmount(spec);
  if (!got || want === null) return NOT_YET;
  const unitRight = spec.form !== 'measure' || input.u === spec.unit;
  if (unitRight && Math.abs(got.value - want) < 1e-6 && (!got.parts || got.parts.small < 1000)) return OK;
  const ctx = volContextOf(task, spec);
  return { ok: false, code: ctx ? diagnoseVolume(codes, ctx, got) : null };
}

/** The model phase of a cube task (`null`: not one: the generic check, a choice). */
export function checkCubeModel(task: Task, s: CubeState, codes: readonly MisconceptionCode[]): VolumeCheck | null {
  if (task.kind === 'build-cubes') return builtRight(task, s.cheights) ? OK : NOT_YET;
  if (task.kind !== 'draw-iso') return null;
  const { extra, missing } = drawnDiff(task, s.isegs);
  if (extra.length === 0 && missing.length === 0) return OK;
  return { ok: false, code: codes.find((c) => drawShows(c, task, s.isegs)) ?? null };
}

/** Is there enough to check (`null`: not a volume task's own part)? */
export function cubeAnswered(task: Task, s: CubeState & { input: Record<string, string> }, spec: InputSpec | null): boolean | null {
  if (task.kind === 'build-cubes') return s.cheights.some((h) => h > 0);
  if (task.kind === 'draw-iso') return s.isegs.length > 0;
  return spec && isVolumeTask(task) ? readVolume(spec, s.input) !== null : null;
}

/* ------------------------------------------------------------------ */
/* Solving and samples                                                 */
/* ------------------------------------------------------------------ */

const drawMoves = (segs: readonly Seg[]): CubeAction[] => segs.flatMap(([a, b]): CubeAction[] => [{ do: 'idot', at: a }, { do: 'idot', at: b }]);

function pileMoves(task: Build, from: readonly number[], to: readonly number[]): CubeAction[] {
  const cols = task.base[0];
  return to.flatMap((h, i) => Array.from({ length: Math.abs(h - from[i]!) }, (): CubeAction => ({ do: 'cube', x: i % cols, y: Math.floor(i / cols), by: h > from[i]! ? 1 : -1 })));
}

export function cubeSolveModel(task: Task): CubeAction[] {
  if (task.kind === 'build-cubes') return pileMoves(task, cubeInitial(task).cheights, buildSolution(task) ?? []);
  return task.kind === 'draw-iso' ? drawMoves(edgeSegs(task, missingEdges(task))) : [];
}

const SEG = /^\((\d+),(\d+)\)-\((\d+),(\d+)\)$/;

/** The lines of a `draw-iso` sample. */
function sampleSegs(task: Draw, sample: string): Seg[] | null {
  if (sample.startsWith('seg:')) {
    const segs = sample.slice(4).split(';').map((x) => SEG.exec(x.trim()));
    return segs.every((m) => m) ? segs.map((m): Seg => [[Number(m![1]), Number(m![2])], [Number(m![3]), Number(m![4])]]) : null;
  }
  if (!sample.startsWith('edges:')) return null;
  const out: Seg[] = [];
  for (const raw of sample.slice(6).split(',').map((x) => x.trim())) {
    if (raw === 'hidden') {
      out.push(...hiddenSegs(task));
      continue;
    }
    const m = /^([a-z-]+?)([+-]1)?$/.exec(raw);
    const names = m?.[1] === 'all' ? missingEdges(task) : ISO_EDGES.filter((n) => n === m?.[1]);
    if (!m || names.length === 0) return null;
    for (const [a, b] of edgeSegs(task, names)) {
      if (!m[2]) out.push([a, b]);
      else {
        // One step short of the far end, or one past it.
        const steps = unitSteps(a, b)!;
        const last = steps.at(-1)!;
        if (m[2] === '-1') {
          if (steps.length < 2) return null;
          out.push([a, last[0]]);
        } else {
          const e = visibleEdges(task.solid)[names[0]!];
          const far = e[1].map((v, i) => v + Math.sign(v - e[0][i]!)) as [number, number, number];
          out.push([a, dotAt(far, task.solid, task.at)]);
        }
      }
    }
  }
  return out;
}

/** The state of a wrong answer on a cube task (`undefined`: not one; `null`: the sample does not parse). */
export function cubeSample<S extends CubeState>(task: Task, start: S, sample: string, apply: (from: S, moves: CubeAction[]) => S): S | null | undefined {
  if (task.kind === 'build-cubes') {
    if (!/^h:\d(,\d)*(\/\d(,\d)*)*$/.test(sample)) return null;
    const rows = sample.slice(2).split('/').map((r) => r.split(',').map(Number));
    if (rows.length !== task.base[1] || rows.some((r) => r.length !== task.base[0] || r.some((h) => h > task.maxHeight))) return null;
    return apply(start, pileMoves(task, start.cheights, rows.flat()));
  }
  if (task.kind !== 'draw-iso') return undefined;
  const segs = sampleSegs(task, sample);
  if (!segs || segs.some((s) => !onSheet(task, s[0]) || !onSheet(task, s[1]) || !unitSteps(s[0], s[1]))) return null;
  return apply(start, drawMoves(segs));
}

