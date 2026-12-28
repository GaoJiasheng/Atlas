/** Signed-distance modelling for organic teaching geometry (bones, skin).
 *
 * A bone is written as a list of solids (tapered chains, extruded outlines,
 * lofts, ellipsoids, or the engine primitives a kit returns), joined with a
 * fillet radius `k`, cut the same way, and turned into one closed mesh by
 * surface nets. Processes therefore grow out of a shaft instead of crossing
 * it, and openings are real holes with rounded rims. Occlusion and edge wear
 * are read from the same field and baked as vertex colour.
 * Pure geometry, no file I/O, no downloaded data.
 */
import { MeshoptSimplifier } from 'meshoptimizer';
import type { Primitive } from '../../../src/engines/space-scene/schema';

await MeshoptSimplifier.ready;

export type P3 = [number, number, number];
export type XY = [number, number];
export type Sdf = (x: number, y: number, z: number) => number;
export interface Solid { d: Sdf; lo: P3; hi: P3 }
export interface Mesh { position: number[]; normal: number[]; color: number[]; index: number[] }

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function smin(a: number, b: number, k: number) { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }
export const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);

/** Monotone-ish cubic through [x, y] knots (Catmull-Rom on uneven spacing). */
export function curve(knots: XY[]): (x: number) => number {
  const m = knots.map((_, i) => {
    const a = knots[Math.max(0, i - 1)]!, b = knots[Math.min(knots.length - 1, i + 1)]!;
    return (b[1] - a[1]) / (b[0] - a[0]);
  });
  return x => {
    if (x <= knots[0]![0]) return knots[0]![1];
    if (x >= knots.at(-1)![0]) return knots.at(-1)![1];
    let i = 0; while (knots[i + 1]![0] < x) i++;
    const [x0, y0] = knots[i]!, [x1, y1] = knots[i + 1]!, h = x1 - x0, t = (x - x0) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m[i]! + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m[i + 1]!;
  };
}
const hash = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x: number, y: number, z: number) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = (v: number) => v * v * (3 - 2 * v), u = f(x - i), v = f(y - j), w = f(z - k);
  const c = (a: number, b: number, d: number) => hash(i + a, j + b, k + d);
  return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v), lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1;
}
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const unit = (v: P3): P3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

/** Resample a smooth centripetal curve through `path`, with radii. */
export function resample(path: P3[], radii: number[], n: number): { p: P3[]; r: number[] } {
  if (path.length === 2) return { p: path, r: radii };
  const t = [0]; for (let i = 1; i < path.length; i++) t.push(t[i - 1]! + Math.hypot(...sub(path[i]!, path[i - 1]!)));
  const ax = [0, 1, 2].map(k => curve(path.map((q, i) => [t[i]!, q[k]!] as XY))), rc = curve(radii.map((r, i) => [t[i]!, r] as XY));
  const p: P3[] = [], r: number[] = [];
  for (let i = 0; i <= n; i++) { const s = t.at(-1)! * i / n; p.push(ax.map(f => f(s)) as P3); r.push(Math.max(1e-4, rc(s))); }
  return { p, r };
}
/** Tapered chain with an elliptical section: `r × flat` along `up`, `r` across it. */
export function chain(path: P3[], radius: number | number[], o: { flat?: number; up?: P3; n?: number } = {}): Solid {
  const radii = Array.isArray(radius) ? radius : path.map(() => radius);
  const { p, r } = resample(path, radii, o.n ?? Math.min(28, (path.length - 1) * 5));
  const flat = o.flat ?? 1, up = unit(o.up ?? [0, 0, 1]), g = Math.min(1, flat);
  const seg = p.slice(1).map((b, i) => { const a = p[i]!, d = sub(b, a); return [a[0], a[1], a[2], d[0], d[1], d[2], d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-12, r[i]!, r[i + 1]! - r[i]!] as const; });
  const m = Math.max(...r) * Math.max(1, flat);
  return {
    d: (x, y, z) => {
      let best = 1e9;
      for (const s of seg) {
        const px = x - s[0], py = y - s[1], pz = z - s[2], t = clamp((px * s[3] + py * s[4] + pz * s[5]) / s[6], 0, 1);
        const vx = px - s[3] * t, vy = py - s[4] * t, vz = pz - s[5] * t, rr = s[7] + s[8] * t;
        let d;
        if (flat === 1) d = Math.sqrt(vx * vx + vy * vy + vz * vz) - rr;
        else { const u = vx * up[0] + vy * up[1] + vz * up[2], q = vx * vx + vy * vy + vz * vz - u * u; d = (Math.sqrt(Math.max(0, q) + (u / flat) ** 2) - rr) * g; }
        if (d < best) best = d;
      }
      return best;
    },
    lo: [0, 1, 2].map(k => Math.min(...p.map(q => q[k]!)) - m) as P3, hi: [0, 1, 2].map(k => Math.max(...p.map(q => q[k]!)) + m) as P3,
  };
}
export function ellipsoid(c: P3, r: P3): Solid {
  const m = Math.min(...r);
  return { d: (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], e = (z - c[2]) / r[2], l = Math.sqrt(a * a + b * b + e * e); const g = Math.sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (e / r[2]) ** 2); return l < 1e-6 ? -m : l * (l - 1) / g; }, lo: c.map((v, i) => v - r[i]!) as P3, hi: c.map((v, i) => v + r[i]!) as P3 };
}
export function polygonDistance(poly: XY[], x: number, y: number) {
  let d = 1e18, s = 1;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [ax, ay] = poly[i]!, [bx, by] = poly[j]!, ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1);
    d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
    const c1 = y >= ay, c2 = y < by, c3 = ex * wy > ey * wx;
    if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
  }
  return s * Math.sqrt(d);
}
export function roundOutline(shape: XY[], per = 4): XY[] {
  const n = shape.length, out: XY[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < per; j++) {
    const a = shape[(i + n - 1) % n]!, b = shape[i]!, c = shape[(i + 1) % n]!, d = shape[(i + 2) % n]!, t = j / per;
    out.push([0, 1].map(k => .5 * (2 * b[k]! + (c[k]! - a[k]!) * t + (2 * a[k]! - 5 * b[k]! + 4 * c[k]! - d[k]!) * t * t + (3 * b[k]! - a[k]! - 3 * c[k]! + d[k]!) * t ** 3)) as XY);
  }
  return out;
}
/** Outline in XY, `thick(x, y)` through Z about the mid-surface `mid(x, y)`. */
export function plate(shape: XY[], thick: number | ((x: number, y: number) => number), o: { mid?: (x: number, y: number) => number; round?: number; holes?: XY[][]; smooth?: boolean } = {}): Solid {
  const poly = o.smooth === false ? shape : roundOutline(shape), T = typeof thick === 'number' ? () => thick : thick, mid = o.mid ?? (() => 0), k = o.round ?? .02;
  const xs = poly.map(p => p[0]), ys = poly.map(p => p[1]);
  let zl = 1e9, zh = -1e9; for (const [x, y] of poly) { zl = Math.min(zl, mid(x, y) - T(x, y)); zh = Math.max(zh, mid(x, y) + T(x, y)); }
  return { d: (x, y, z) => { let a = polygonDistance(poly, x, y); for (const h of o.holes ?? []) a = smax(a, -polygonDistance(h, x, y), k); return smax(a, Math.abs(z - mid(x, y)) - T(x, y) / 2, k); }, lo: [Math.min(...xs), Math.min(...ys), zl - .05], hi: [Math.max(...xs), Math.max(...ys), zh + .05] };
}
/** Rigid placement: `rot` in degrees about X, then Y, then Z (local → world), then `at`; `mirror` flips local X first. */
export function place(s: Solid, at: P3, rot: P3 = [0, 0, 0], mirror = false): Solid {
  const [a, b, c] = rot.map(v => v * Math.PI / 180) as P3, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  const fwd = (q: P3): P3 => { let [x, y, z] = q; if (mirror) x = -x; [y, z] = [y * ca - z * sa, y * sa + z * ca]; [x, z] = [x * cb + z * sb, -x * sb + z * cb]; [x, y] = [x * cc - y * sc, x * sc + y * cc]; return [x + at[0], y + at[1], z + at[2]]; };
  const corners = Array.from({ length: 8 }, (_, i) => fwd([i & 1 ? s.hi[0] : s.lo[0], i & 2 ? s.hi[1] : s.lo[1], i & 4 ? s.hi[2] : s.lo[2]]));
  return {
    d: (x, y, z) => { x -= at[0]; y -= at[1]; z -= at[2]; let u = x * cc + y * sc, v = -x * sc + y * cc; const w = u * sb + z * cb; u = u * cb - z * sb; const v2 = v * ca + w * sa, w2 = -v * sa + w * ca; v = v2; return s.d(mirror ? -u : u, v, w2); },
    lo: [0, 1, 2].map(k => Math.min(...corners.map(q => q[k]!))) as P3, hi: [0, 1, 2].map(k => Math.max(...corners.map(q => q[k]!))) as P3,
  };
}
/** An engine primitive returned by a kit (sweep, extrude, lathe) as a solid. */
export function fromPrimitive(p: Primitive): Solid {
  const at = p.at as P3, rot = (p.rotation ?? [0, 0, 0]) as P3;
  if (p.kind === 'sweep') { const s = p.section as { flat?: number } | string | undefined; return place(chain(p.path as P3[], p.radius, { flat: typeof s === 'object' ? s.flat ?? 1 : 1, up: (p.up ?? [0, 1, 0]) as P3 }), at); }
  if (p.kind === 'extrude') return place(plate(p.shape as XY[], p.depth, { holes: p.holes as XY[][] | undefined, round: Math.min(.02, p.depth * .5) }), at, rot);
  if (p.kind === 'lathe') {
    const pr = p.profile as XY[], outline: XY[] = [...pr, ...pr.slice(1, -1).reverse().map(([r, y]) => [-r, y] as XY)], R = Math.max(...pr.map(q => q[0])), ys = pr.map(q => q[1]), e = p.scale?.[2] ?? 1;
    return place({ d: (x, y, z) => polygonDistance(outline, Math.hypot(x, z / e), y) * Math.min(1, e), lo: [-R, Math.min(...ys), -R], hi: [R, Math.max(...ys), R] }, at, rot);
  }
  throw new Error(`fromPrimitive: ${p.kind}`);
}

/** One closed bone. `cell` is the grid pitch in metres. */
export class Bone {
  private ops: { s: Solid; k: number; cut: boolean }[] = [];
  /** `patina` scales the baked mottling and warm drift of old bone (0 = one even colour). */
  constructor(readonly cell: number, readonly rough = 0, readonly roughScale = 40, readonly patina = 1) {}
  add(s: Solid | Solid[], k = .02) { for (const v of [s].flat()) this.ops.push({ s: v, k, cut: false }); return this; }
  cut(s: Solid | Solid[], k = .01) { for (const v of [s].flat()) this.ops.push({ s: v, k, cut: true }); return this; }
  mirrorZ() { this.ops.push(...this.ops.map(o => ({ ...o, s: { d: ((x, y, z) => o.s.d(x, y, -z)) as Sdf, lo: [o.s.lo[0], o.s.lo[1], -o.s.hi[2]] as P3, hi: [o.s.hi[0], o.s.hi[1], -o.s.lo[2]] as P3 } }))); return this; }
  mesh(triangles: number, tone: (p: P3) => number = () => 1): Mesh {
    const target = Math.round(triangles);
    const c = this.cell, solids = this.ops.filter(o => !o.cut).map(o => o.s), pad = 4 * c + this.rough;
    const lo = [0, 1, 2].map(k => Math.min(...solids.map(s => s.lo[k]!)) - pad) as P3, hi = [0, 1, 2].map(k => Math.max(...solids.map(s => s.hi[k]!)) + pad) as P3;
    const n = lo.map((v, k) => Math.ceil((hi[k]! - v) / c) + 1) as P3, [nx, ny, nz] = n, f = new Float32Array(nx * ny * nz).fill(1);
    if (f.length > 9e7) throw new Error(`grid ${n} too large`);
    for (const { s, k, cut } of this.ops) {
      const m = k + 5 * c, a = lo.map((v, i) => Math.max(0, Math.floor((s.lo[i]! - m - v) / c))) as P3, b = lo.map((v, i) => Math.min(n[i]! - 1, Math.ceil((s.hi[i]! + m - v) / c))) as P3;
      for (let z = a[2]; z <= b[2]; z++) for (let y = a[1]; y <= b[1]; y++) for (let x = a[0], i = a[0] + nx * (y + ny * z); x <= b[0]; x++, i++) {
        const v = s.d(lo[0] + x * c, lo[1] + y * c, lo[2] + z * c);
        f[i] = cut ? smax(f[i]!, -v, k) : smin(f[i]!, v, k);
      }
    }
    if (this.rough) for (let z = 0, i = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++) if (Math.abs(f[i]!) < 4 * c) {
      const X = (lo[0] + x * c) * this.roughScale, Y = (lo[1] + y * c) * this.roughScale, Z = (lo[2] + z * c) * this.roughScale;
      f[i]! += this.rough * (noise(X, Y, Z) * .65 + noise(X * 2.3, Y * 2.3, Z * 2.3) * .35);
    }
    const sample = (x: number, y: number, z: number) => {
      const X = clamp((x - lo[0]) / c, 0, nx - 1.001), Y = clamp((y - lo[1]) / c, 0, ny - 1.001), Z = clamp((z - lo[2]) / c, 0, nz - 1.001), i = Math.floor(X), j = Math.floor(Y), k = Math.floor(Z), u = X - i, v = Y - j, w = Z - k, o = i + nx * (j + ny * k), q = nx * ny;
      return lerp(lerp(lerp(f[o]!, f[o + 1]!, u), lerp(f[o + nx]!, f[o + nx + 1]!, u), v), lerp(lerp(f[o + q]!, f[o + q + 1]!, u), lerp(f[o + q + nx]!, f[o + q + nx + 1]!, u), v), w);
    };
    // Surface nets.
    const id = new Int32Array(f.length).fill(-1), pos: number[] = [], idx: number[] = [], stride = [1, nx, nx * ny];
    for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
      const o = x + nx * (y + ny * z); let mask = 0;
      for (let q = 0; q < 8; q++) if (f[o + (q & 1) + (q & 2 ? nx : 0) + (q & 4 ? nx * ny : 0)]! < 0) mask |= 1 << q;
      if (mask === 0 || mask === 255) continue;
      let sx = 0, sy = 0, sz = 0, m = 0;
      for (let q = 0; q < 8; q++) for (const e of [1, 2, 4]) { if (q & e) continue; const r = q | e; if (((mask >> q) & 1) === ((mask >> r) & 1)) continue;
        const va = f[o + (q & 1) + (q & 2 ? nx : 0) + (q & 4 ? nx * ny : 0)]!, vb = f[o + (r & 1) + (r & 2 ? nx : 0) + (r & 4 ? nx * ny : 0)]!, t = va / (va - vb);
        sx += (q & 1) + (e === 1 ? t : 0); sy += ((q >> 1) & 1) + (e === 2 ? t : 0); sz += ((q >> 2) & 1) + (e === 4 ? t : 0); m++; }
      id[o] = pos.length / 3; pos.push(lo[0] + (x + sx / m) * c, lo[1] + (y + sy / m) * c, lo[2] + (z + sz / m) * c);
    }
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      const o = x + nx * (y + ny * z), a = f[o]! < 0;
      for (let e = 0; e < 3; e++) { if (a === f[o + stride[e]!]! < 0) continue; const u = stride[(e + 1) % 3]!, v = stride[(e + 2) % 3]!, q = [id[o - u - v]!, id[o - v]!, id[o]!, id[o - u]!]; if (q.some(i => i < 0)) continue; if (a) idx.push(q[0]!, q[1]!, q[2]!, q[0]!, q[2]!, q[3]!); else idx.push(q[0]!, q[2]!, q[1]!, q[0]!, q[3]!, q[2]!); }
    }
    const P = new Float32Array(pos), h = c * .9, nrm = new Float32Array(pos.length);
    for (let i = 0; i < P.length; i += 3) {
      const x = P[i]!, y = P[i + 1]!, z = P[i + 2]!, g = unit([sample(x + h, y, z) - sample(x - h, y, z), sample(x, y + h, z) - sample(x, y - h, z), sample(x, y, z + h) - sample(x, y, z - h)]);
      nrm.set(g, i);
    }
    let I = new Uint32Array(idx);
    if (I.length > target * 3) {
      const [r] = MeshoptSimplifier.simplifyWithAttributes(I, P, 3, nrm, 3, [.35, .35, .35], null, target * 3, .02, []);
      I = new Uint32Array(r);
    }
    const map = new Map<number, number>(), out: Mesh = { position: [], normal: [], color: [], index: [] };
    for (const i of I) {
      let j = map.get(i);
      if (j === undefined) {
        j = map.size; map.set(i, j);
        const p: P3 = [P[i * 3]!, P[i * 3 + 1]!, P[i * 3 + 2]!], g: P3 = [nrm[i * 3]!, nrm[i * 3 + 1]!, nrm[i * 3 + 2]!];
        let occ = 0, w = 1, sum = 0;
        for (const s of [2, 4, 8, 14]) { const e = s * c, d = sample(p[0] + g[0] * e, p[1] + g[1] * e, p[2] + g[2] * e); occ += w * clamp((e - d) / e, 0, 1); sum += w; w *= .8; }
        const e = 2.2 * c, bend = (sample(p[0] + e, p[1], p[2]) + sample(p[0] - e, p[1], p[2]) + sample(p[0], p[1] + e, p[2]) + sample(p[0], p[1] - e, p[2]) + sample(p[0], p[1], p[2] + e) + sample(p[0], p[1], p[2] - e)) / (e);
        const mottle = noise(p[0] * 9, p[1] * 9, p[2] * 9) * .055 + noise(p[0] * 33, p[1] * 33, p[2] * 33) * .05;
        const v = (1 - .62 * occ / sum) * (.90 + mottle * this.patina + clamp(bend, -1, 1) * .10) * tone(p), warm = this.patina * .035 * noise(p[0] * 4 + 9, p[1] * 4, p[2] * 4);
        out.position.push(...p); out.normal.push(...g); out.color.push(clamp(v * (1 + warm), .03, 1), clamp(v, .03, 1), clamp(v * (1 - warm * 1.4), .03, 1));
      }
      out.index.push(j);
    }
    return out;
  }
}
export function join(list: Mesh[]): Mesh {
  const out: Mesh = { position: [], normal: [], color: [], index: [] };
  for (const m of list) { const o = out.position.length / 3; for (const v of m.position) out.position.push(v); for (const v of m.normal) out.normal.push(v); for (const v of m.color) out.color.push(v); for (const i of m.index) out.index.push(i + o); }
  return out;
}
/** Rigid motion in the sagittal (XY) plane about the origin, then a shift; optional mirror in Z. */
export function move(m: Mesh, deg: number, at: P3, mirror = false): Mesh {
  const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180), k = mirror ? -1 : 1, out: Mesh = { position: [], normal: [], color: m.color.slice(), index: m.index.slice() };
  for (let i = 0; i < m.position.length; i += 3) {
    const [x, y, z] = m.position.slice(i, i + 3) as P3, [a, b, e] = m.normal.slice(i, i + 3) as P3;
    out.position.push(x * c - y * s + at[0], x * s + y * c + at[1], z * k + at[2]); out.normal.push(a * c - b * s, a * s + b * c, e * k);
  }
  if (mirror) for (let i = 0; i < out.index.length; i += 3) [out.index[i + 1], out.index[i + 2]] = [out.index[i + 2]!, out.index[i + 1]!];
  return out;
}
export function bounds(m: Mesh): { min: P3; max: P3 } {
  const min: P3 = [1e9, 1e9, 1e9], max: P3 = [-1e9, -1e9, -1e9];
  for (let i = 0; i < m.position.length; i++) { const k = i % 3; min[k] = Math.min(min[k]!, m.position[i]!); max[k] = Math.max(max[k]!, m.position[i]!); }
  return { min, max };
}
