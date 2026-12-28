/**
 * The two dental arches: 28 adult teeth from Z-Anatomy (left side; the engine mirrors them), set to the
 * tabulated sizes, plus our own wisdom teeth, milk teeth and gums. Millimetres, closed bite:
 * x = the body's left, y up from the biting plane, z towards the lips.
 */
import { readFileSync } from 'node:fs';
import { MILK, neckLine, whole, WISDOM, type Form } from './forms';
import { branch, clamp, hex, map, mix, mixC, smin, smooth, split, surface, type Field, type Soup, type V3 } from './solid';

export const COLOUR = {
  adultCrown: hex('#eadab4'), adultRoot: hex('#cbb185'), milkCrown: hex('#fbfaf6'), milkRoot: hex('#dcc9a4'),
  gum: hex('#cda79f'), gumDeep: hex('#bd968d'),
};
const ORDER = ['central', 'lateral', 'canine', 'premolar-1', 'premolar-2', 'molar-1', 'molar-2'] as const;
/**
 * [crown height, root length, mesiodistal width] in mm. Heights and roots of the central incisor, canine,
 * second premolar and first molar: middle of the ranges in docs/99 table B; those of the other teeth are
 * design values between their neighbours. Widths: mean of both sexes, Uslu-Akcam & Yıldız 2025, tables 1
 * and 2; the second molar keeps the width of the Z-Anatomy mesh.
 */
export const ADULT: Record<string, V3> = {
  'upper-central': [10.1, 13.3, 8.88], 'upper-lateral': [8.8, 13.4, 7.01], 'upper-canine': [8.5, 17.2, 8.06], 'upper-premolar-1': [7.2, 13.6, 7.35],
  'upper-premolar-2': [5.8, 13.8, 7.1], 'upper-molar-1': [7.1, 12.4, 10.42], 'upper-molar-2': [6.9, 11.9, 9.4],
  'lower-central': [8.1, 12.85, 5.69], 'lower-lateral': [8.2, 13.6, 6.19], 'lower-canine': [8.35, 16.6, 6.98], 'lower-premolar-1': [7.3, 14.4, 7.36],
  'lower-premolar-2': [6.1, 15.1, 7.51], 'lower-molar-1': [6.75, 12.95, 11.26], 'lower-molar-2': [6.6, 12.6, 10.8],
};
const SOURCE_AT: V3 = [0, -0.062, 1.528];

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export interface Seat { neck: V3; up: V3; along: V3; out: V3 }
export interface Tooth { id: string; soup: Soup; seat: Seat; width: number; crown: number; root: number; measured?: { length: number; width: number } }
/** The seat's local frame (x distal, y crown, z outwards) into arch coordinates. */
const place = (s: Seat) => ({
  point: (p: V3): V3 => add(add(add(s.neck, s.along, p[0]), s.up, p[1]), s.out, p[2]),
  normal: (n: V3): V3 => add(add([s.along[0] * n[0], s.along[1] * n[0], s.along[2] * n[0]], s.up, n[1]), s.out, n[2]),
  flip: dot(cross(s.along, s.up), s.out) < 0,
});
const local = (s: Seat, p: V3): V3 => { const d = sub(p, s.neck); return [dot(d, s.along), dot(d, s.up), dot(d, s.out)]; };

/** Main axis of a point cloud, by power iteration on its covariance. */
function mainAxis(pts: V3[], c: V3): V3 {
  const m = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (const p of pts) { const d = sub(p, c); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i * 3 + j]! += d[i]! * d[j]!; }
  let v: V3 = [0.1, 1, 0.1];
  for (let k = 0; k < 60; k++) v = unit([0, 1, 2].map((i) => m[i * 3]! * v[0] + m[i * 3 + 1]! * v[1] + m[i * 3 + 2]! * v[2]) as V3);
  return v;
}

/** Vertex normals of an indexed mesh, area weighted; triangles become a soup. */
function toSoup(points: V3[], faces: number[][]): Soup {
  const n = points.map((): V3 => [0, 0, 0]);
  for (const f of faces) { const [a, b, c] = f.map((i) => points[i]!) as [V3, V3, V3], k = cross(sub(b, a), sub(c, a)); for (const i of f) n[i] = add(n[i]!, k); }
  const s: Soup = { p: [], n: [], c: [] };
  for (const f of faces) for (const i of f) { s.p.push(...points[i]!); s.n.push(...unit(n[i]!)); s.c.push(1, 1, 1); }
  return s;
}

function adult(jaw: 'upper' | 'lower'): Tooth[] {
  const raw = JSON.parse(readFileSync(new URL('./refs/adult-teeth.json', import.meta.url), 'utf8')).teeth as Record<string, { points: V3[]; faces: number[][] }>;
  const base = ORDER.map((k) => {
    const t = raw[`${jaw}-${k}`]!;
    const pts = t.points.map((p): V3 => { const d = sub(p, SOURCE_AT); return [d[0] * 1000, d[2] * 1000, -d[1] * 1000]; });
    const c = pts.reduce((a, p) => add(a, p, 1 / pts.length), [0, 0, 0] as V3);
    let up = mainAxis(pts, c);
    if (up[1] > 0 !== (jaw === 'lower')) up = [-up[0], -up[1], -up[2]];
    return { k, pts, faces: t.faces, c, up };
  });
  return base.map((t, i) => {
    const id = `${jaw}-${t.k}`, [H, R, W] = ADULT[id]!;
    const q = t.pts.map((p) => dot(sub(p, t.c), t.up)), hi = Math.max(...q), lo = Math.min(...q), L = hi - lo;
    const share = H / (H + R), neckAt = hi - share * L;
    const neck = add(t.c, t.up, neckAt);
    // Along the arch, level: from the tooth in front to the tooth behind.
    const a = base[i - 1]?.c ?? ([-t.c[0], t.c[1], t.c[2]] as V3), b = base[i + 1]?.c ?? add(t.c, sub(t.c, base[i - 1]!.c));
    const flat = unit([b[0] - a[0], 0, b[2] - a[2]]);
    const along = unit(add(flat, t.up, -dot(flat, t.up)));
    let out = unit(cross(along, t.up));
    if (dot(out, t.c) < 0) out = [-out[0], -out[1], -out[2]];
    const seat = { neck, up: t.up, along, out };
    const crownPts = t.pts.filter((_, j) => q[j]! > neckAt);
    const xs = crownPts.map((p) => local(seat, p)[0]), width = Math.max(...xs) - Math.min(...xs);
    const ky = (H + R) / L, kx = W / width;
    const pts = t.pts.map((p) => { const l = local(seat, p); return place(seat).point([l[0] * kx, l[1] * ky, l[2] * kx]); });
    const front = i < 3, rise = front ? 1.2 : 0.4;
    const line: Field = (x, y, z) => { const l = local(seat, [x, y, z]); return -(l[1] - rise * (Math.min(1.4, (l[0] / (W * 0.36)) ** 2) - 0.45)); };
    return { id, soup: split(toSoup(pts, t.faces), line, COLOUR.adultCrown, COLOUR.adultRoot), seat, width: W, crown: H, root: R, measured: { length: L, width } };
  });
}

/** An own-drawn tooth on its seat. */
function drawn(id: string, form: Form, seat: Seat, crownC: V3, rootC: V3, step: number): Tooth {
  const [W, B, H] = form.size, f = whole(form), line = neckLine(form);
  const s = surface(f, [-W * 0.75 - 1.5, -form.root - 1.5, -B * 0.75 - 2.5], [W * 0.75 + 1.5, H + 1.5, B * 0.75 + 2.5], step, [1, 1, 1]);
  const { point, normal, flip } = place(seat);
  return { id, soup: map(split(s, (x, y, z) => -line(x, y, z), crownC, rootC), point, normal, flip), seat, width: W, crown: H, root: form.root };
}

export function jawTeeth(jaw: 'upper' | 'lower') {
  const grown = adult(jaw), up = jaw === 'lower' ? 1 : -1;
  // Wisdom tooth: one more step along the arch, behind the second molar.
  const a = grown[5]!, b = grown[6]!, wise = WISDOM[`${jaw}-molar-3`]!;
  const dir = unit(sub(b.seat.neck, a.seat.neck)), turned = unit([dir[0] - 0.1, dir[1], dir[2]]);
  const reach = (b.width + wise.size[0]) / 2 + 0.2;
  const seat3: Seat = { ...b.seat, neck: add(add(b.seat.neck, turned, reach), [0, up * 0.5, 0]) };
  const third = drawn(`${jaw}-molar-3`, wise, seat3, COLOUR.adultCrown, COLOUR.adultRoot, 0.5);

  // Milk teeth stand where their followers will stand, spread evenly along the same curve.
  const names = ['central', 'lateral', 'canine', 'molar-1', 'molar-2'], heirs = grown.slice(0, 5);
  const curve: V3[] = [[0, grown[0]!.seat.neck[1], grown[0]!.seat.neck[2] + 0.4], ...grown.slice(0, 6).map((t) => t.seat.neck)];
  const run = [0];
  for (let i = 1; i < curve.length; i++) run.push(run[i - 1]! + Math.hypot(curve[i]![0] - curve[i - 1]![0], curve[i]![2] - curve[i - 1]![2]));
  const at = (s: number): V3 => { let i = 1; while (i < run.length - 1 && run[i]! < s) i++; const t = (s - run[i - 1]!) / (run[i]! - run[i - 1]!); return [0, 1, 2].map((k) => mix(curve[i - 1]![k]!, curve[i]![k]!, t)) as V3; };
  const widths = names.map((n) => MILK[`${jaw}-${n}`]!.size[0]);
  const room = run[6]! - grown[5]!.width / 2, total = widths.reduce((x, y) => x + y, 0), k = room / total;
  let s = 0;
  const milk = names.map((n, i) => {
    const form = MILK[`${jaw}-${n}`]!, w = widths[i]! * k, mid = s + w / 2;
    s += w;
    const p = at(mid), e = 0.6, d = sub(at(Math.min(mid + e, run.at(-1)!)), at(Math.max(0, mid - e))), flat = unit([d[0], 0, d[2]]);
    let out: V3 = unit([-flat[2], 0, flat[0]]);
    if (dot(out, [p[0], 0, p[2] + 25]) < 0) out = [-out[0], 0, -out[2]];
    const lean = i < 3 ? 0.16 : 0.03;
    const upv = unit(add([0, up, 0], out, lean)), along = unit(add(flat, upv, -dot(flat, upv)));
    const seat: Seat = { neck: add(p, [0, up * (i < 3 ? 0.2 : -0.9), 0]), up: upv, along, out: unit(add(out, upv, -dot(out, upv))) };
    return drawn(`${jaw}-${n}`, form, seat, COLOUR.milkCrown, COLOUR.milkRoot, 0.42);
  });
  return { grown: [...grown, third], milk, heirs, room, total };
}

/** One smooth gum ridge for a jaw, seen from outside: it follows the neck line and swells over each root. */
export function gum(jaw: 'upper' | 'lower', grown: Tooth[]): Soup {
  const up = jaw === 'lower' ? 1 : -1, all = [...grown.slice(0, 7)];
  const mirror = (p: V3): V3 => [-p[0], p[1], p[2]];
  const seats = all.flatMap((t) => [{ n: t.seat.neck, u: t.seat.up, w: t.width, r: t.root }, { n: mirror(t.seat.neck), u: mirror(t.seat.up), w: t.width, r: t.root }]);
  const line = [...all.map((t) => mirror(t.seat.neck)).reverse(), ...all.map((t) => t.seat.neck)];
  const last = grown[7]!.seat.neck, end = (s: number): V3 => [s * last[0], last[1], last[2] - 5];
  const path = [end(-1), ...line, end(1)];
  const at = (d: number) => path.map((p): V3 => [p[0], p[1] - up * d, p[2]]);
  const crest = branch(at(1.7), path.map((_, i) => { const w = seats[Math.min(13, Math.abs(i - 7.5) * 2 - 1)]?.w ?? 10; return clamp(w * 0.56, 3.6, 5.9); }));
  const body = branch(at(9.6), path.map(() => 6.1));
  const swell = seats.map((s) => branch([add(s.n, s.u, -3.2), add(s.n, s.u, -10), add(s.n, s.u, -s.r)], [s.w * 0.36 + 1.3, s.w * 0.3 + 1.2, 1.2]));
  const f: Field = (x, y, z) => { let d = smin(crest(x, y, z), body(x, y, z), 5); for (const g of swell) d = smin(d, g(x, y, z), 3.5); return d; };
  const pick = (k: number) => path.map((p) => p[k]!), ys = pick(1);
  const lo: V3 = [Math.min(...pick(0)) - 9, Math.min(...ys) - (up > 0 ? 21 : 6), Math.min(...pick(2)) - 9], hi: V3 = [Math.max(...pick(0)) + 9, Math.max(...ys) + (up > 0 ? 6 : 21), Math.max(...pick(2)) + 9];
  const mid = ys.reduce((a, b) => a + b, 0) / ys.length;
  return surface(f, lo, hi, 0.8, (p) => mixC(COLOUR.gum, COLOUR.gumDeep, smooth(0, 13, up * (mid - p[1]))));
}
