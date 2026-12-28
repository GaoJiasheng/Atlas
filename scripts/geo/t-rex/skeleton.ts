/** Every bone of the model at rest, in scene metres. */
import { bounds, join, move, place, type Mesh, type P3 } from '../kits/bone-field';
import { cranium, jawPivot, mandible, sockets, tooth, L } from './skull';
import { back, hips, neck, ribs, tail } from './spine';
import { femur, forearm, hand, metatarsus, shank, shoulder, toes, upperArm, wishbone } from './limbs';
import { J, restLegs } from './pose';
import { SKULL_PITCH, SNOUT_TIP } from './measurements';

/** Skull frame → scene. */
const c = Math.cos(SKULL_PITCH * Math.PI / 180), s = Math.sin(SKULL_PITCH * Math.PI / 180);
export const SKULL_AT: P3 = [SNOUT_TIP - L * c, 3.655, 0];
export const skullPoint = ([x, y, z]: P3): P3 => [x * c - y * s + SKULL_AT[0], x * s + y * c + SKULL_AT[1], z];
export const JAW_JOINT = skullPoint(jawPivot);
const inSkull = (m: Mesh) => move(m, SKULL_PITCH, SKULL_AT);
export const GLENOID: P3 = [2.46, 2.17, .50];
export const ELBOW: P3 = [2.3455, 1.8549, 0.5275];
export const WRIST: P3 = [2.4435, 1.7569, 0.51];
/** Turn a mesh with the same rule as `place` (degrees about X, Y, Z, then shift). */
export function set(m: Mesh, at: P3, rot: P3): Mesh {
  const f = (q: P3): P3 => { const p = place({ d: () => 0, lo: q, hi: q }, [0, 0, 0], rot); return p.lo; };
  const out: Mesh = { position: [], normal: [], color: m.color, index: m.index };
  for (let i = 0; i < m.position.length; i += 3) { const p = f(m.position.slice(i, i + 3) as P3), n = f(m.normal.slice(i, i + 3) as P3); out.position.push(p[0] + at[0], p[1] + at[1], p[2] + at[2]); out.normal.push(...n); }
  return out;
}
/** Local segment → scene: the model hangs straight down; `deg` swings the lower end forward. */
const hang = (m: Mesh, deg: number, at: P3) => move(m, deg, at, at[2] < 0);

export function skeleton(k = 1): Record<string, Mesh> {
  const S = sockets(), t = (n: number) => Math.round(n * k);
  const F = femur(t(5200)), T = shank(t(5000)), MT = metatarsus(t(4200)), toe = toes(t(8200));
  J.femur = -bounds(F).min[1] + .006; J.shank = -bounds(T).min[1] + .004; J.foot = -bounds(MT).min[1] - .040;
  const legs = restLegs(), out: Record<string, Mesh> = {
    skull: inSkull(cranium(t(28000))), 'lower-jaw': inSkull(mandible(t(9500))),
    'teeth-upper': inSkull(join(S.upper.map(q => tooth({ ...q, down: 1, curl: .26 })))),
    'teeth-lower': inSkull(join(S.lower.map(q => tooth({ ...q, down: -1, curl: .22 })))),
    // New teeth form on the inner side of the old roots.
    'replacement-tooth': inSkull(join(S.upper.filter((_, i) => i % 16 >= 4 && i % 16 < 14).map(q => tooth({ at: [q.at[0] - .004, q.at[1] + q.root * .92, q.at[2] - q.side * .013], h: Math.min(q.h, .13) * .5, len: q.len * .62, wid: q.wid * .6, root: .008, down: 1, yaw: q.yaw, sweep: q.sweep, curl: .2, rings: 6, radial: 8 })))),
    neck: neck(t(13000)), back: back(t(17000)), ribs: ribs(t(44000)), hips: hips(t(9500)),
    'tail-front': tail(0, 17, t(16000)), 'tail-back': tail(17, 40, t(9000)),
  };
  const blade = set(shoulder(t(3600)), [GLENOID[0], GLENOID[1] + .115, .570], [0, 11, -38]);
  const parts: Record<string, Mesh> = { shoulder: blade, 'upper-arm': upperArm(GLENOID, ELBOW, t(1800)), forearm: forearm(ELBOW, WRIST, t(1800)), hand: hand(WRIST, t(3000)) };
  for (const [id, m] of Object.entries(parts)) { out[id] = m; out[`${id}-l`] = move(m, 0, [0, 0, 0], true); }
  out.shoulder = join([blade, wishbone(t(900), [2.62, 2.18, .33], [2.70, 1.98, 0])]);
  for (const [side, leg] of [['', legs.right], ['-l', legs.left]] as const) {
    out[`thigh-bone${side}`] = hang(F, leg.femur, leg.hip); out[`shin-bones${side}`] = hang(T, leg.shank, leg.knee);
    out[`upper-foot${side}`] = hang(MT, leg.foot, leg.ankle); out[`toes${side}`] = hang(toe, leg.toe, leg.ball);
  }

  return out;
}
