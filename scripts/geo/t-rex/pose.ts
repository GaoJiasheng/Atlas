/** Leg kinematics in the sagittal plane, and the pose entries that move the
 * baked bones. Joints never separate: every pose is a chain of rigid moves. */
import type { P3 } from '../kits/bone-field';
import { M } from './measurements';
import { SOLE } from './limbs';

export interface Leg { femur: number; shank: number; foot: number; toe: number; hip: P3; knee: P3; ankle: P3; ball: P3 }
/** Joint-to-joint lengths of the baked bones (set by the build from the meshes). */
export const J = { femur: 1.24, shank: 1.25, foot: .72 };
export const LEG_Z = .425;
const rad = Math.PI / 180;
/** Segment angles (degrees from straight down, forward positive) that put the ball of the foot at (x, y). */
export function solve(side: 1 | -1, x: number, y: number, foot: number, toe: number, hipShift: [number, number] = [0, 0]): Leg {
  const hip: P3 = [hipShift[0], M.hipHeight + hipShift[1], LEG_Z * side], ball: P3 = [x, y + SOLE, LEG_Z * side];
  // Foot bones run down and forward from the ankle to the ball.
  const ankle: P3 = [ball[0] - J.foot * Math.sin(foot * rad), ball[1] + J.foot * Math.cos(foot * rad), hip[2]];
  const dx = ankle[0] - hip[0], dy = ankle[1] - hip[1], d = Math.hypot(dx, dy);
  if (d > J.femur + J.shank - 1e-3) throw new Error(`leg over-extended: ${d}`);
  const line = Math.atan2(dx, -dy), a = Math.acos((J.femur ** 2 + d * d - J.shank ** 2) / (2 * J.femur * d));
  const femur = line + a, knee: P3 = [hip[0] + J.femur * Math.sin(femur), hip[1] - J.femur * Math.cos(femur), hip[2]];
  const shank = Math.atan2(ankle[0] - knee[0], knee[1] - ankle[1]);
  return { femur: femur / rad, shank: shank / rad, foot, toe, hip, knee, ankle, ball };
}
/** Rest: standing in an open step, both soles flat and .7 m apart. The far foot is the front one: seen from ahead of the side, the legs then draw apart. */
const stand = () => ({ right: solve(1, -.10, 0, 14, 0), left: solve(-1, .60, 0, 23, 0) });
export const REST = stand();
export function restLegs() { return Object.assign(REST, stand()); }

const round = (v: number) => Math.round(v * 1e5) / 1e5;
/** Pose entry that takes a segment from its rest joint and angle to a new one. */
const entry = (from: P3, a0: number, to: P3, a1: number) => ({ pivot: from.map(round) as P3, rotation: [0, 0, round(a1 - a0)] as P3, offset: to.map((v, i) => round(v - from[i]!)) as P3 });
export const LEG_PARTS = ['thigh-bone', 'shin-bones', 'upper-foot', 'toes'] as const;
export function legEntries(rest: Leg, leg: Leg, suffix = '') {
  return {
    [`thigh-bone${suffix}`]: entry(rest.hip, rest.femur, leg.hip, leg.femur), [`shin-bones${suffix}`]: entry(rest.knee, rest.shank, leg.knee, leg.shank),
    [`upper-foot${suffix}`]: entry(rest.ankle, rest.foot, leg.ankle, leg.foot), [`toes${suffix}`]: entry(rest.ball, rest.toe, leg.ball, leg.toe),
  };
}
/** Four moments of one walking step. Values: ball x, ball height, foot angle, toe angle (degrees; negative = heel up, toes pushing off). */
export const STEPS: { right: [number, number, number, number]; left: [number, number, number, number]; tail: number }[] = [
  { right: [.72, 0, 20, 0], left: [-.46, 0, 10, 0], tail: 3 },     // right foot lands
  { right: [.14, 0, 17, 0], left: [.02, .42, 62, -48], tail: 1 },      // left foot swings past
  { right: [-.46, 0, 10, 0], left: [.72, 0, 20, 0], tail: -3 },    // left foot lands
  { right: [.02, .42, 62, -48], left: [.14, 0, 17, 0], tail: -1 },     // right foot swings past
];
export const step = (i: number) => { const s = STEPS[i]!; return { right: solve(1, ...s.right), left: solve(-1, ...s.left) }; };
