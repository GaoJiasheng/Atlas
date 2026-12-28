/**
 * Small solid-modelling kit for the teeth model: signed fields (millimetres), naive surface nets,
 * exact polygon clipping and flat section caps whose neighbours share the same cut edges.
 */
import { Color } from 'three';
import { MeshoptSimplifier } from 'meshoptimizer';

export type V3 = [number, number, number];
export type Field = (x: number, y: number, z: number) => number;
/** Triangle soup: positions, normals and linear vertex colours, three numbers each. */
export interface Soup { p: number[]; n: number[]; c: number[] }
export type Paint = V3 | ((p: V3, n: V3) => V3);

export const soup = (): Soup => ({ p: [], n: [], c: [] });
export const hex = (h: string): V3 => new Color(h).toArray() as V3;
export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixC = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
/** Repeatable pseudo-random number in 0..1. */
export const rnd = (n: number) => { const q = Math.sin(n * 127.1 + 73.7) * 43758.5453; return q - Math.floor(q); };

export const ellipsoid = (c: V3, r: V3): Field => (x, y, z) => (Math.hypot((x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]) - 1) * Math.min(...r);

/** Tapered tube along a polyline; `flat` widens it along z. */
export function branch(path: V3[], radii: number[], flat = 1): Field {
  return (x, y, z) => {
    let d = Infinity;
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i]!, b = path[i + 1]!;
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = (b[2] - a[2]) / flat;
      const px = x - a[0], py = y - a[1], pz = (z - a[2]) / flat;
      const t = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz));
      d = Math.min(d, Math.hypot(px - t * dx, py - t * dy, pz - t * dz) - mix(radii[i]!, radii[i + 1]!, t));
    }
    return d;
  };
}
/** The same through a smooth curve. */
export function curveBranch(path: V3[], radii: number[], flat = 1, steps = 6): Field {
  const pts: V3[] = [], rs: number[] = [];
  for (let i = 0; i < path.length - 1; i++) for (let s = 0; s < steps; s++) {
    const q = [path[Math.max(0, i - 1)]!, path[i]!, path[i + 1]!, path[Math.min(path.length - 1, i + 2)]!], t = s / steps;
    pts.push([0, 1, 2].map((k) => 0.5 * (2 * q[1]![k]! + (q[2]![k]! - q[0]![k]!) * t + (2 * q[0]![k]! - 5 * q[1]![k]! + 4 * q[2]![k]! - q[3]![k]!) * t * t + (3 * q[1]![k]! - q[0]![k]! - 3 * q[2]![k]! + q[3]![k]!) * t ** 3)) as V3);
    rs.push(mix(radii[i]!, radii[i + 1]!, t));
  }
  pts.push(path.at(-1)!); rs.push(radii.at(-1)!);
  return branch(pts, rs, flat);
}

export function gradient(f: Field, p: V3, e = 0.02): V3 {
  const g: V3 = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)];
  const l = Math.hypot(...g) || 1;
  return [g[0] / l, g[1] / l, g[2] / l];
}

const push = (s: Soup, p: V3, n: V3, c: V3) => { s.p.push(...p); s.n.push(...n); s.c.push(...c); };

/** Naive surface nets of field < 0 in the box, vertices pulled on to the surface, normals from the field. */
export function surface(f: Field, lo: V3, hi: V3, step: number, paint: Paint): Soup {
  const n = [0, 1, 2].map((k) => Math.ceil((hi[k]! - lo[k]!) / step) + 1);
  const [nx, ny, nz] = n as V3;
  const v = new Float32Array(nx * ny * nz);
  const id = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[id(i, j, k)] = f(lo[0] + i * step, lo[1] + j * step, lo[2] + k * step);
  const cell = new Int32Array(nx * ny * nz).fill(-1), pts: V3[] = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let sx = 0, sy = 0, sz = 0, m = 0;
    const at = (a: number, b: number, c: number) => v[id(i + a, j + b, k + c)]!;
    const edge = (a: V3, b: V3) => {
      const fa = at(...a), fb = at(...b);
      if (fa < 0 === fb < 0) return;
      const t = fa / (fa - fb);
      sx += mix(a[0], b[0], t); sy += mix(a[1], b[1], t); sz += mix(a[2], b[2], t); m++;
    };
    for (const a of [0, 1]) for (const b of [0, 1]) { edge([0, a, b], [1, a, b]); edge([a, 0, b], [a, 1, b]); edge([a, b, 0], [a, b, 1]); }
    if (!m) continue;
    const p: V3 = [lo[0] + (i + sx / m) * step, lo[1] + (j + sy / m) * step, lo[2] + (k + sz / m) * step];
    for (let it = 0; it < 2; it++) {
      const e = step * 0.25, d = f(...p);
      const g: V3 = [(f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2])) / (2 * e), (f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2])) / (2 * e), (f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)) / (2 * e)];
      const l2 = Math.max(g[0] ** 2 + g[1] ** 2 + g[2] ** 2, 0.05), move = clamp(d / l2, -step * 0.5, step * 0.5);
      for (const q of [0, 1, 2] as const) p[q] -= g[q] * move;
    }
    cell[id(i, j, k)] = pts.length;
    pts.push(p);
  }
  const out = soup(), normals = pts.map((p) => gradient(f, p, step * 0.3));
  const colour = pts.map((p, i) => (typeof paint === 'function' ? paint(p, normals[i]!) : paint));
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    for (const t of flip ? [[a, c, b], [a, d, c]] : [[a, b, c], [a, c, d]]) for (const q of t) push(out, pts[q!]!, normals[q!]!, colour[q!]!);
  };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = v[id(i, j, k)]! < 0;
    if (a !== v[id(i + 1, j, k)]! < 0) quad(cell[id(i, j - 1, k - 1)]!, cell[id(i, j, k - 1)]!, cell[id(i, j, k)]!, cell[id(i, j - 1, k)]!, !a);
    if (a !== v[id(i, j + 1, k)]! < 0) quad(cell[id(i - 1, j, k - 1)]!, cell[id(i - 1, j, k)]!, cell[id(i, j, k)]!, cell[id(i, j, k - 1)]!, !a);
    if (a !== v[id(i, j, k + 1)]! < 0) quad(cell[id(i - 1, j - 1, k)]!, cell[id(i, j - 1, k)]!, cell[id(i, j, k)]!, cell[id(i - 1, j, k)]!, !a);
  }
  return out;
}

type Vert = { p: V3; n: V3; c: V3 };
const between = (a: Vert, b: Vert, t: number): Vert => {
  const n: V3 = [mix(a.n[0], b.n[0], t), mix(a.n[1], b.n[1], t), mix(a.n[2], b.n[2], t)], l = Math.hypot(...n) || 1;
  return { p: [mix(a.p[0], b.p[0], t), mix(a.p[1], b.p[1], t), mix(a.p[2], b.p[2], t)], n: [n[0] / l, n[1] / l, n[2] / l], c: mixC(a.c, b.c, t) };
};
/** The part of a polygon where f <= 0 (or >= 0), cut at the exact crossing on each edge. */
function clipPoly(poly: Vert[], f: Field, inside: boolean): Vert[] {
  const out: Vert[] = [];
  const val = poly.map((v) => f(...v.p) * (inside ? 1 : -1));
  poly.forEach((a, i) => {
    const j = (i + 1) % poly.length, b = poly[j]!, fa = val[i]!, fb = val[j]!;
    if (fa <= 0) out.push(a);
    if (fa <= 0 !== fb <= 0) {
      let lo = 0, hi = 1;
      for (let k = 0; k < 18; k++) { const t = (lo + hi) / 2, m = between(a, b, t).p; if (f(...m) * (inside ? 1 : -1) <= 0 === fa <= 0) lo = t; else hi = t; }
      out.push(between(a, b, (lo + hi) / 2));
    }
  });
  return out;
}
const write = (s: Soup, poly: Vert[], paint?: V3) => {
  for (let i = 1; i < poly.length - 1; i++) {
    const t = [poly[0]!, poly[i]!, poly[i + 1]!], [a, b, c] = t.map((v) => v.p) as [V3, V3, V3];
    const u = [0, 1, 2].map((k) => b[k]! - a[k]!), w = [0, 1, 2].map((k) => c[k]! - a[k]!);
    if (Math.hypot(u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!, u[0]! * w[1]! - u[1]! * w[0]!) < 1e-7) continue;
    for (const v of t) push(s, v.p, v.n, paint ?? v.c);
  }
};
const polys = (s: Soup): Vert[][] => Array.from({ length: s.p.length / 9 }, (_, t) => [0, 1, 2].map((k) => {
  const i = t * 9 + k * 3;
  return { p: s.p.slice(i, i + 3) as V3, n: s.n.slice(i, i + 3) as V3, c: s.c.slice(i, i + 3) as V3 };
}));
/** Keep the part of a mesh where f <= 0. */
export function keep(s: Soup, f: Field): Soup { const out = soup(); for (const p of polys(s)) write(out, clipPoly(p, f, true)); return out; }
/** Two flat colours on one mesh with an exact line between them (crown and root). */
export function split(s: Soup, f: Field, inside: V3, outside: V3): Soup {
  const out = soup();
  for (const p of polys(s)) { write(out, clipPoly(p, f, true), inside); write(out, clipPoly(p, f, false), outside); }
  return out;
}

export interface Region { inside: Field[]; outside?: Field[]; paint: V3 }
/**
 * The flat cut face at z = `z`, facing +z (or −z): each region is the set where every `inside` field is
 * negative and every `outside` field positive. All regions are cut from the same grid, so shared borders meet.
 */
export function cap(regions: Region[], lo: [number, number], hi: [number, number], step: number, z = 0, back = false): Soup[] {
  const out = regions.map(() => soup()), n: V3 = [0, 0, back ? -1 : 1];
  const nx = Math.ceil((hi[0] - lo[0]) / step), ny = Math.ceil((hi[1] - lo[1]) / step);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const at = (a: number, b: number): Vert => ({ p: [lo[0] + (i + a) * step, lo[1] + (j + b) * step, z], n, c: [1, 1, 1] });
    for (const tri of [[at(0, 0), at(1, 0), at(1, 1)], [at(0, 0), at(1, 1), at(0, 1)]]) {
      const base = back ? [...tri].reverse() : tri;
      regions.forEach((r, k) => {
        let poly = base;
        for (const f of r.inside) { if (poly.length < 3) return; poly = clipPoly(poly, f, true); }
        for (const f of r.outside ?? []) { if (poly.length < 3) return; poly = clipPoly(poly, f, false); }
        if (poly.length >= 3) write(out[k]!, poly, r.paint);
      });
    }
  }
  return out;
}

export function join(...list: Soup[]): Soup { const out = soup(); for (const s of list) for (const k of ['p', 'n', 'c'] as const) for (const v of s[k]) out[k].push(v); return out; }
/** Move every point (and turn its normal by the same linear part). */
export function map(s: Soup, point: (p: V3) => V3, normal: (n: V3) => V3 = (n) => n, flip = false): Soup {
  const out = soup();
  for (let i = 0; i < s.p.length; i += 9) for (const k of flip ? [0, 2, 1] : [0, 1, 2]) {
    const j = i + k * 3, n = normal(s.n.slice(j, j + 3) as V3), l = Math.hypot(...n) || 1;
    push(out, point(s.p.slice(j, j + 3) as V3), [n[0] / l, n[1] / l, n[2] / l], s.c.slice(j, j + 3) as V3);
  }
  return out;
}

export interface Indexed { position: Float32Array; normal: Float32Array; color: Float32Array; index: Uint32Array }
/** Weld, then simplify to at most `target` triangles within `error` (mm); colour borders and creases stay. */
export function finish(s: Soup, target: number, error: number, drop = false): Indexed {
  const keys = new Map<string, number>(), p: number[] = [], a: number[] = [], index: number[] = [];
  for (let i = 0; i < s.p.length; i += 3) {
    const q = (v: number, m: number) => Math.round(v * m);
    const key = [0, 1, 2].map((k) => `${q(s.p[i + k]!, 5000)},${q(s.n[i + k]!, 60)},${q(s.c[i + k]!, 250)}`).join(';');
    let at = keys.get(key);
    if (at === undefined) { at = p.length / 3; keys.set(key, at); p.push(...s.p.slice(i, i + 3)); a.push(...s.n.slice(i, i + 3), ...s.c.slice(i, i + 3)); }
    index.push(at);
  }
  const clean: number[] = [];
  for (let i = 0; i < index.length; i += 3) if (new Set(index.slice(i, i + 3)).size === 3) clean.push(...index.slice(i, i + 3));
  const position = new Float32Array(p), attrs = new Float32Array(a);
  const [simple] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(clean), position, 3, attrs, 6, [0.4, 0.4, 0.4, 3, 3, 3], null, Math.min(clean.length, target * 3), error, drop ? ['ErrorAbsolute', 'Prune'] : ['ErrorAbsolute']);
  const used = new Map<number, number>();
  const ix = Uint32Array.from(simple, (v) => { if (!used.has(v)) used.set(v, used.size); return used.get(v)!; });
  const out: Indexed = { position: new Float32Array(used.size * 3), normal: new Float32Array(used.size * 3), color: new Float32Array(used.size * 3), index: ix };
  for (const [from, to] of used) { out.position.set(position.subarray(from * 3, from * 3 + 3), to * 3); out.normal.set(attrs.subarray(from * 6, from * 6 + 3), to * 3); out.color.set(attrs.subarray(from * 6 + 3, from * 6 + 6), to * 3); }
  return out;
}
