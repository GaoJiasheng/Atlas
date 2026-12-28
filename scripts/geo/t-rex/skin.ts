/** Inferred soft tissue: the outline laid over the skeleton, the eye, the main
 * tail muscle, the brain cavity cast and the hatchling. None of this is a
 * fossil; every caption and part text that shows it says so. */
import { Bone, chain, clamp, curve, ellipsoid, join, lerp, noise, place, smax, smooth, type Mesh, type P3, type Solid, type XY } from '../kits/bone-field';
import { bottom, halfWidth, L, top } from './skull';
import { REST, LEG_Z } from './pose';
import { ELBOW, GLENOID, SKULL_AT, skullPoint, WRIST } from './skeleton';
import { M, SKULL_PITCH, TAIL_TIP } from './measurements';

/** Body tube with separate top, bottom and width curves along x. */
function tube(x0: number, x1: number, t: XY[], b: XY[], w: XY[], drop = .0): Solid {
  const T = curve(t), B = curve(b), W = curve(w);
  return { d: (x, y, z) => { const a = T(x), c = B(x), h = (a - c) / 2, m = c + h * (1 - drop), v = (y - m) / (y > m ? a - m : m - c), u = z / W(x), e = Math.sqrt(u * u + v * v), g = Math.sqrt((u / W(x)) ** 2 + (v / h) ** 2); const d = e < 1e-5 ? -Math.min(W(x), h) : e * (e - 1) / Math.max(g, 1e-6); return Math.max(d, x - x1, x0 - x); }, lo: [x0, Math.min(...b.map(q => q[1])), -Math.max(...w.map(q => q[1]))], hi: [x1, Math.max(...t.map(q => q[1])), Math.max(...w.map(q => q[1]))] };
}
const X = (s: number) => (1 - s) * L;
export const EYE: P3 = [X(.580), .262 * L, .187 * L];
export const EYE_RADIUS = .062;
export const NOSTRIL: P3 = [X(.075), .150 * L, .080 * L];
const lipLine = curve([[.0, -.030], [.10, -.040], [.25, -.062], [.42, -.052], [.55, -.020], [.63, .004]]);
/** Head with the mouth shut, in skull space. */
function head(): Solid {
  const chin = curve([[0, -.150], [.05, -.200], [.15, -.232], [.28, -.246], [.42, -.262], [.55, -.290], [.67, -.312], [.78, -.310], [.9, -.29], [1.1, -.28]]);
  const wide = curve([[0, .055], [.03, .100], [.1, .126], [.2, .142], [.3, .158], [.4, .182], [.5, .222], [.6, .285], [.7, .342], [.8, .366], [.9, .362], [1.1, .30]]);
  return {
    d: (x, y, z) => { const s = 1 - x / L, Y = y / L, yt = top(clamp(s, 0, .86)) + .020, yb = chin(s), v = (Y - bottom(clamp(s, 0, 1))) / (yt - bottom(clamp(s, 0, 1)));
      const jaw = wide(s) * (1 - .20 * clamp((bottom(clamp(s, 0, 1)) - Y) / .26, 0, 1) ** 1.6), face = halfWidth(clamp(s, 0, .95), clamp(v, 0, 1)) + lerp(.020, .032, smooth(.45, .62, s));
      const w = lerp(jaw, face, smooth(-.045, .045, Y - bottom(clamp(s, 0, 1))));
      let d = smax(Math.abs(z) - w * L, Math.max(y - yt * L, yb * L - y), .11);
      d = smax(d, x - (L + .018) + .24 * Math.max(0, -Y - .03) * L, .09);
      // Closed lips: a crease that follows the skin, no teeth on show.
      d += .017 * Math.exp(-(((Y - lipLine(s)) / .0125) ** 2)) * smooth(.62, .55, s);
      return smax(d, -x - .06, .26); }, lo: [-.16, -.33 * L, -.37 * L], hi: [L + .02, .42 * L, .37 * L],
  };
}
/** Thick neck; loose skin gathers in shallow folds under the head and at the bend. */
const NECK_SKIN = (): Solid => {
  const s = chain([[2.45, 2.92, 0], [2.90, 3.02, 0], [3.25, 3.28, 0], [3.52, 3.58, 0], [3.76, 3.79, 0], [4.02, 3.885, 0], [4.34, 3.80, 0]], [.66, .60, .515, .465, .440, .425, .40], { flat: .86, up: [0, 0, 1] });
  return { ...s, d: (x, y, z) => { const a = x * .55 + y * .83, u = Math.abs(z), w = smooth(2.9, 3.3, x) * smooth(4.35, 4.05, x) * smooth(3.95, 3.45, y - (x - 3.5) * .5); return s.d(x, y, z) + w * .0075 * (1 + Math.sin(a * 41 + 5 * noise(x * 3, y * 3, u * 4))) * (.55 + .45 * noise(x * 5 + 3, y * 5, u * 5)); } };
};
export function skin(tris: number): Mesh {
  const b = new Bone(.0140, .0050, 11, .18);
  // Tail, trunk and the root of the neck in one tube; the thighs and shoulders swell out of it.
  b.add(tube(TAIL_TIP - .05, 3.30,
    [[TAIL_TIP - .05, 3.262], [-5.6, 3.165], [-4.2, 3.17], [-2.8, 3.35], [-1.6, 3.62], [-.7, 3.79], [0, 3.86], [.7, 3.88], [1.4, 3.84], [2.1, 3.75], [2.7, 3.68], [3.05, 3.62], [3.30, 3.36]],
    [[TAIL_TIP - .05, 3.226], [-5.6, 3.02], [-4.2, 2.80], [-3, 2.56], [-2.1, 2.36], [-1.5, 2.20], [-1.0, 1.90], [-.5, 1.83], [0, 1.72], [.4, 1.635], [.9, 1.575], [1.5, 1.50], [2.0, 1.495], [2.45, 1.73], [2.85, 2.06], [3.15, 2.58], [3.30, 3.0]],
    [[TAIL_TIP - .05, .018], [-5.6, .075], [-4.2, .165], [-3, .275], [-2, .38], [-1.2, .45], [-.4, .44], [.2, .42], [.5, .47], [.72, .59], [.95, .715], [1.2, .78], [1.6, .81], [2.0, .775], [2.45, .66], [2.9, .47], [3.30, .20]], .06), 0);
  b.add(NECK_SKIN(), .30);
  b.add(place(head(), SKULL_AT, [0, 0, SKULL_PITCH]), .20);
  for (const [leg, k] of [[REST.right, 1], [REST.left, -1]] as const) {
    const q = (p: P3, x: number, y: number, z = 0): P3 => [p[0] + x, p[1] + y, p[2] + z * k], mix = (a: P3, c: P3, t: number): P3 => a.map((v, i) => lerp(v, c[i]!, t)) as P3;
    // Thigh: one broad mass from the crest of the hip to the knee, with a front and a rear edge; the flank dips in front of it.
    b.add(chain([q(leg.hip, .0, .26, -.02), q(leg.hip, .0, -.10, .025), q(mix(leg.hip, leg.knee, .52), -.03, 0, .035), q(mix(leg.hip, leg.knee, .95), -.02, 0, .005)], [.44, .57, .47, .275], { flat: .60 }), .17);
    b.add(chain([[.78, 3.45, .25 * k], [.44, 3.645, .25 * k], [.05, 3.665, .25 * k], [-.34, 3.61, .25 * k], [-.68, 3.40, .24 * k]], [.10, .125, .13, .125, .10]), .16);
    b.cut(chain([[.78, 3.10, .80 * k], [.76, 2.70, .845 * k], [.74, 2.25, .83 * k]], [.07, .115, .10]), .20);
    b.add(chain([q(leg.knee, .0, .03), q(mix(leg.knee, leg.ankle, .22), -.070, 0, .025), q(mix(leg.knee, leg.ankle, .55), -.035, 0, .018), q(leg.ankle, -.010, .02, .005)], [.240, .300, .215, .146], { flat: .82 }), .11);
    b.add(chain([q(leg.ankle, -.005, 0), q(mix(leg.ankle, leg.ball, .5), -.012, 0), q(leg.ball, .0, -.005)], [.144, .136, .146], { flat: 1.18 }), .06);
    b.add(ellipsoid(q(leg.ankle, .002, .012), [.150, .140, .188]), .05); b.add(ellipsoid(q(leg.ball, -.01, .0), [.155, .140, .235]), .05); b.add(ellipsoid(q(leg.knee, .05, -.02), [.17, .20, .190]), .10);
    for (const [yaw, z, len] of [[0, 0, .515], [-.24, -.126, .378], [.27, .128, .468]] as const) b.add(chain([q(leg.ball, -.02, -.010, z * .6), q(leg.ball, len * .45 * Math.cos(yaw), -.052, z + len * .45 * Math.sin(yaw)), q(leg.ball, len * .85 * Math.cos(yaw), -.074, z + len * .85 * Math.sin(yaw)), q(leg.ball, len * Math.cos(yaw), -.080, z + len * Math.sin(yaw))], [.104, .094, .077, .058], { flat: 1.06 }), .035);
    const arm = (p: P3): P3 => [p[0], p[1], Math.abs(p[2]) * k];
    b.add(chain([q(GLENOID, -.62, .60, -.06), q(GLENOID, -.16, .20, .02), q(GLENOID, .0, -.02, .03)].map(arm), [.14, .27, .185]), .20);
    b.add(chain([q(GLENOID, -.03, .06, .02), q(mix(GLENOID, ELBOW, .5), 0, 0, .02), q(ELBOW, 0, 0)].map(arm), [.205, .160, .094]), .10);
    const e: P3 = [ELBOW[0], ELBOW[1], ELBOW[2] * k], w: P3 = [WRIST[0], WRIST[1], WRIST[2] * k];
    b.add(chain([e, w], [.086, .054]), .03);
    b.add([chain([w, [w[0] + .070, w[1] - .052, w[2] - .030 * k], [w[0] + .130, w[1] - .102, w[2] - .038 * k]], [.043, .031, .022]), chain([w, [w[0] + .072, w[1] - .066, w[2] + .022 * k], [w[0] + .134, w[1] - .128, w[2] + .028 * k]], [.043, .032, .023])], .018);
  }
  const at = (p: P3, k: number): P3 => { const q = skullPoint(p); return [q[0], q[1], q[2] * k]; };
  b.add(ellipsoid(at([X(.035), -.125 * L, 0], 1), [.075, .080, .085]), .06);
  for (const k of [1, -1]) {
    b.add(chain([[X(.50), .345 * L, .135 * L], [X(.57), .352 * L, .165 * L], [X(.66), .330 * L, .190 * L]].map(p => at(p as P3, k)), [.046, .056, .040]), .07);
    b.add(ellipsoid(at([X(.950), -.070 * L, .265 * L], k), [.10, .095, .115]), .10);
    b.cut(chain([[EYE[0], EYE[1], EYE[2] + .02], [EYE[0], EYE[1], EYE[2] + .2]].map(p => at(p as P3, k)), .043), .022);
    b.cut(place(ellipsoid([0, 0, 0], [.030, .017, .03]), at([NOSTRIL[0], NOSTRIL[1], .103 * L], k), [0, 0, 25]), .016);
    b.cut(ellipsoid(at([X(.955), .15 * L, .365 * L], k), [.020, .032, .055]), .02);
  }
  return b.mesh(tris, p => 1 + .03 * noise(p[0] * 2.2, p[1] * 2.2, p[2] * 2.2));
}
export function eye(tris: number, k: 1 | -1): Mesh { const q = skullPoint(EYE), b = new Bone(.0045); b.add(ellipsoid([q[0], q[1], q[2] * k], [EYE_RADIUS, EYE_RADIUS, EYE_RADIUS]), 0); return b.mesh(tris); }
/** Main tail muscle: from the sides of the first tail vertebrae to the crest behind the thigh bone. */
export function tailMuscle(tris: number, k: 1 | -1): Mesh {
  const leg = k > 0 ? REST.right : REST.left, end: P3 = [lerp(leg.hip[0], leg.knee[0], .36) - .075, lerp(leg.hip[1], leg.knee[1], .36), LEG_Z * k - .02 * k], b = new Bone(.012, .002, 26);
  b.add(chain([[-3.35, 2.86, .075 * k], [-2.4, 2.80, .155 * k], [-1.5, 2.76, .215 * k], [-.8, 2.74, .255 * k], [-.32, 2.70, .315 * k], end], [.030, .115, .175, .180, .115, .040], { flat: .80, n: 30 }), 0);
  return b.mesh(tris, p => .92 + .10 * noise(p[1] * 30, p[2] * 30, p[0] * 1.6));
}
/** Cast of the space for the brain (simplified): smell bulbs in front, inner-ear loops at the sides. */
export function brainCavity(tris: number): Mesh {
  const b = new Bone(.0032, .0006, 60), p = (s: number, y: number, z: number): P3 => [X(s), y * L, z * L];
  b.add([
    chain([p(.985, .214, 0), p(.955, .222, 0), p(.925, .245, 0), p(.895, .268, 0), p(.865, .275, 0), p(.835, .268, 0), p(.805, .262, 0), p(.775, .262, 0)], [.020, .024, .030, .038, .042, .032, .017, .018], { flat: 1.05, n: 30 }),
    ...[1, -1].flatMap(k => [ellipsoid(p(.862, .270, .022 * k), [.034, .028, .026]), ellipsoid(p(.752, .264, .013 * k), [.034, .018, .016]), chain([p(.875, .235, 0), p(.868, .222, 0)], [.014, .012])]),
  ], .014);
  const ring = (c: P3, r: number, u: P3, v: P3): Solid => chain(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI * 2; return c.map((q, j) => q + r * (Math.cos(a) * u[j]! + Math.sin(a) * v[j]!)) as P3; }), .0036, { n: 26 });
  for (const k of [1, -1]) { const c = p(.915, .232, .046 * k); b.add([ring([c[0] + .010, c[1] + .012, c[2]], .017, [.8, 0, .6 * k], [0, 1, 0]), ring([c[0] - .012, c[1] + .010, c[2]], .015, [-.7, 0, .7 * k], [0, 1, 0]), ring(c, .014, [1, 0, 0], [0, 0, 1]), chain([[c[0], c[1], c[2] - .004 * k], [c[0] + .004, c[1] - .030, c[2]]], [.007, .004]), chain([p(.915, .238, .02 * k), c], .005)], .004); }
  const m = b.mesh(tris), c = Math.cos(SKULL_PITCH * Math.PI / 180), s = Math.sin(SKULL_PITCH * Math.PI / 180);
  for (let i = 0; i < m.position.length; i += 3) { const [x, y] = [m.position[i]!, m.position[i + 1]!], [a, e] = [m.normal[i]!, m.normal[i + 1]!]; m.position[i] = x * c - y * s + SKULL_AT[0]; m.position[i + 1] = x * s + y * c + SKULL_AT[1]; m.normal[i] = a * c - e * s; m.normal[i + 1] = a * s + e * c; }
  return m;
}
/** Hatchling, 0.7 m: a plain outline, larger head and eye, longer shins. Nothing but its size is measured. */
export function hatchling(tris: number, at: P3): Mesh {
  const b = new Bone(.0045, .0004, 60), k = M.hatchling / .7, p = (x: number, y: number, z = 0): P3 => [at[0] + x * k, at[1] + y * k, at[2] + z * k], c = (path: P3[], r: number[], flat = 1) => chain(path, r.map(v => v * k), { flat });
  b.add(c([p(-.40, .222), p(-.28, .205), p(-.15, .200), p(-.05, .205), p(.04, .205), p(.11, .215), p(.155, .245), p(.185, .272)], [.003, .010, .020, .036, .042, .034, .021, .020], .86), 0);
  b.add(c([p(.190, .275), p(.225, .272), p(.262, .262), p(.290, .254)], [.027, .026, .018, .010], .82), .018);
  for (const [s, dx] of [[1, .03], [-1, -.03]] as const) {
    b.add(c([p(-.02, .200, .022 * s), p(.030 + dx * .4, .140, .032 * s)], [.032, .017], .7), .016);
    b.add(c([p(.030 + dx * .4, .140, .032 * s), p(-.030 + dx, .068, .034 * s), p(.005 + dx, .012, .034 * s)], [.016, .009, .008]), .008);
    for (const z of [-.016, 0, .016]) b.add(c([p(.005 + dx, .010, .034 * s), p(.045 + dx - Math.abs(z) * .5, .006, .034 * s + z)], [.0075, .0042]), .005);
    b.add(c([p(.100, .195, .026 * s), p(.095, .170, .030 * s), p(.118, .155, .028 * s)], [.009, .006, .004]), .008);
  }
  return b.mesh(tris);
}
