/** Every length the model is built to (metres). P# = source plan of docs/98 §14.
 * +x towards the head, +y up, ground y = 0, z = 0 the plane of symmetry. */
import type { P3, XY } from '../kits/bone-field';
export const M = {
  bodyLength: 12.29,      // P1, Sue
  tailLength: 12.29 * .512, // P1
  skullLength: 1.275,     // P3, Sue
  skullWidth: .902,       // P3, Sue
  jawLength: 1.2,         // P5
  femur: 1.312,           // P1, Sue
  shank: 1.258,           // P1 lower leg (1.99) split 1150 : 670 as in MOR 555 (Persons & Currie 2016, table 2)
  metatarsus: .732,
  hipHeight: 3.0,         // design: height of the hip joint
  iliumTop: 3.72,         // design
  humerus: .37, ulna: .20, digitOne: .22, digitTwo: .25, shoulderBlade: 1.27, // P7, MOR 555
  toothWithRoot: .30,     // P5
  crownMax: .15,          // P6
  child: 1.33,            // WHO medians, age 9
  bus: [11.995, 4.30, 2.55] as P3,
  hatchling: .7,          // P19
  gape: 45,
};
export const TAIL_TIP = -6.84;
export const SNOUT_TIP = TAIL_TIP + M.bodyLength;
/** Mid-line of the vertebral column, head to tail tip. */
export const NECK: XY[] = [[4.17, 3.90], [3.97, 3.955], [3.73, 3.89], [3.53, 3.68], [3.35, 3.42], [3.12, 3.20], [2.75, 3.12]];
export const DORSAL: XY[] = [[2.75, 3.12], [2.2, 3.15], [1.6, 3.24], [1.0, 3.31], [.45, 3.31]];
export const SACRAL: XY[] = [[.45, 3.31], [0, 3.30], [-.52, 3.25]];
export const TAIL: XY[] = [[-.52, 3.25], [-1.6, 3.10], [-2.8, 3.00], [-4.2, 3.00], [-5.6, 3.10], [TAIL_TIP, 3.24]];
/** Skull: local x forward, origin at the rearmost point on the tooth-line level. */
export const SKULL_PITCH = -7;
