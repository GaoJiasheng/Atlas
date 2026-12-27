/**
 * What a wrong number about a volume shows (docs/81 §3.4): each code's rule,
 * worked out from the solid or the tank itself. The first of the task's
 * declared codes that fits is the one said (validate and check-pool see to it
 * that the planned wrong answers differ). Pure.
 */
import type { CubeSize, MisconceptionCode } from '../../schema';
import { seen, volumeOf, type Cell } from '../cubes';

export interface VolContext {
  ask: 'count' | 'volume' | 'water' | 'fill' | 'convert';
  /** Length × breadth × height: the cuboid's, or the tank's. */
  size: CubeSize | null;
  /** The unit cubes drawn, when they can be counted. */
  cells: readonly Cell[] | null;
  /** How deep the water is. */
  water: number | null;
  /** The right amount, in cubes, cm³ or m³. */
  want: number;
}

export interface VolWritten {
  /** The number in the box as it stands. */
  raw: number;
  /** The amount it says, in cubes, cm³ or m³ (litres made into cm³). */
  value: number;
  /** `measure`: a square or a length unit was chosen. */
  notCubic: boolean;
  /** `ℓ + ml`: the two boxes. */
  parts?: { big: number; small: number };
}

const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));

/** 1 ℓ taken as 1, 10 or 100 cm³ (or ℓ and ml split at the wrong digit): the right amount ten, a hundred or a thousand times out. */
function factorWrong(ctx: VolContext, w: VolWritten): boolean {
  if (w.parts && [10, 100].some((f) => near(w.parts!.big * f + w.parts!.small, ctx.want))) return true;
  return w.value > 0 && [10, 100, 1000].some((f) => near(w.value * f, ctx.want) || near(w.value, ctx.want * f));
}

/** The three lengths multiplied: the cuboid's, or the water's (the empty part's) own. */
export function lengthsOf(ctx: VolContext): CubeSize | [number, number, number] | null {
  if (!ctx.size) return null;
  const [l, b, h] = ctx.size;
  if (ctx.ask === 'water') return ctx.water === null ? null : [l, b, ctx.water];
  if (ctx.ask === 'fill') return ctx.water === null ? null : [l, b, h - ctx.water];
  return ctx.size;
}

export function volumeShows(code: MisconceptionCode, ctx: VolContext, w: VolWritten): boolean {
  if (code === 'square-units') return w.notCubic && near(w.raw, ctx.want);
  if (w.notCubic) return false;
  const size = lengthsOf(ctx);
  const cube = !!size && size[0] === size[1] && size[1] === size[2];
  switch (code) {
    case 'visible-only':
      return !!ctx.cells && near(w.raw, seen(ctx.cells).cubes.length);
    case 'faces-counted':
      return !!ctx.cells && near(w.raw, seen(ctx.cells).faces);
    case 'dimensions-added':
      return !!size && !cube && near(w.raw, size[0] + size[1] + size[2]);
    case 'edge-times-three':
      return cube && near(w.raw, 3 * size![0]);
    case 'one-layer-only':
      return !!size && [size[0] * size[1], size[0] * size[2], size[1] * size[2]].some((x) => near(w.raw, x));
    case 'tank-height-used':
      return ctx.ask === 'water' && !!ctx.size && near(w.value, volumeOf(ctx.size));
    case 'filled-not-empty':
      return ctx.ask === 'fill' && !!ctx.size && ctx.water !== null && near(w.value, ctx.size[0] * ctx.size[1] * ctx.water);
    case 'unit-factor-wrong':
      return factorWrong(ctx, w);
    default:
      return false;
  }
}

export const diagnoseVolume = (codes: readonly MisconceptionCode[], ctx: VolContext, w: VolWritten): MisconceptionCode | null => codes.find((c) => volumeShows(c, ctx, w)) ?? null;
