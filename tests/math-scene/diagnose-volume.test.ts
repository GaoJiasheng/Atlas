/** The volume codes (docs/81 §3.4): each rule on at least two right cases and one that must not fire; the two cube checks. */
import { describe, expect, it } from 'vitest';
import { cuboidCells, type Dot } from '../../src/engines/math-scene/lib/cubes';
import { diagnoseVolume, volumeShows, type VolContext, type VolWritten } from '../../src/engines/math-scene/lib/diagnose/volume';
import { VOLUME_CODES, VOLUME_SHARED_CODES, type CubeSize, type MisconceptionCode, type Task } from '../../src/engines/math-scene/schema';
import { checkPhase } from '../../src/engines/math-scene/lib/check';
import { sampleState, solvedState } from '../../src/engines/math-scene/lib/solve';
import { initialState, reduce, type TaskState } from '../../src/engines/math-scene/lib/state';

const count = (size: CubeSize): VolContext => ({ ask: 'count', size, cells: cuboidCells(size), water: null, want: size[0] * size[1] * size[2] });
const volume = (size: CubeSize): VolContext => ({ ask: 'volume', size, cells: null, water: null, want: size[0] * size[1] * size[2] });
const tank = (ask: 'water' | 'fill', size: CubeSize, water: number): VolContext => ({ ask, size, cells: null, water, want: size[0] * size[1] * (ask === 'water' ? water : size[2] - water) });
const convert = (want: number): VolContext => ({ ask: 'convert', size: null, cells: null, water: null, want });
const n = (raw: number, value = raw): VolWritten => ({ raw, value, notCubic: false });
const flatUnit = (raw: number): VolWritten => ({ raw, value: raw, notCubic: true });

const CASES: [MisconceptionCode, [VolContext, VolWritten][], [VolContext, VolWritten][]][] = [
  ['visible-only', [[count([3, 2, 2]), n(10)], [count([2, 2, 2]), n(7)], [count([3, 3, 2]), n(14)]], [[count([3, 2, 2]), n(11)], [volume([3, 2, 2]), n(10)]]],
  ['faces-counted', [[count([3, 2, 2]), n(16)], [count([2, 2, 2]), n(12)]], [[count([2, 2, 2]), n(8)]]],
  ['dimensions-added', [[volume([4, 3, 2]), n(9)], [tank('water', [50, 30, 20], 12), n(92)]], [[volume([3, 3, 3]), n(9)], [volume([4, 3, 2]), n(24)]]],
  ['one-layer-only', [[volume([4, 3, 5]), n(12)], [volume([8, 5, 3]), n(24)]], [[volume([4, 3, 5]), n(35)]]],
  ['edge-times-three', [[volume([5, 5, 5]), n(15)], [volume([10, 10, 10]), n(30)]], [[volume([5, 5, 4]), n(15)]]],
  ['square-units', [[volume([6, 5, 4]), flatUnit(120)], [volume([3, 3, 3]), flatUnit(27)]], [[volume([6, 5, 4]), flatUnit(30)], [volume([6, 5, 4]), n(120)]]],
  ['tank-height-used', [[tank('water', [50, 30, 20], 12), n(30000)], [tank('water', [50, 40, 30], 20), n(60, 60000)]], [[tank('water', [50, 30, 20], 12), n(18000)], [tank('fill', [50, 30, 20], 12), n(30000)]]],
  ['filled-not-empty', [[tank('fill', [30, 20, 25], 10), n(6000)], [tank('fill', [40, 25, 20], 8), n(8, 8000)]], [[tank('water', [30, 20, 25], 10), n(6000)]]],
  ['unit-factor-wrong', [[convert(3000), n(300)], [convert(6000), n(60, 60000)], [convert(2750), { raw: 27050, value: 27050, notCubic: false, parts: { big: 27, small: 50 } }]], [[convert(3000), n(3001)], [convert(3000), n(3000)]]],
];

describe('volume codes', () => {
  it.each(CASES)('%s', (code, yes, no) => {
    for (const [ctx, w] of yes) expect(volumeShows(code, ctx, w), JSON.stringify([ctx.size, w])).toBe(true);
    for (const [ctx, w] of no) expect(volumeShows(code, ctx, w), JSON.stringify([ctx.size, w])).toBe(false);
  });

  it('covers every code but the two of the drawing', () => {
    expect(new Set([...CASES.map((c) => c[0]), 'edge-length-wrong', 'hidden-edge-drawn'])).toEqual(new Set([...VOLUME_CODES, ...VOLUME_SHARED_CODES]));
  });

  it('says the first declared code that fits', () => {
    expect(diagnoseVolume(['one-layer-only', 'dimensions-added'], volume([4, 3, 2]), n(9))).toBe('dimensions-added');
    expect(diagnoseVolume(['one-layer-only'], volume([4, 3, 2]), n(9))).toBeNull();
  });
});

const feedback = { correct: { en: 'Yes.', zh: '对。' }, wrong: [], fallback: { en: 'Not yet.', zh: '还没对。' }, reveal: { en: 'So.', zh: '这样。' } };
const base = { prompt: { en: 'x', zh: 'x' }, hints: [{ en: 'x', zh: 'x' }], feedback, model: { kind: 'cubes', size: [1, 1, 1] } };
const line = (en: string) => ({ en, zh: en });

const draw = {
  ...base,
  id: 'draw',
  kind: 'draw-iso',
  paper: [8, 6],
  solid: [3, 2, 2],
  at: [4, 0],
  given: ['up', 'low-left', 'low-right', 'up-left'],
  feedback: { ...feedback, wrong: [{ when: 'hidden-edge-drawn', say: line('h'), sample: 'edges:all,hidden' }, { when: 'edge-length-wrong', say: line('l'), sample: 'edges:top-left-1' }] },
} as unknown as Task;
const at = (t: Task, sample: string) => checkPhase(t, sampleState(t, sample)!, 'model');

describe('draw-iso', () => {
  it('is right with the nine edges, however they are split', () => {
    expect(checkPhase(draw, solvedState(draw), 'model').ok).toBe(true);
    // One long edge as two short lines, and a given edge drawn over again.
    const s = ['top-right', 'up-right', 'back-left', 'back-right'].join(',');
    const whole = sampleState(draw, `edges:${s}`)!;
    const pieces: Dot[] = [[4, 2], [3, 2], [3, 2], [1, 3], [4, 0], [4, 2]];
    const done = pieces.reduce<TaskState>((st, d) => reduce(draw, st, { do: 'idot', at: d }), whole);
    expect(checkPhase(draw, done, 'model').ok).toBe(true);
  });

  it('tells an edge one space out, and hidden edges, from other slips', () => {
    expect(at(draw, 'edges:top-left-1').code).toBe('edge-length-wrong');
    expect(at(draw, 'edges:top-left+1,top-right').code).toBe('edge-length-wrong');
    expect(at(draw, 'edges:all,hidden').code).toBe('hidden-edge-drawn');
    expect(at(draw, 'edges:top-left').ok).toBe(false);
    expect(at(draw, 'edges:top-left').code).toBeNull();
  });

  it('keeps to the three ways and takes a line back', () => {
    let s = initialState(draw);
    const tap = (d: Dot) => (s = reduce(draw, s, { do: 'idot', at: d }));
    tap([0, 0]);
    tap([2, 0]); // not along the dots: the line starts again from here
    expect(s.isegs).toHaveLength(0);
    expect(s.iend).toEqual([2, 0]);
    tap([2, 2]);
    expect(s.isegs).toHaveLength(1);
    tap([2, 2]);
    tap([2, 0]); // the same line again
    expect(s.isegs).toHaveLength(0);
    tap([9, 9]);
    expect(s.iend).toBeNull();
  });
});

const build = (target: object, extra: object = {}) => ({ ...base, id: 'build', kind: 'build-cubes', base: [4, 3], maxHeight: 4, target, ...extra }) as unknown as Task;

describe('build-cubes', () => {
  it('takes a cuboid any way round', () => {
    const t = build({ size: [3, 2, 2] });
    expect(at(t, 'h:2,2,2,0/2,2,2,0/0,0,0,0').ok).toBe(true);
    expect(at(t, 'h:0,3,3,0/0,3,3,0/0,0,0,0').ok).toBe(true);
    expect(at(t, 'h:2,2,2,0/2,2,1,1/0,0,0,0').ok).toBe(false);
  });

  it('counts, asks for a cuboid, for a height', () => {
    expect(at(build({ count: 8 }), 'h:4,3,1,0/0,0,0,0/0,0,0,0').ok).toBe(true);
    expect(at(build({ count: 8, cuboid: true }), 'h:4,3,1,0/0,0,0,0/0,0,0,0').ok).toBe(false);
    expect(at(build({ count: 12, cuboid: true, height: 2 }), 'h:2,2,2,0/2,2,2,0/0,0,0,0').ok).toBe(true);
    expect(at(build({ count: 12, cuboid: true, height: 2 }), 'h:1,1,1,1/1,1,1,1/1,1,1,1').ok).toBe(false);
    expect(at(build({ count: 8, cuboid: true }), 'h:0,0,0,0/0,0,0,0/0,0,0,0').ok).toBe(false);
  });

  it('solves what it asks, from what stands there', () => {
    for (const t of [build({ size: [3, 2, 2] }), build({ count: 7 }), build({ count: 12, cuboid: true, height: 3 }), build({ count: 8 }, { start: [[1, 1, 0, 0], [4, 0, 0, 0], [0, 0, 0, 0]] })]) expect(checkPhase(t, solvedState(t), 'model').ok).toBe(true);
  });

  it('adds up to the limit and takes away down to none', () => {
    const t = build({ count: 8 });
    let s = initialState(t);
    for (let i = 0; i < 6; i++) s = reduce(t, s, { do: 'cube', x: 1, y: 0 });
    expect(s.cheights[1]).toBe(4);
    s = reduce(t, s, { do: 'cubemode' });
    for (let i = 0; i < 6; i++) s = reduce(t, s, { do: 'cube', x: 1, y: 0 });
    expect(s.cheights[1]).toBe(0);
  });
});
