/** Limb bones. Each leg segment is modelled in its own frame (joint at the
 * origin, next joint straight down at −length, x forward, z outward) so that
 * the standing pose and the four step poses are rigid moves of the same bone. */
import { Bone, bounds, chain, ellipsoid, join, lerp, noise, place, plate, smooth, type Mesh, type P3, type XY } from '../kits/bone-field';
import { M } from './measurements';

/** Femur: head turned inward, crest-like processes in front, two condyles behind the knee. */
export function femur(tris: number): Mesh {
  const F = M.femur - .09, b = new Bone(.0088, .0022, 34);
  b.add([
    chain([[0, .015, .10], [-.012, -.14, .115], [.028, -.42, .115], [.045, -.68, .11], [.020, -.98, .10], [-.004, -F + .13, .10], [.0, -F + .075, .10]], [.100, .106, .094, .088, .094, .114, .100], { flat: .92, n: 26 }),
    chain([[.0, .012, .085], [-.002, .028, .02], [0, .018, -.055]], [.092, .082, .094]),
    ellipsoid([0, .016, -.055], [.092, .094, .088]),
    chain([[-.02, .03, .16], [-.03, -.10, .175]], [.075, .06], { flat: .7 }), // greater trochanter
    chain([[.075, -.02, .15], [.085, -.10, .15], [.055, -.24, .14]], [.040, .050, .030], { flat: .55 }), // lesser trochanter
    chain([[-.055, -.36, .075], [-.075, -.46, .07], [-.055, -.58, .075]], [.022, .034, .018], { flat: .6 }), // fourth trochanter: tail-muscle attachment
    chain([[-.045, -F + .13, .035], [-.075, -F + .062, .03], [.02, -F + .050, .038], [.075, -F + .10, .045]], [.055, .064, .052, .040]),
    chain([[-.045, -F + .13, .165], [-.075, -F + .062, .172], [.02, -F + .050, .162], [.075, -F + .10, .155]], [.055, .064, .052, .040]),
  ], .045);
  b.cut([chain([[.115, -F + .16, .10], [.11, -F + .05, .10]], .026), chain([[-.13, -F + .11, .10], [-.10, -F - .01, .10]], .028)], .03);
  return fit(center(b.mesh(tris, p => 1 - .05 * noise(p[0] * 8, p[1] * 30, p[2] * 40)), 0, -.10), M.femur);
}
const center = (m: Mesh, x: number, z: number): Mesh => { for (let i = 0; i < m.position.length; i += 3) { m.position[i]! += x; m.position[i + 2]! += z; } return m; };
/** Tibia with its front crest, the thin fibula outside it, and the ankle roller. */
export function shank(tris: number): Mesh {
  const T = M.shank, b = new Bone(.0082, .0020, 36);
  b.add([
    chain([[-.02, -.055, 0], [-.015, -.13, 0], [.004, -.32, 0], [.012, -.62, 0], [.004, -.92, 0], [0, -T + .16, 0], [0, -T + .085, 0]], [.112, .104, .080, .071, .072, .092, .100], { flat: 1.05, n: 26 }),
    ellipsoid([-.045, -.050, -.055], [.100, .056, .066]), ellipsoid([-.040, -.050, .055], [.095, .054, .060]),
    chain([[.075, -.050, .010], [.125, -.080, .022], [.100, -.20, .018], [.050, -.33, .008]], [.045, .048, .040, .020], { flat: .6 }), // cnemial crest
    chain([[.010, -T + .045, -.095], [.022, -T + .058, 0], [.010, -T + .045, .095]], [.066, .055, .066]), // ankle roller
    place(plate([[-.075, 0], [-.05, .13], [.0, .20], [.045, .12], [.07, 0]], .024), [.075, -T + .075, 0], [0, 90, 0]), // ascending process
  ], .035);
  const f = new Bone(.0064, .0014, 50);
  f.add([chain([[-.020, -.050, .142], [-.010, -.13, .140], [.028, -.30, .122], [.034, -.60, .112], [.030, -.92, .104], [.028, -T + .13, .102]], [.062, .046, .025, .020, .018, .024], { flat: .62, n: 22 })], .02);
  return fit(join([b.mesh(tris * .78, p => 1 - .05 * noise(p[0] * 8, p[1] * 30, p[2] * 40)), f.mesh(tris * .22)]), M.shank);
}
/** Three long foot bones, the middle one pinched at the top, plus the first toe's splint. */
export function metatarsus(tris: number): Mesh {
  const T = M.metatarsus;
  const bones: [P3[], number[]][] = [
    [[[.0, -.045, -.062], [-.004, -.12, -.060], [.004, -.38, -.070], [.008, -.60, -.098], [.004, -T + .050, -.122], [.004, -T + .040, -.124]], [.060, .055, .044, .046, .060, .050]],
    [[[-.018, -.055, .004], [-.010, -.16, .003], [.016, -.38, 0], [.020, -.58, 0], [.012, -T + .020, 0], [.012, -T + .012, 0]], [.026, .020, .038, .054, .068, .056]],
    [[[.0, -.045, .068], [-.002, -.12, .064], [.002, -.38, .070], [.004, -.60, .100], [0, -T + .070, .124], [0, -T + .060, .125]], [.058, .053, .043, .044, .057, .047]],
  ];
  const out = bones.map(([p, r], i) => { const e = p.at(-1)!, b = new Bone(.0066, .0016, 45); b.add([chain(p, r, { flat: .95, n: 22 }), ellipsoid([e[0] - .008, e[1], e[2]], [.066, .055, .050])], .02); b.cut(chain([[e[0] - .085, e[1] + .02, e[2]], [e[0] - .07, e[1] - .05, e[2]]], .014), .012); if (i !== 1) b.cut([1, -1].map(k => ellipsoid([e[0] + .004, e[1] + .006, e[2] + .058 * k], [.020, .020, .014])), .008); return b.mesh(tris * .28); });
  const h = new Bone(.0052, .001, 60); h.add([chain([[-.055, -T + .30, -.075], [-.075, -T + .20, -.095], [-.082, -T + .155, -.105]], [.010, .024, .026], { flat: .7 })], .01);
  out.push(h.mesh(tris * .08));
  return fit(join(out), M.metatarsus);
}
/** Toe bones and claws, joint of the middle toe at the origin; the ground is `sole` below it. */
export const SOLE = .135;
export function toes(tris: number): Mesh {
  const out: Mesh[] = [];
  const phalanx = (a: P3, c: P3, r0: number, r1: number, share: number) => {
    const b = new Bone(.0056, .0012, 60), d = c.map((v, i) => v - a[i]!) as P3, at = (t: number, up = 0): P3 => [a[0] + d[0] * t, a[1] + d[1] * t + up, a[2] + d[2] * t], l = Math.hypot(...d), side: P3 = [-d[2] / l, 0, d[0] / l];
    b.add([chain([at(.10), at(.28, .004), at(.55, .006), at(.88, .002)], [r0 * 1.02, r0 * .86, r1 * .84, r1 * .92], { flat: .92, up: [0, 1, 0] }), ...[1, -1].map(k => ellipsoid(at(.90).map((v, i) => v + side[i]! * r1 * .42 * k) as P3, [r1 * .86, r1 * .94, r1 * .70]))], .012);
    b.cut([1, -1].map(k => ellipsoid(at(.90, .004).map((v, i) => v + side[i]! * r1 * 1.12 * k) as P3, [r1 * .34, r1 * .34, r1 * .26])), .006);
    out.push(b.mesh(tris * share));
  };
  const claw = (a: P3, dir: P3, len: number, r: number, share: number) => {
    const b = new Bone(.0046, .0008, 70), p = (t: number, y: number): P3 => [a[0] + dir[0] * len * t, a[1] + y * len, a[2] + dir[2] * len * t];
    b.add([chain([p(.04, 0), p(.25, .02), p(.55, -.02), p(.82, -.13), p(1, -.25)], [r, r * .92, r * .66, r * .34, r * .06], { flat: 1.12, up: [0, 1, 0], n: 16 }), ellipsoid(p(.10, -.12), [r * .7, r * .5, r * .7])], .012);
    b.cut([1, -1].map(k => chain([[p(.2, 0)[0] - dir[2] * r * 1.0 * k, a[1], p(.2, 0)[2] + dir[0] * r * 1.0 * k], [p(.75, -.09)[0] - dir[2] * r * .55 * k, a[1] - .09 * len, p(.75, -.09)[2] + dir[0] * r * .55 * k]], r * .13)), .004);
    out.push(b.mesh(tris * share, () => .80));
  };
  const run = (start: P3, yaw: number, lens: number[], ys: number[], r0: number, r1: number, clawLen: number, share: number) => {
    const c = Math.cos(yaw), s = Math.sin(yaw); let a = start; const n = lens.length;
    lens.forEach((l, i) => { const e: P3 = [a[0] + c * l, ys[i]!, a[2] + s * l]; phalanx(a, e, lerp(r0, r1, i / n), lerp(r0, r1, (i + 1) / n), share / (n + .7)); a = e; });
    claw([a[0] + c * .015, a[1], a[2] + s * .015], [c, 0, s], clawLen, r1 * 1.02, share * .7 / (n + .7));
  };
  run([.045, -.012, .0], 0, [.205, .150, .120], [-.040, -.072, -.088], .068, .051, .170, .36); // III
  run([.035, .008, -.126], -.24, [.200, .135], [-.040, -.082], .062, .048, .170, .27); // II
  run([.030, -.010, .128], .27, [.160, .115, .085, .065], [-.040, -.068, -.084, -.092], .058, .044, .150, .29); // IV
  // First toe: small, on the inner side, off the ground.
  phalanx([-.070, .125, -.108], [-.055, .060, -.150], .024, .020, .03); claw([-.053, .050, -.153], [.55, 0, -.35], .085, .021, .03);
  return join(out);
}

/** Right shoulder: long blade over the ribs, coracoid, and the wishbone. */
export function shoulder(tris: number): Mesh {
  const b = new Bone(.0066, .0016, 50);
  const outline: XY[] = [[-.02, -.055], [.03, -.150], [.13, -.170], [.20, -.080], [.20, .040], [.150, .135], [.06, .165], [-.02, .110], [-.16, .058], [-.50, .040], [-.78, .052], [-.96, .090], [-1.045, .075], [-1.07, 0], [-1.045, -.065], [-.94, -.075], [-.76, -.045], [-.50, -.038], [-.20, -.050]];
  // Local x runs down the blade towards the coracoid; the plate bows over the ribs.
  b.add(plate(outline, x => lerp(.026, .040, smooth(-.4, .05, x)), { mid: x => -.10 * smooth(-.35, .25, x) - .055 * smooth(-.5, -1.08, x), round: .012 }), 0);
  b.add([ellipsoid([.0, -.055, -.055], [.075, .055, .052]), chain([[-.02, .07, -.045], [.08, .10, -.075]], [.020, .024])], .035);
  b.cut([ellipsoid([.0, -.112, -.035], [.062, .042, .060]), ellipsoid([.105, .010, -.09], [.013, .013, .06])], .012);
  const m = b.mesh(tris * .8, p => 1 - .05 * noise(p[0] * 20, p[1] * 5, 2));
  return m;
}
export function wishbone(tris: number, a: P3, low: P3): Mesh {
  const b = new Bone(.0050, .001, 60); b.add(chain([a, [lerp(a[0], low[0], .5), lerp(a[1], low[1], .55), a[2] * .62], low, [lerp(a[0], low[0], .5), lerp(a[1], low[1], .55), -a[2] * .62], [a[0], a[1], -a[2]]], [.010, .017, .022, .017, .010], { flat: .75, up: [1, 0, 0], n: 26 }), 0); return b.mesh(tris);
}
/** Upper arm bone between two world points; `out` = +1 on the right side. */
export function upperArm(a: P3, c: P3, tris: number): Mesh {
  const b = new Bone(.0040, .0010, 70), at = (t: number, x = 0, z = 0): P3 => [lerp(a[0], c[0], t) + x, lerp(a[1], c[1], t), lerp(a[2], c[2], t) + z];
  b.add([chain([at(.05), at(.16), at(.42), at(.70), at(.94)], [.040, .034, .024, .025, .033], { flat: 1.1 }), ellipsoid(at(.06), [.040, .032, .046]), chain([at(.13, .025), at(.30, .038), at(.46, .018)], [.016, .021, .012], { flat: .6 }), ellipsoid(at(.955, 0, -.022), [.027, .021, .022]), ellipsoid(at(.955, .003, .020), [.028, .021, .022])], .016);
  b.cut(chain([at(1.0, -.03, 0), at(.90, -.03, 0)], .011), .012);
  return b.mesh(tris);
}
export function forearm(a: P3, c: P3, tris: number): Mesh {
  const at = (t: number, x = 0, y = 0, z = 0): P3 => [lerp(a[0], c[0], t) + x, lerp(a[1], c[1], t) + y, lerp(a[2], c[2], t) + z];
  const u = new Bone(.0036, .0008, 80); u.add([chain([at(-.13, -.012, .010, .012), at(.06, -.004, 0, .013), at(.45, -.006, -.004, .016), at(.95, -.004, -.004, .015)], [.018, .024, .015, .018], { flat: .85 })], .01);
  const r = new Bone(.0036, .0008, 80); r.add([chain([at(.06, .018, .010, -.016), at(.20, .018, .012, -.017), at(.55, .018, .014, -.018), at(.95, .006, .008, -.017)], [.021, .015, .012, .019])], .01);
  return join([u.mesh(tris * .55), r.mesh(tris * .45)]);
}
/** Two clawed fingers; the hidden splint of a third stays part of the palm. */
export function hand(w: P3, tris: number): Mesh {
  const out: Mesh[] = [], finger = (off: P3, len: number, dir: P3, share: number) => {
    const n = [.42, .72, 1], a: P3 = [w[0] + off[0], w[1] + off[1], w[2] + off[2]], bend = (t: number): P3 => [a[0] + dir[0] * len * t, a[1] + dir[1] * len * t - .05 * len * t * t, a[2] + dir[2] * len * t];
    let s = 0; n.slice(0, 2).forEach((e, i) => { const b = new Bone(.0030, .0007, 90), r = i ? .0135 : .0160; b.add([chain([bend(s + .02), bend((s + e) / 2), bend(e - .02)], [r, r * .72, r * .95])], 0); out.push(b.mesh(share * .32)); s = e; });
    const b = new Bone(.0028, .0006, 90), p = bend(.735), l = len * .30; b.add(chain([p, [p[0] + l * .45, p[1] - l * .22, p[2]], [p[0] + l * .80, p[1] - l * .68, p[2]], [p[0] + l * .82, p[1] - l * 1.02, p[2]]], [.0165, .0140, .0075, .0015], { flat: 1.25, up: [0, 1, 0], n: 14 }), 0); out.push(b.mesh(share * .36, () => .8));
  };
  finger([.008, .004, -.020], M.digitOne, [.80, -.58, -.12], tris * .42); finger([.004, -.002, .016], M.digitTwo, [.74, -.66, .08], tris * .46);
  const c = new Bone(.0032, .0007, 90); c.add([ellipsoid([w[0], w[1], w[2] - .012], [.018, .014, .016]), ellipsoid([w[0] - .002, w[1] - .004, w[2] + .014], [.016, .014, .015]), chain([[w[0] + .002, w[1] - .008, w[2] + .032], [w[0] + .055, w[1] - .058, w[2] + .034]], [.008, .004])], .006); out.push(c.mesh(tris * .12));
  return join(out);
}
/** Scale a segment along its shaft (about its upper joint) so that its overall length is exactly `length`. */
export function fit(m: Mesh, length: number): Mesh { const b = bounds(m), k = length / (b.max[1] - b.min[1]); for (let i = 1; i < m.position.length; i += 3) m.position[i]! *= k; return m; }
