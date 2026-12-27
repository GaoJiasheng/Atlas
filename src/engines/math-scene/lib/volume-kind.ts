/**
 * Which tasks belong to volume (docs/81 §3.4, the `volume` domain): unit
 * cubes, a cuboid or a tank on the stage or in an option, a solid to build, a
 * drawing on isometric grid paper to finish, or a number worked out from one
 * (`vol` on the written part). Asked first of all the domains: a volume
 * written in litres or as `ℓ + ml` would otherwise read as a decimal's or an
 * instrument's. Kept free of the heavier modules (no import cycles). Pure.
 */
import type { CubesModelSpec, CubesSpec, Model, Task } from '../schema';

export const isCubesModel = (m: Model): m is CubesModelSpec => m.kind === 'cubes';

/** The drawings of a model: a pair, a row, or the one. */
export const cubeItems = (m: CubesModelSpec): CubesSpec[] => m.pair ?? m.set ?? [m];

/** Is the task in the `volume` domain? */
export function isVolumeTask(task: Task): boolean {
  if (task.kind === 'build-cubes' || task.kind === 'draw-iso') return true;
  if (isCubesModel(task.model)) return true;
  if (task.kind === 'choose' && task.options.some((o) => !!o.model && isCubesModel(o.model))) return true;
  return task.kind === 'input' && !!task.vol;
}
