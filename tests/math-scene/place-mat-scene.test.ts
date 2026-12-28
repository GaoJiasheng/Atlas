/**
 * No block leaves its column (docs/96 §3.1): on a place-value mat a rod in the ones column would be a wrong number. Every
 * beat, every check of the place-value lesson and every state a child can reach in it by trading, on every stage size.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TRADES } from '../../src/engines/math-scene/constants';
import { mathSceneData, type BeatMove, type BlocksModelSpec, type Model, type SumSpec, type Task } from '../../src/engines/math-scene/schema';
import { initialState, reduce, type TaskState } from '../../src/engines/math-scene/lib/state';
import { tradeOf } from '../../src/engines/math-scene/lib/blocks';
import { UP } from '../../src/engines/math-scene/lib/sums';
import { isPlaceMat } from '../../src/engines/math-scene/lib/sum-tasks';
import { matView } from '../../src/engines/math-scene/stage/place-mat-scene';

const lesson = mathSceneData.shape.lesson.parse(JSON.parse(readFileSync(join(import.meta.dirname, '../../src/content/topics/place-value/data/lesson.json'), 'utf8')));
const tasks: Task[] = [...lesson.steps.flatMap((s) => s.pool), ...lesson.practice.map((q) => q.task)];
const names = { away: 'Taken away', left: 'Left', back: 'Taken away' };

/** The stage left for the drawing: desktop, presentation, iPad across and upright, phone with and without its tray. */
const BOXES = {
  '1920×1080': { x: 0, y: 0, w: 1180, h: 760 },
  '1440×900': { x: 0, y: 0, w: 640, h: 560 },
  '1180×820': { x: 0, y: 0, w: 480, h: 480 },
  '820×1180': { x: 0, y: 0, w: 640, h: 760 },
  '900×1200': { x: 0, y: 0, w: 700, h: 700 },
  '390×844': { x: 0, y: 0, w: 330, h: 440 },
  '390×844 with the tray': { x: 0, y: 0, w: 330, h: 300 },
} as const;

interface Shown {
  where: string;
  model: BlocksModelSpec;
  move?: BeatMove | null;
  task?: Task;
  state?: TaskState;
  done?: boolean;
}

/** Every set of blocks a child can trade to: a + trades ten up, a − (or blocks broken up to a goal) breaks one up. */
function reached(task: Task): TaskState[] {
  const seen = new Map<string, TaskState>();
  let edge = [initialState(task)];
  const m = task.model.kind === 'blocks' ? task.model : null;
  const trades = TRADES.filter((t) => (task.kind === 'regroup' ? !task.goal : m?.sum?.op === '+') === (UP.indexOf(tradeOf(t).to) > UP.indexOf(tradeOf(t).from)));
  const key = (s: TaskState) => JSON.stringify([s.mat, s.wtrades]);
  for (let depth = 0; depth < 5 && edge.length > 0; depth++) {
    edge = edge.filter((s) => !seen.has(key(s)));
    for (const s of edge) seen.set(key(s), s);
    edge = edge.flatMap((s) => trades.map((trade) => reduce(task, s, task.kind === 'regroup' ? { do: 'trade', trade } : { do: 'wtrade', trade })));
  }
  return [...seen.values()];
}

const blocks = (m: Model | undefined): BlocksModelSpec[] => (m?.kind === 'blocks' && (m.mat || m.sum) && isPlaceMat(m) ? [m] : []);
const shown: Shown[] = [
  ...lesson.steps.flatMap((s) => s.beats.flatMap((b, i) => blocks(b.model).map((model) => ({ where: `${s.id} beat ${i + 1}`, model, move: b.move })))),
  ...tasks.flatMap((task): Shown[] => {
    const own = task.model.kind === 'blocks' && isPlaceMat(task.model, task) ? task.model : null;
    const options = task.kind === 'choose' ? task.options.flatMap((o) => blocks(o.model).map((model) => ({ where: `${task.id}/${o.id}`, model }))) : [];
    if (!own) return options;
    if (task.kind !== 'work-column' && task.kind !== 'regroup') return [{ where: task.id, model: own, task, state: initialState(task) }, ...options];
    const states = reached(task);
    return [...states.map((state, i) => ({ where: `${task.id} state ${i}`, model: own, task, state })), { where: `${task.id} done`, model: own, task, state: states[0]!, done: true }];
  }),
];

/** Sums that fill a place: up to 19 rods, cubes or discs of one kind pushed together. */
const full = (['blocks', 'discs'] as const).flatMap((look) =>
  ([[59, 59], [95, 95], [99, 99], [55, 57], [595, 595], [999, 999], [505, 595], [919, 191]] as const).flatMap(([a, b]) =>
    [[], ['O'], ['T'], ['O', 'T'], ['O', 'T', 'H']].map((pooled): Shown => ({ where: `${a} + ${b} ${look} ${pooled.join('')}`, model: { kind: 'blocks', mat: true, look, sum: { op: '+', a, b, trades: [], fresh: 0, done: [], pooled, slips: [] } as SumSpec } as BlocksModelSpec }))),
);

describe.each(Object.entries(BOXES))('the place-value mat at %s', (_, box) => {
  it.each([['the lesson', shown], ['full places', full]] as const)('%s: every block stands inside its own column and row, none on another', (_, list) => {
    expect(list.length).toBeGreaterThan(50);
    for (const { where, ...x } of list) {
      const v = matView({ ...x, names }, box);
      if (!x.model.mat) continue;
      const { L } = v;
      for (const p of v.scene.pieces) {
        const at = v.at(p);
        const c = L.cols[p.place]!;
        const id = `${where}: ${p.id} (${p.place}${p.index})`;
        expect(at.x, id).toBeGreaterThanOrEqual(L.mat.x + c.x);
        expect(at.x + at.w, id).toBeLessThanOrEqual(L.mat.x + c.x + c.w + 0.01);
        expect(at.y, id).toBeGreaterThanOrEqual(L.mat.y + L.headH);
        expect(at.y + at.h, id).toBeLessThanOrEqual(L.mat.y + L.mat.h - L.countH + 0.01);
      }
      const spots = v.scene.pieces.filter((p) => !p.gone).map((p) => `${v.at(p).x.toFixed(1)},${v.at(p).y.toFixed(1)}`);
      expect(new Set(spots).size, `${where}: two blocks in one spot`).toBe(spots.length);
    }
  }, 30_000);
});
