/**
 * Original parametric teeth (millimetres): every milk tooth, the wisdom teeth and the enlarged specimens.
 * Local frame: +x distal, +y towards the crown, +z outwards (lip or cheek); y = 0 is the neck line.
 * Crown sizes come from docs/99 table C (milk) and S19 (wisdom); shapes are drawn, not scanned.
 */
import { branch, clamp, curveBranch, mix, smax, smin, smooth, type Field, type V3 } from './solid';

export interface Root { path: V3[]; radii: number[]; flat?: number }
export interface Cusp { at: [number, number]; h: number; r: number }
export interface Form {
  kind: 'incisor' | 'canine' | 'molar';
  /** Mesiodistal width, buccolingual depth, crown height. */
  size: V3;
  /** Neck width and depth as shares of the crown's. */
  neck: [number, number];
  root: number;
  roots?: Root[];
  cusps?: Cusp[];
  /** Height of the neck line's rise between the teeth. */
  rise?: number;
}

/** The back of a front tooth: a nearly straight slope, slightly hollow. */
const wedge = (u: number) => 0.7 * u + 0.3 * smooth(0, 1, u);

/** Crown alone: negative inside; it runs a little below the neck so that it can blend into the root. */
export function crown(f: Form): Field {
  const [W, B, H] = f.size, [nw, nb] = f.neck;
  if (f.kind === 'molar') {
    const cusps = f.cusps!, table = H - Math.max(...cusps.map((c) => c.h)) * 0.98;
    return (x, y, z) => {
      const t = clamp(y / H), bulge = smooth(-0.05, 0.42, t) * (1 - 0.13 * smooth(0.5, 1.05, t));
      const pinch = Math.max(0.5, 1 + 0.2 * Math.min(0, y));
      const a = (W / 2) * mix(nw, 1, bulge) * pinch, b = (B / 2) * mix(nb, 1, bulge) * pinch;
      const side = (((Math.abs(x) / a) ** 3.4 + (Math.abs(z) / b) ** 3.4) ** (1 / 3.4) - 1) * Math.min(a, b);
      let top = table;
      let peak = 0;
      for (const c of cusps) peak = -smin(-peak, -c.h * Math.exp(-(((x - c.at[0]) ** 2 + (z - c.at[1]) ** 2) / c.r ** 2)), 0.25);
      top += peak;
      return Math.max(-1.6 - y, smax(side, (y - top) * 0.72, 1.5));
    };
  }
  const tip = f.kind === 'canine';
  return (x, y, z) => {
    const t = clamp(y / H), wide = tip ? smooth(-0.1, 0.5, t) * (1 - 0.1 * smooth(0.6, 1, t)) : smooth(-0.1, 0.72, t);
    const pinch = Math.max(0.5, 1 + 0.2 * Math.min(0, y));
    const a = (W / 2) * mix(nw, 1, wide) * pinch;
    const out = (B / 2) * (mix(nb, 1, smooth(-0.1, 0.2, t)) * pinch - (tip ? 0.52 : 0.5) * t * t);
    const edge = (B / 2) * (tip ? 0.48 : 0.5) - (tip ? 1.5 : 1.0);
    const inn = mix((-B / 2) * mix(nb, 1, smooth(-0.1, 0.18, t)) * pinch, edge, wedge(clamp((t - 0.1) / (tip ? 0.95 : 0.88))));
    const b = Math.max(0.35, (out - inn) / 2), cz = (out + inn) / 2, e = tip ? 2.2 : mix(2.2, 3.2, t);
    const side = ((Math.abs(x) / a) ** e + (Math.abs(z - cz) / b) ** e) ** (1 / e) - 1;
    const u = x / (W / 2);
    const top = tip ? H - 0.34 * H * Math.abs(u) ** 1.25 : H - 0.05 * H * u * u - (u > 0 ? 0.07 * H * u ** 4 : 0.02 * H * u ** 4);
    return Math.max(-1.6 - y, smax(side * Math.min(a, b), (y - top) * 0.8, tip ? 0.9 : 0.7));
  };
}
export function roots(f: Form): Field {
  if (f.roots) {
    const all = f.roots.map((r) => curveBranch(r.path, r.radii, r.flat ?? 1));
    return (x, y, z) => all.reduce((d, g) => smin(d, g(x, y, z), 0.8), Infinity);
  }
  const [W, B] = f.size, a = (W / 2) * f.neck[0], flat = (B * f.neck[1]) / (W * f.neck[0]), L = f.root;
  return branch([[0, 1.2, 0], [0, -0.35 * L, 0], [0.02 * L, -0.75 * L, -0.02 * L], [0.05 * L, -L + a * 0.24, -0.03 * L]], [a * 1.0, a * 0.86, a * 0.56, a * 0.24], flat);
}
export function whole(f: Form): Field {
  const c = crown(f), r = roots(f);
  return (x, y, z) => smin(c(x, y, z), r(x, y, z), 0.9);
}
/** Positive on the crown side of the neck line, which rises towards the crown between the teeth. */
export function neckLine(f: Form): Field {
  const A = f.rise ?? (f.kind === 'molar' ? 0.35 : 1.0), a = (f.size[0] / 2) * f.neck[0];
  return (x, y) => y - A * (Math.min(1.4, (x / a) ** 2) - 0.45);
}

const molarRoots = (W: number, B: number, L: number, flare: number, r: number): Root[] => [-1, 1].map((s) => ({
  path: [[s * W * 0.2, 1.5, 0], [s * W * 0.27, -1.6, 0], [s * (W * 0.27 + flare * 0.75), -L * 0.55, 0], [s * (W * 0.24 + flare * 0.62), -L + r * 0.3, 0]] as V3[],
  radii: [r * 1.25, r, r * 0.72, r * 0.3], flat: (B * 0.36) / r,
}));
const threeRoots = (W: number, B: number, L: number, flare: number, r: number): Root[] => [
  ...[-1, 1].map((s) => ({ path: [[s * W * 0.18, 1.2, B * 0.18], [s * W * 0.24, -1.6, B * 0.24], [s * (W * 0.22 + flare * 0.5), -L * 0.55, B * 0.26 + flare * 0.35], [s * (W * 0.2 + flare * 0.42), -L * 0.93 + r * 0.3, B * 0.22 + flare * 0.3]] as V3[], radii: [r * 1.2, r, r * 0.7, r * 0.3], flat: 1.25 })),
  { path: [[0, 1.2, -B * 0.16], [0, -1.6, -B * 0.25], [0, -L * 0.55, -B * 0.28 - flare * 0.7], [0, -L + r * 0.3, -B * 0.24 - flare * 0.6]], radii: [r * 1.4, r * 1.15, r * 0.8, r * 0.32] },
];
const four = (W: number, B: number, h: number, r: number): Cusp[] => [[-0.235, 0.235], [0.225, 0.23], [-0.235, -0.24], [0.225, -0.24]].map(([a, b], i) => ({ at: [a! * W, b! * B], h: h * [1, 0.93, 0.96, 0.8][i]!, r }));
/** Root length as in the one measured milk tooth: 15.76 mm in all with a 6.37 mm crown (S20, S21). */
const MILK_ROOT = (15.76 - 6.37) / 6.37;
const m = (W: number, B: number, H: number): V3 => [W, B, H];

export const MILK: Record<string, Form> = {
  'upper-central': { kind: 'incisor', size: m(6.81, 4.99, 6.37), neck: [0.7, 0.76], root: 6.37 * MILK_ROOT },
  'upper-lateral': { kind: 'incisor', size: m(5.61, 5.23, 6.29), neck: [0.68, 0.74], root: 6.29 * MILK_ROOT },
  'upper-canine': { kind: 'canine', size: m(7.13, 6.03, 6.8), neck: [0.68, 0.76], root: 6.8 * MILK_ROOT },
  'upper-molar-1': { kind: 'molar', size: m(7.31, 9.03, 6.22), neck: [0.74, 0.8], root: 6.22 * MILK_ROOT, cusps: [{ at: [-0.9, 2.3], h: 1.7, r: 2.3 }, { at: [1.5, 2.2], h: 1.3, r: 1.9 }, { at: [-0.3, -2.4], h: 1.55, r: 2.3 }], roots: threeRoots(7.31, 9.03, 6.22 * MILK_ROOT, 1.7, 1.35) },
  'upper-molar-2': { kind: 'molar', size: m(9.27, 9.95, 6.71), neck: [0.74, 0.8], root: 6.71 * MILK_ROOT, cusps: four(9.27, 9.95, 1.8, 2.35), roots: threeRoots(9.27, 9.95, 6.71 * MILK_ROOT, 2.1, 1.55) },
  'lower-central': { kind: 'incisor', size: m(4.22, 3.79, 5.6), neck: [0.72, 0.8], root: 5.6 * MILK_ROOT },
  'lower-lateral': { kind: 'incisor', size: m(5.01, 4.51, 6.31), neck: [0.7, 0.78], root: 6.31 * MILK_ROOT },
  'lower-canine': { kind: 'canine', size: m(5.98, 5.63, 7.27), neck: [0.7, 0.78], root: 7.27 * MILK_ROOT },
  'lower-molar-1': { kind: 'molar', size: m(8.28, 7.41, 6.96), neck: [0.76, 0.78], root: 6.96 * MILK_ROOT, cusps: four(8.28, 7.41, 1.7, 1.95), roots: molarRoots(8.28, 7.41, 6.96 * MILK_ROOT, 1.7, 1.2) },
  'lower-molar-2': { kind: 'molar', size: m(10.42, 9.21, 6.76), neck: [0.76, 0.8], root: 6.76 * MILK_ROOT, cusps: [{ at: [-3.0, 2.1], h: 1.7, r: 2.0 }, { at: [0.3, 2.3], h: 1.65, r: 1.9 }, { at: [3.2, 1.4], h: 1.35, r: 1.7 }, { at: [-2.4, -2.2], h: 1.8, r: 2.2 }, { at: [2.0, -2.2], h: 1.65, r: 2.1 }], roots: molarRoots(10.42, 9.21, 6.76 * MILK_ROOT, 2.3, 1.4) },
};
/** Wisdom teeth, mean sizes from S19; short roots held close together. */
export const WISDOM: Record<string, Form> = {
  'upper-molar-3': { kind: 'molar', size: m(9.53, 8.61, 7.23), neck: [0.8, 0.82], root: 10.76, cusps: [{ at: [-1.9, 2.2], h: 1.7, r: 2.3 }, { at: [1.8, 2.0], h: 1.4, r: 2.0 }, { at: [-0.4, -2.3], h: 1.75, r: 2.6 }], roots: threeRoots(9.53, 8.61, 10.76, -0.2, 1.75) },
  'lower-molar-3': { kind: 'molar', size: m(9.7, 8.63, 7.65), neck: [0.82, 0.84], root: 10.71, cusps: four(9.7, 8.63, 1.6, 2.2), roots: molarRoots(9.7, 8.63, 10.71, -0.5, 1.75) },
};
