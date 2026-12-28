/**
 * The enlarged specimens, all original and drawn in millimetres at life size:
 * a first molar cut open with the four stages of decay, a milk incisor over its follower,
 * and the animal teeth. The cut face is z = 0 and looks towards +z.
 */
import { MILK, neckLine, whole, type Form } from './forms';
import { COLOUR } from './arch';
import { branch, cap, clamp, curveBranch, ellipsoid, hex, join, keep, map, mix, mixC, rnd, smax, smin, smooth, split, surface, type Field, type Region, type Soup, type V3 } from './solid';

export type Pieces = Record<string, Soup>;
const C = {
  enamel: hex('#efe8d8'), enamelCut: hex('#b9c8d1'), enamelBack: hex('#d2dce2'), dentine: hex('#cfa766'), pulp: hex('#b57268'), cementum: hex('#93713f'), ligament: hex('#6f9093'),
  gum: COLOUR.gum, gumCut: hex('#c49a90'), bone: hex('#cfc09e'), marrow: hex('#ae9870'), soft: hex('#d3b3a6'),
  spot: hex('#ffffff'), decay: hex('#86735f'), decayCore: hex('#5f5245'), plaque: hex('#aaa566'),
};
const flip = (s: Soup) => map(s, (p) => p, (n) => [-n[0], -n[1], -n[2]], true);
const box = (lo: V3, hi: V3, r: number): Field => (x, y, z) => smax(smax(Math.max(lo[0] - x, x - hi[0]), Math.max(lo[1] - y, y - hi[1]), r), Math.max(lo[2] - z, z - hi[2]), r);
/** Small round openings in the bone: positive inside a hole. */
const pores = (scale: number, size: number): Field => (x, y) => {
  let d = Infinity;
  const i = Math.floor(x / scale), j = Math.floor(y / scale);
  for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) { const n = a * 17.3 + b * 91.7; d = Math.min(d, Math.hypot((x / scale - a - 0.2 - 0.6 * rnd(n)) * 0.9, y / scale - b - 0.2 - 0.6 * rnd(n + 7)) / (0.5 + 0.6 * rnd(n + 3))); }
  return (d - size) * scale;
};

/** Lower first molar: sizes from docs/99 table B, cut lengthwise a little in front of its middle. */
const MOLAR: Form = {
  kind: 'molar', size: [10.7, 10.4, 7.3], neck: [0.8, 0.82], root: 12.95, rise: 0.3,
  cusps: [{ at: [-2.75, 2.2], h: 2.1, r: 1.95 }, { at: [2.6, 2.1], h: 1.95, r: 1.85 }, { at: [-2.6, -2.5], h: 2.2, r: 2.3 }, { at: [2.4, -2.5], h: 2.0, r: 2.2 }],
  roots: [-1, 1].map((s) => ({ path: [[s * 2.2, 1.4, 0], [s * 2.75, -1.8, 0], [s * 3.9, -7.2, 0], [s * 3.7, -12.4, 0]] as V3[], radii: [2.4, 1.9, 1.45, 0.62], flat: 2 })),
};
const SHIFT = 1.55;
export function cutTooth() {
  const w = whole(MOLAR), T: Field = (x, y, z) => w(x, y, z + SHIFT), nl = neckLine(MOLAR), neck: Field = (x, y, z) => nl(x, y, z);
  const below: Field = (x, y, z) => -neck(x, y, z);
  const table = MOLAR.size[2] - 2.2 * 0.98;
  // Enamel: thin at the neck, thinnest again on the floor of the groove, thickest under the cusps (S9).
  const thick: Field = (x, y, z) => {
    const h = neck(x, y, z);
    if (h < 0) return mix(0.05, 0.24, clamp(-h / 2.5));
    const side = 0.05 + 1.35 * smooth(0, 3.6, h), top = smooth(table - 3, table - 1.4, y) * (1 - smooth(2.4, 3.9, Math.abs(x)));
    return mix(side, 0.63 + 1.27 * smooth(table - 0.62, table + 0.3, y), top);
  };
  const D: Field = (x, y, z) => T(x, y, z) + thick(x, y, z);
  const canal = (s: number) => curveBranch([[s * 1.6, 0.4, 0], [s * 2.7, -2.2, 0], [s * 3.85, -7.3, 0], [s * 3.68, -12.2, 0]], [0.75, 0.6, 0.46, 0.2], 4.5);
  const c1 = canal(-1), c2 = canal(1), room = ellipsoid([0, 0.9, 0], [2.9, 1.25, 2.6]), horns = [-1, 1].map((s) => branch([[s * 1.5, 1.2, 0.5], [s * 2.35, 3.0, 1.7]], [0.8, 0.2]));
  const pulp0: Field = (x, y, z) => { const q = z + SHIFT; return smin(smin(smin(room(x, y, q), c1(x, y, q), 0.7), c2(x, y, q), 0.7), Math.min(horns[0]!(x, y, q), horns[1]!(x, y, q)), 0.6); };
  const P: Field = (x, y, z) => Math.max(pulp0(x, y, z), D(x, y, z) + 0.4);
  const PDL = 0.38;
  const L: Field = (x, y, z) => T(x, y, z) - PDL, crest: Field = (x, y) => (Math.abs(x) < 3.4 && y < 0 ? -1 : y + 1.9 - 0.05 * Math.abs(x));
  const block = box([-9.4, -16.2, -8.4], [9.4, 12, 40], 0.9), gumTop: Field = (x, y) => y - 0.35 - 0.16 * Math.max(0, Math.abs(x) - 5.2);
  const lo: V3 = [-10, -17, -9], hi: V3 = [10, 9, 0.6], step = 0.24;
  const behind: Field = (_x, _y, z) => z, front: Field = (_x, _y, z) => -z;
  const all = surface(T, [-7, -14, -8], [7, 9, 6], step, C.enamel);
  const back = keep(all, behind), inner = keep(surface(D, [-7, -14, -8], [7, 9, 1], step, C.dentine), behind);
  const pore = pores(1.15, 0.52);
  const region: Region[] = [
    { inside: [T, below], outside: [D], paint: C.enamelCut },
    { inside: [D], outside: [P], paint: C.dentine },
    { inside: [P], paint: C.pulp },
    { inside: [T, neck], outside: [D], paint: C.cementum },
    { inside: [L, crest], outside: [T], paint: C.ligament },
    { inside: [block, crest], outside: [L, pore], paint: C.bone },
    { inside: [block, crest, pore], outside: [L], paint: C.marrow },
    { inside: [block, gumTop], outside: [T, crest], paint: C.gumCut },
  ];
  const [cE, cD, cP, cC, cL, cB, cM, cG] = cap(region, [-10, -17], [10, 9], 0.2) as [Soup, Soup, Soup, Soup, Soup, Soup, Soup, Soup];
  const recolour = (s: Soup, c: V3): Soup => ({ ...s, c: s.c.map((_, i) => c[i % 3]!) });
  const boneField: Field = (x, y, z) => Math.max(block(x, y, z), crest(x, y, z), -L(x, y, z)), gumField: Field = (x, y, z) => Math.max(block(x, y, z), gumTop(x, y, z), -crest(x, y, z), -T(x, y, z));
  const pieces: Pieces = {
    'cut-enamel': join(cE, recolour(keep(back, below), C.enamelBack), flip(recolour(keep(inner, below), C.enamelBack))),
    'cut-dentine': join(cD, inner),
    'cut-pulp': join(cP, keep(surface(P, [-6, -14, -8], [6, 6, 1], 0.2, C.pulp), behind)),
    'cut-cementum': join(cC, recolour(keep(back, neck), C.cementum)),
    'cut-ligament': join(cL, keep(keep(surface(L, [-8, -15, -8], [8, 9, 1], step, C.ligament), crest), behind)),
    'cut-jawbone': join(cB, cM, keep(surface(boneField, lo, hi, 0.34, C.bone), behind)),
    'cut-gum': join(cG, keep(surface(gumField, lo, hi, 0.34, C.gum), behind)),
    'cut-front': split(keep(all, front), below, C.enamel, COLOUR.adultRoot),
  };
  // The groove between the two cusps on the cut face, where the four steps start.
  let gx = 0, gy = Infinity;
  for (let x = -1.2; x <= 1.2; x += 0.02) { let y = 9; while (T(x, y, 0) > 0) y -= 0.01; if (y < gy) { gy = y; gx = x; } }
  let floor = gy; while (D(gx, floor, 0) > 0) floor -= 0.01;
  let roof = floor; while (P(gx, roof, 0) > 0) roof -= 0.01;
  const grain = (x: number, y: number) => 0.09 * Math.sin(x * 5.1 + y * 3.3) + 0.07 * Math.sin(y * 7.7 - x * 2.9);
  /** A stage of decay: its solid behind the cut and a clean face a hair in front of it. */
  const stage = (f: Field, z: number, paint: V3 | ((p: V3) => V3), y0: number): Soup => {
    const body: Field = (x, y, q) => Math.max(f(x, y, q) + grain(x, y), T(x, y, q) - 0.07);
    const face = cap([{ inside: [body], paint: [1, 1, 1] }], [gx - 3.6, y0], [gx + 3.6, gy + 2], 0.12, z)[0]!;
    if (typeof paint === 'function') for (let i = 0; i < face.p.length; i += 3) paint(face.p.slice(i, i + 3) as V3).forEach((v, k) => { face.c[i + k] = v; });
    else face.c = face.c.map((_, i) => paint[i % 3]!);
    return join(face, keep(surface(body, [gx - 3.6, y0, -3.6], [gx + 3.6, gy + 3, 0.6], 0.14, paint), (_x, _y, q) => q - z));
  };
  const spot = ellipsoid([gx, gy + 0.05, 0], [1.9, 0.62, 2.0]);
  const hole = branch([[gx, gy + 0.6, 0], [gx, floor - 0.05, 0]], [0.75, 0.62], 1.8);
  const spread = ellipsoid([gx, mix(floor, roof, 0.24), 0], [1.75, (floor - roof) * 0.42, 1.9]);
  const deep = branch([[gx, mix(floor, roof, 0.4), 0], [gx, roof - 0.4, 0]], [0.95, 0.6], 1.5);
  const tone = (p: V3): V3 => mixC(C.decayCore, C.decay, smooth(0.2, 1.0, Math.abs(p[0] - gx)));
  pieces['decay-1'] = stage(spot, 0.05, C.spot, floor - 0.5);
  pieces['decay-2'] = stage(hole, 0.09, tone, floor - 1.5);
  pieces['decay-3'] = stage((x, y, z) => Math.max(spread(x, y, z), D(x, y, z)), 0.05, tone, roof - 1);
  pieces['decay-4'] = stage(deep, 0.07, tone, roof - 2);
  const film: Field = (x, y, z) => Math.max(T(x, y, z) - 0.28, -T(x, y, z) - 0.05, table - 0.9 + 0.35 * Math.sin(x * 2.1) - y, Math.abs(x - gx) - 3.4);
  pieces['plaque-film'] = join(cap([{ inside: [film], outside: [], paint: C.plaque }], [gx - 4, table - 2], [gx + 4, 9], 0.12, 0.03)[0]!, keep(surface(film, [-6, 2, -8], [6, 9, 0.6], 0.14, C.plaque), (_x, _y, z) => z - 0.03));
  // Enamel thickness measured straight in from the surface on the cut face.
  const depth = (x: number) => { let y = 9; while (T(x, y, 0) > 0) y -= 0.005; const top = y; while (D(x, y, 0) > 0) y -= 0.005; return top - y; };
  return { pieces, groove: [gx, gy] as [number, number], floor, roof, thickness: { groove: depth(gx), cusps: [depth(-2.75), depth(2.6)] } };
}

/** Lower middle milk incisor and the adult incisor under it; seen from the side, lips to the left. */
export function changing() {
  const milk = MILK['lower-central']!, L = milk.root, f = whole(milk), line = neckLine(milk);
  const turn = (g: Field): Field => (x, y, z) => g(z, y, -x);
  const M = turn(f), mLine = turn(line);
  const out: Pieces = {};
  const lo: V3 = [-4, -L - 1.5, -3.4], hi: V3 = [4, milk.size[2] + 1, 3.4];
  for (const [k, left] of [1, 0.67, 0.33, 0].entries()) {
    const end = left === 1 ? -99 : -L * left - 0.35;
    const worn: Field = (x, y, z) => { const bowl = end + 0.35 * Math.sin(x * 3.1 + 1) + 0.25 * Math.sin(z * 4.3) - 0.22 * x + (left === 0 ? 0.9 * Math.exp(-(x * x + z * z) / 1.6) : 0.35 * Math.exp(-(x * x + z * z) / 1.2)); return bowl - y; };
    const g: Field = (x, y, z) => smax(M(x, y, z), worn(x, y, z), 0.25);
    const s = split(surface(g, lo, hi, 0.2, [1, 1, 1]), (x, y, z) => -mLine(x, y, z), COLOUR.milkCrown, COLOUR.milkRoot);
    if (left > 0) out[`loose-root-${k}`] = s;
    else {
      const a = 0.62, co = Math.cos(a), si = Math.sin(a), rot = (p: V3): V3 => [p[0] * co - p[1] * si, p[0] * si + p[1] * co, p[2]];
      out[`loose-root-${k}`] = map(s, (p) => { const q = rot(p); return [q[0] - 8.6, q[1] + 4.6, q[2]]; }, rot);
    }
  }
  const grown: Form = { kind: 'incisor', size: [5.69, 6.25, 8.1], neck: [0.72, 0.84], root: 4.4, rise: 0.9 };
  const gw = whole(grown), stump: Field = (x, y, z) => smax(gw(x, y * (y < 0 ? 0.55 : 1), z), -4.2 - y + 1.1 * Math.exp(-(x * x + z * z) / 2.4), 0.3), gl = neckLine(grown);
  const X = 0.9, tip = -L - 1.0, base = tip - grown.size[2];
  const A: Field = (x, y, z) => turn(stump)(x - X, y - base, z);
  out['coming-incisor'] = split(surface(A, [-4, base - 6, -4.2], [6, tip + 1, 4.2], 0.24, [1, 1, 1]), (x, y, z) => -gl(z, y - base, -(x - X)), COLOUR.adultCrown, COLOUR.adultRoot);

  const outline = (x: number, y: number) => { const g = smooth(-26, -4, y); return Math.max(-mix(8.2, 5.6, g) - x, x - mix(8.6, 6.4, g)); };
  const body: Field = (x, y, z) => smax(smax(outline(x, y), -26.4 - y, 2.2), -z - 6, 1.2);
  const crest: Field = (x, y) => y + 2.2 + 0.03 * x * x, top: Field = (x, y) => y - 0.5 + 0.05 * x * x;
  const lane = branch([[X, base - 2.4, 0], [X, base + 2, 0], [X, -8, 0], [X * 0.4, 3, 0]], [4.3, 4.4, 4.3, 3.0]);
  const socket: Field = (x, y, z) => M(x, y, z) - 0.35, crypt = (x: number, y: number, z: number) => A(x, y, z) - 0.5;
  const start: Field = (x, y, z) => Math.min(socket(x, y, z), crypt(x, y, z)), path: Field = (x, y, z) => Math.min(lane(x, y, z), start(x, y, z));
  const pore = pores(1.5, 0.5);
  const [cB, cM, cG, rB, rM] = cap([
    { inside: [body, crest], outside: [path, pore], paint: C.bone }, { inside: [body, crest, pore], outside: [path], paint: C.marrow },
    { inside: [body, top], outside: [crest, M], paint: C.gumCut },
    { inside: [body, crest, path], outside: [start, pore], paint: C.bone }, { inside: [body, crest, path, pore], outside: [start], paint: C.marrow },
  ], [-9, -27.5], [9, 2], 0.25) as [Soup, Soup, Soup, Soup, Soup];
  const behind: Field = (_x, _y, z) => z;
  const jaw: Field = (x, y, z) => Math.max(body(x, y, z), crest(x, y, z) - 0.7, -path(x, y, z)), gumBand: Field = (x, y, z) => Math.max(body(x, y, z), top(x, y, z), -crest(x, y, z), -M(x, y, z));
  const plug: Field = (x, y, z) => Math.max(body(x, y, z), crest(x, y, z), path(x, y, z), -start(x, y, z));
  const paint = (p: V3): V3 => (path(...p) < 0.4 ? C.soft : C.bone);
  out['changing-jawbone'] = join(cB, cM, cG, keep(surface(jaw, [-10, -28, -7], [10, 2, 0.6], 0.36, paint), behind), keep(surface(gumBand, [-10, -5, -7], [10, 2, 0.6], 0.3, C.gum), behind));
  out['changing-bridge'] = join(rB, rM, keep(surface(plug, [-6, -28, -5], [7, 0, 0.6], 0.3, (p) => (start(...p) < 0.3 ? C.soft : C.bone)), behind));
  return { pieces: out, rise: L, lane: X };
}

/** Animal teeth, life size in millimetres before the group's scale. Sizes are design values unless S-numbered. */
export function animals(human: Soup) {
  const out: Pieces = {};
  // Shark: a straight piece of jaw with four rows, turned one step apart about the jaw's long axis.
  const H = 25, W = 21, R = 15, STEP = 40, N = 5;
  const blade: Field = (x, y, z) => { const t = clamp(y / H), lean = x - 2.2 * t * t, a = (W / 2) * (1 - t) ** 0.92 + 0.2; return Math.max(smax(Math.abs(lean) - a, Math.abs(z) - 2.9 * (1 - 0.8 * t) * Math.sqrt(Math.max(0.05, 1 - (lean / (a + 0.4)) ** 2)), 0.8) * 0.75, -y); };
  const foot = box([-W * 0.47, -5, -3.2], [W * 0.47, 1.4, 3.2], 1.6), tooth: Field = (x, y, z) => smin(blade(x, y, z), foot(x, y, z), 0.8);
  const one = surface(tooth, [-13, -6.5, -4.5], [13, H + 1.5, 4.5], 0.55, (p) => mixC(hex('#c4ab83'), hex('#f3efe4'), smooth(0.4, 1.8, p[1])));
  for (let r = 0; r < 4; r++) {
    const a = (r * STEP * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a), rot = (p: V3): V3 => [p[0], p[1] * co - p[2] * si, p[1] * si + p[2] * co];
    out[`shark-row-${r + 1}`] = join(...Array.from({ length: N }, (_, i) => map(one, (p) => rot([p[0] + (i - (N - 1) / 2) * (W + 0.8), p[1] + R + 3.2, p[2]]), rot)));
  }
  const half = (N * (W + 0.8)) / 2 + 2, bar: Field = (x, y, z) => smax(Math.hypot(y, z) - R - 0.4 * Math.sin(x * 0.12), Math.abs(x) - half, 2);
  const root: Field = (x, y, z) => smin(bar(x, y, z), box([-half, -34, -11], [half, -4, 9], 6)(x, y, z), 8);
  out['shark-jaw'] = surface(root, [-half - 2, -36, -18], [half + 2, 18, 18], 1.5, hex('#cfc6b4'));

  // Beaver: two upper and two lower incisors, curved, orange in front.
  const orange = hex('#c4752c'), ivory = hex('#eadfc6');
  const chisel = (Rr: number, sweep: number, w: number, d: number, x0: number): Field => (x, y, z) => {
    const r = Math.hypot(y, z + Rr), a = Math.atan2(y, z + Rr), arc = a * Rr;
    const cross = smax(Math.abs(x - x0) - w / 2, Math.abs(r - Rr) - d / 2, 1.2);
    return Math.max(cross, (0.55 * (Rr + d / 2 - r) - arc) * 0.85, arc - sweep * Rr);
  };
  const enamelFront = (Rr: number, d: number) => (p: V3): V3 => mixC(ivory, orange, smooth(Rr + d * 0.18, Rr + d * 0.3, Math.hypot(p[1], p[2] + Rr)));
  const pair = (Rr: number, sweep: number, w: number, d: number) => join(...[-1, 1].map((s) => surface(chisel(Rr, sweep, w, d, s * (w / 2 + 0.25)), [-w - 2, -3, -Rr * 1.1 - d], [w + 2, Rr + d + 2, d + 1], 0.42, enamelFront(Rr, d))));
  const upper = pair(20, 1.2, 6.2, 6), lower = map(pair(30, 1.05, 5.8, 5.6), (p) => [p[0], -p[1] + 3, p[2] - 4.4], (n) => [n[0], -n[1], n[2]], true);
  out['beaver-incisors'] = join(upper, lower);

  // Elephant: one long molar with cross ridges; the back is still rising (S25, S31).
  const EL = 230, EB = 72, EH = 120, plates = 15;
  const shell: Field = (x, y, z) => { const u = x / (EL / 2), h = EH * (0.5 - 0.2 * Math.max(0, u) ** 2), deep = EH * (0.52 - 0.24 * u * u + 0.05 * u); return smax(smax(Math.abs(z + 5 * u * u) - (EB / 2) * (1 - 0.22 * Math.abs(u) ** 3), Math.abs(x) - EL / 2, 14), Math.max(y - h, -y - deep), 10); };
  const wave = (x: number, z: number) => Math.cos(((x + 2.4 * Math.cos(z * 0.09)) / EL) * plates * 2 * Math.PI);
  const ridge: Field = (x, y, z) => shell(x, y, z) - (2.1 * wave(x, z) - 1) * mix(0.35, 1.25, smooth(20, 52, y));
  const cement = hex('#94784a'), loop = hex('#ece2ca'), core = hex('#b98f50');
  out['elephant-molar'] = surface(ridge, [-122, -72, -46], [122, 70, 44], 2.1, (p, n) => { const w = wave(p[0], p[2]), t = smooth(0.35, 0.8, n[1]) * smooth(25, 40, p[1]); return mixC(cement, w > 0.72 ? core : w > 0.05 ? loop : cement, t); });

  // Human first molar beside it, standing on its roots.
  const ys = human.p.filter((_, i) => i % 3 === 1);
  const down = Math.min(...ys);
  out['scale-adult-molar'] = map(human, (p) => [p[0], p[1] - down, p[2]]);

  // Alligator: one tooth place in a cut piece of jaw. The working tooth is hollow at its base.
  const cone = (r0: number, y0: number, y1: number, bend: number): Field => (x, y, z) => { const t = clamp((y - y0) / (y1 - y0)), r = r0 * (1 - t) ** 0.72 * (1 + 0.08 * Math.sin(Math.PI * t)) + 0.25; return Math.max((Math.hypot(x - bend * t * t, z) - r) * 0.9, y0 - y, y - y1); };
  const big = cone(5.4, -17, 16, 2.4), hollow = cone(3.9, -18, 1, 0.3), small = cone(2.5, -17.2, -7, 0.4), bud = ellipsoid([5.9, -18.6, 0], [1.5, 1.9, 1.6]);
  const shellT: Field = (x, y, z) => Math.max(big(x, y, z), -hollow(x, y, z)), behind: Field = (_x, _y, z) => z;
  const jaw = box([-15, -27, -9], [15, -1, 30], 2), sock: Field = (x, y, z) => Math.min(big(x, y, z) - 0.9, branch([[0, -17.5, 0], [5.6, -18.6, 0]], [4.4, 2.9])(x, y, z)), por = pores(2.1, 0.46);
  const croc = hex('#d9cba6'), crocCut = hex('#c2a264');
  const [wT, wB, wM] = cap([{ inside: [big], outside: [hollow], paint: crocCut }, { inside: [jaw], outside: [sock, por], paint: C.bone }, { inside: [jaw, por], outside: [sock], paint: C.marrow }], [-16, -28], [16, 17], 0.3) as [Soup, Soup, Soup];
  out['alligator-family'] = join(wT, keep(surface(shellT, [-7, -18.5, -7], [9, 17, 1], 0.36, croc), behind), surface(small, [-3.5, -18, -3.5], [4, -6, 3.5], 0.26, hex('#fbf8ee')), surface(bud, [3.6, -21.5, -2.4], [8.2, -16, 2.4], 0.26, hex('#c99a8c')));
  out['alligator-jaw'] = join(wB, wM, keep(surface((x, y, z) => Math.max(jaw(x, y, z), -sock(x, y, z)), [-17, -29, -11], [17, 1, 1], 0.6, (p) => (sock(...p) < 0.7 ? C.soft : C.bone)), behind));
  return { pieces: out, sharkStep: STEP, sharkRadius: R };
}
