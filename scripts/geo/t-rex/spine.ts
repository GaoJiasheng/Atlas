/** Vertebral column, ribs, belly ribs and hips. The centrum, perforated arch
 * and spine come from the shared kit (`dinosaur-skeleton.ts`); transverse
 * processes, joints between arches, air openings, chevrons and the fused hip
 * are added here and the lot is grown into one surface per bone. */
import { vertebra } from '../kits/dinosaur-skeleton';
import { Bone, chain, clamp, curve, ellipsoid, fromPrimitive, join, lerp, noise, place, plate, smooth, type Mesh, type P3, type Solid, type XY } from '../kits/bone-field';
import { DORSAL, NECK, SACRAL, TAIL } from './measurements';

/** Points every `n`th of a smooth mid-line by arc length, with slope (degrees) and length share. */
export function stations(path: XY[], n: number, share: (t: number) => number = () => 1) {
  const len = [0]; for (let i = 1; i < path.length; i++) len.push(len[i - 1]! + Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1]));
  const x = curve(path.map((p, i) => [len[i]!, p[0]] as XY)), y = curve(path.map((p, i) => [len[i]!, p[1]] as XY)), total = len.at(-1)!;
  const w = Array.from({ length: n }, (_, i) => share((i + .5) / n)), sum = w.reduce((a, b) => a + b, 0); let run = 0;
  return w.map(v => { const l = v / sum * total, m = run + l / 2; run += l; const a = m - .01, b = m + .01; return { x: x(m), y: y(m), angle: Math.atan2(y(a) - y(b), x(a) - x(b)) * 180 / Math.PI, length: l }; });
}
type Station = ReturnType<typeof stations>[number];
/** Kit vertebra in its own frame (x along the column, here x = forward). */
const kit = (len: number, r: number, spine: number, lean = 0): Solid[] => vertebra([0, 0, 0], len, r, spine).map(p => { const s = fromPrimitive(p); return { ...s, lo: [s.lo[0] - spine * Math.abs(lean), s.lo[1], s.lo[2]] as P3, hi: [s.hi[0] + spine * Math.abs(lean), s.hi[1], s.hi[2]] as P3, d: (x, y, z) => s.d(x + lean * Math.max(0, y - r), y, z) }; });
const pair = (f: (k: number) => Solid | Solid[]) => [f(1), f(-1)].flat();
const put = (s: Station, v: Solid[]) => v.map(q => place(q, [s.x, s.y, 0], [0, 0, s.angle]));

export function neck(tris: number): Mesh {
  const st = stations(NECK, 10, t => [.45, .75, .95, 1, 1, 1, 1, 1, 1.02, 1.05][Math.floor(t * 10)]!);
  return join(st.map((s, i) => {
    const t = i / 9, r = [.082, .098, .104, .108, .112, .114, .116, .117, .116, .112][i]!, spine = [.08, .21, .19, .18, .18, .19, .21, .24, .28, .31][i]!, l = s.length, b = new Bone(.0065, .0016, 55);
    b.add(put(s, kit(l * 1.02, r, spine, i < 2 ? .4 : .1)), .02);
    b.add(put(s, [
      chain([[.0, r * 1.5, 0], [-.01, r + spine * .7, 0], [-.02, r + spine, 0]], [r * .42, r * .44, r * .52], { flat: .80 }),
      ...pair(k => [
        chain([[.01, r * .95, r * .3 * k], [0, r * .85, r * 1.30 * k], [-.02, r * .50, r * 1.80 * k]], [r * .40, r * .34, r * .28], { flat: .6, up: [0, 1, 0] }),
        chain([[l * .1, r * 1.0, r * .6 * k], [l * .52, r * 1.30, r * .78 * k]], [r * .34, r * .28], { flat: .7, up: [0, 1, 0] }),
        chain([[-l * .1, r * 1.1, r * .55 * k], [-l * .55, r * 1.25, r * .80 * k]], [r * .33, r * .28], { flat: .7, up: [0, 1, 0] }),
        // Neck rib, lying back along the centrum.
        chain([[l * .25, -r * .45, r * .85 * k], [0, -r * .75, r * 1.25 * k], [-l * .9, -r * .75, r * 1.2 * k]], [r * .26, r * .22, r * .06]),
      ]),
    ]), .02);
    b.cut(put(s, pair(k => ellipsoid([l * .08, r * .02, r * .92 * k], [l * .13, r * .26, r * .22]))), .01);
    return b.mesh(tris / 10);
  }));
}
export const dorsals = () => stations(DORSAL, 13, t => lerp(.92, 1.06, t));
export function back(tris: number): Mesh {
  return join(dorsals().map((s, i) => {
    const t = i / 12, r = lerp(.098, .108, t), spine = [.29, .32, .34, .35, .35, .35, .35, .35, .35, .35, .36, .37, .38][i]!, l = s.length, b = new Bone(.0075, .0016, 50), w = lerp(.27, .20, smooth(.2, 1, t));
    b.add(put(s, kit(l * 1.02, r, spine, .10)), .025);
    b.add(put(s, [
      plate([[-l * .34, r * 1.35], [-l * .42 - spine * .06, r + spine * .62], [-l * .40 - spine * .08, r + spine * .97], [-l * .10 - spine * .08, r + spine * 1.03], [l * .32 - spine * .08, r + spine * .99], [l * .33 - spine * .06, r + spine * .60], [l * .28, r * 1.35]], (_, y) => .028 + .030 * smooth(r + spine * .72, r + spine, y), { round: .014 }),
      ...pair(k => [
        chain([[0, r * 1.05, r * .3 * k], [-.02, r * 1.55, w * .6 * k], [-.05, r * 1.85, w * k]], [.048, .036, .030], { flat: .55, up: [0, 1, 0] }),
        chain([[l * .1, r * 1.35, r * .3 * k], [l * .55, r * 1.45, r * .38 * k]], [.028, .024], { flat: .6, up: [0, 1, 0] }),
        chain([[-l * .1, r * 1.35, r * .3 * k], [-l * .55, r * 1.42, r * .34 * k]], [.028, .024], { flat: .6, up: [0, 1, 0] }),
      ]),
    ]), .025);
    b.cut(put(s, pair(k => ellipsoid([l * .02, r * .15, r * .90 * k], [l * .17, r * .28, r * .20]))), .01);
    return b.mesh(tris / 13);
  }));
}
/** Tail vertebrae `from`–`to` of 40; the arches fade out towards the tip. */
export function tail(from: number, to: number, tris: number): Mesh {
  const st = stations(TAIL, 40, t => lerp(1.15, .72, smooth(.35, 1, t))), weight = (i: number) => 1 - .72 * smooth(8, 32, i), sum = st.slice(from, to).reduce((a, _, i) => a + weight(i + from), 0);
  return join(st.slice(from, to).map((s, j) => {
    const i = j + from, t = i / 39, r = lerp(.100, .011, Math.pow(t, .82)), spine = .30 * Math.pow(1 - smooth(0, 27, i), .8), l = s.length, wing = .24 * (1 - smooth(0, 15, i)), ch = .33 * (1 - smooth(3, 30, i)) * (i < 1 ? 0 : 1), b = new Bone(i < 18 ? .0075 : i < 28 ? .0048 : .0034, i < 20 ? .0014 : .0006, 50), k0 = i < 20 ? .022 : .008;
    if (spine > .02) b.add(put(s, kit(l * 1.02, r, spine, .35)), k0);
    else b.add(put(s, [chain([[l * .5, 0, 0], [l * .38, 0, 0], [0, 0, 0], [-l * .38, 0, 0], [-l * .5, 0, 0]], [r * .92, r, r * .70, r, r * .92]), chain([[l * .4, r * .75, 0], [-l * .3, r * .8, 0]], r * .42)]), k0);
    if (spine > .05) b.add(put(s, [plate([[-l * .30, r * 1.3], [-l * .30 - spine * .36, r + spine * .97], [l * .12 - spine * .36, r + spine * 1.02], [l * .26 - spine * .2, r + spine * .55], [l * .24, r * 1.3]], (_, y) => .020 + .018 * smooth(r + spine * .7, r + spine, y), { round: .010 })]), k0);
    b.add(put(s, pair(k => [
      ...(wing > .012 ? [chain([[0, r * .55, r * .5 * k], [-.02, r * .6, (r + wing * .6) * k], [-.05, r * .55, (r + wing) * k]], [.034, .028, .020].map(v => v * (1 - .5 * t)), { flat: .5, up: [0, 1, 0] })] : []),
      chain([[l * .1, r * 1.15, r * .34 * k], [l * (i > 14 ? .95 : .62), r * 1.2, r * .42 * k]], [r * .22, r * .15]),
      chain([[-l * .1, r * 1.15, r * .30 * k], [-l * .6, r * 1.2, r * .34 * k]], [r * .22, r * .15]),
    ])), k0);
    if (ch > .012) b.add(put(s, [...pair(k => chain([[-l * .52, -r * .88, r * .40 * k], [-l * .56, -r * 1.3 - ch * .10, r * .22 * k], [-l * .60 - ch * .10, -r - ch * .4, 0]], [r * .24, r * .20, r * .22])), chain([[-l * .60 - ch * .10, -r - ch * .4, 0], [-l * .66 - ch * .36, -r - ch, 0]], [r * .26, i > 14 ? r * .32 : r * .30], { flat: .7 })]), .010);
    return b.mesh(tris * weight(i) / sum);
  }));
}

/** Thirteen pairs of ribs on the dorsals, then the belly ribs. */
export function ribs(tris: number): Mesh {
  const W = [.36, .47, .57, .645, .69, .715, .72, .705, .67, .61, .53, .43, .32], D = [.98, 1.17, 1.30, 1.37, 1.39, 1.36, 1.29, 1.18, 1.03, .85, .66, .48, .32];
  const out: Mesh[] = [];
  dorsals().forEach((s, i) => { for (const k of [1, -1]) {
    const w = W[i]!, d = D[i]!, y = s.y, x = s.x, back = .10 + .20 * smooth(0, 9, i) * d, r = i < 1 ? .024 : i < 9 ? .029 : .021;
    const b = new Bone(.0062, .0008, 40);
    b.add([
      chain([[x - .01, y + .02, .095 * k], [x - .03, y + .09, w * .42 * k], [x - .05, y + .06, w * .66 * k], [x - .05 - back * .2, y - d * .18, w * .93 * k], [x - .05 - back * .5, y - d * .45, w * k], [x - .05 - back * .85, y - d * .75, w * .88 * k], [x - .05 - back, y - d, w * .56 * k]], [r * .85, r * .85, r * 1.30, r * 1.22, r * 1.12, r * 1.0, r * .95], { flat: .50, up: [.25, .2, k], n: 30 }),
      chain([[x - .045, y + .175, w * .36 * k], [x - .045, y + .09, w * .55 * k]], [r * .8, r]),
    ], .02);
    out.push(b.mesh(tris * .72 / 26));
  } });
  const belly = curve([[.72, 1.80], [1.1, 1.69], [1.6, 1.655], [2.05, 1.72], [2.42, 1.84]]);
  for (let i = 0; i < 15; i++) {
    const x = 2.38 - i * .115, y = belly(x), w = .16 + .34 * Math.sin(Math.PI * clamp((i + 2) / 18, 0, 1)), b = new Bone(.0058, .001, 60);
    b.add([1, -1].flatMap(k => [chain([[x + .05, y - .004, -.05 * k], [x + .02, y, w * .25 * k], [x - .05, y + .035, w * .68 * k]], [.009, .012, .005]), chain([[x - .005, y + .012, w * .42 * k], [x - .07, y + .06, w * .85 * k], [x - .15, y + .16, w * 1.02 * k]], [.004, .010, .004])]), .008);
    out.push(b.mesh(tris * .28 / 15));
  }
  return join(out);
}

/** Ilium, pubis with its boot, ischium, and the five fused hip vertebrae. */
export function hips(tris: number): Mesh {
  const b = new Bone(.0098, .0022, 30);
  stations(SACRAL, 5).forEach(s => {
    b.add(put(s, kit(s.length * 1.1, .098, .33)), .03);
    b.add(pair(k => chain([[s.x, s.y + .02, .06 * k], [s.x, s.y + .05, .24 * k]], [.055, .06], { flat: 1.4, up: [0, 1, 0] })), .03);
  });
  const blade: XY[] = [[.76, 3.34], [.80, 3.50], [.68, 3.64], [.42, 3.705], [.05, 3.72], [-.34, 3.665], [-.60, 3.51], [-.71, 3.34], [-.68, 3.24], [-.50, 3.21], [-.30, 3.16], [-.22, 2.98], [-.10, 3.12], [.12, 3.14], [.20, 2.92], [.32, 3.02], [.42, 3.20], [.60, 3.22], [.68, 3.14]];
  b.add(pair(k => ({
    ...place(plate(blade, (x, y) => .045 + .055 * smooth(3.45, 3.12, y) * smooth(.55, .1, Math.abs(x)), { mid: (x, y) => .285 + .06 * smooth(3.3, 3.75, y) * -1 + .05 * x * x + .030 * Math.exp(-(((x - .06) / .05) ** 2)) * smooth(3.15, 3.35, y), round: .03 }), [0, 0, 0]),
  })).map((s, i) => i ? { d: (x: number, y: number, z: number) => s.d(x, y, -z), lo: [s.lo[0], s.lo[1], -s.hi[2]] as P3, hi: [s.hi[0], s.hi[1], -s.lo[2]] as P3 } : s), .02);
  b.add(pair(k => [
    chain([[.24, 2.99, .285 * k], [.30, 2.70, .235 * k], [.38, 2.25, .10 * k], [.44, 1.90, .045 * k]], [.080, .055, .046, .050], { flat: .8 }),
    chain([[-.20, 3.02, .285 * k], [-.32, 2.78, .20 * k], [-.58, 2.42, .075 * k], [-.86, 2.10, .028 * k], [-.98, 1.98, .024 * k]], [.072, .048, .036, .030, .030], { flat: .7 }),
    chain([[-.15, 2.96, .27 * k], [.02, 2.86, .255 * k], [.19, 2.94, .27 * k]], [.03, .028, .03], { flat: .8 }),
  ]), .045);
  b.add([chain([[.36, 2.35, 0], [.42, 1.95, 0]], [.02, .03], { flat: 4 }), chain([[.10, 1.80, 0], [.30, 1.765, 0], [.52, 1.775, 0], [.78, 1.835, 0]], [.040, .075, .080, .045], { flat: .75, n: 20 })], .05);
  // Hip socket, open right through.
  b.cut({ d: (x, y) => Math.hypot(x, y - 3.0) - .112, lo: [-.12, 2.88, -.5], hi: [.12, 3.12, .5] }, .012);
  // Shallow hollows and fan-shaped scars on the outer face, where the hip muscles were attached.
  for (const k of [1, -1]) { b.cut([ellipsoid([.42, 3.46, .352 * k], [.24, .15, .050]), ellipsoid([-.36, 3.45, .352 * k], [.24, .14, .050])], .05); for (let i = 0; i < 17; i++) { const a = -1.25 + i * .155, x = .05 + Math.sin(a) * .62, y = 3.18 + Math.cos(a) * .47; b.cut(chain([[lerp(.05, x, .72), lerp(3.18, y, .72), .318 * k], [x, y, .314 * k]], [.004, .011]), .012); } }
  return b.mesh(tris, p => .96 + .05 * noise(p[0] * 14, p[1] * 3, 1));
}
