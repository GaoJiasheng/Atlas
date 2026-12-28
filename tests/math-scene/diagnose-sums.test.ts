/**
 * The slips of adding and subtracting, and of reading and writing whole
 * numbers (docs/96 §2.1, §3.3): each rule on at least two numbers it gives and
 * one it must not take; the `work-column` check, its moves, samples and
 * solution; a compare and an order read by the first digit alone.
 */
import { describe, expect, it } from 'vitest';
import { taskSchema, type InputSpec, type MisconceptionCode, type Task } from '../../src/engines/math-scene/schema';
import { opResult, sumSentence, wholeShows, type WholeContext } from '../../src/engines/math-scene/lib/diagnose/whole-ops';
import { slipValue, type Sum } from '../../src/engines/math-scene/lib/sums';
import { answerPlaces, columnAnswer, tradeAt, tradeChoices } from '../../src/engines/math-scene/lib/sum-tasks';
import { answered, check } from '../../src/engines/math-scene/lib/check';
import { apply, sampleState, solvedState } from '../../src/engines/math-scene/lib/solve';
import { initialState, reduce, type Action } from '../../src/engines/math-scene/lib/state';
import { workingLines } from '../../src/engines/math-scene/lib/working';
import { proveTask } from '../../src/engines/math-scene/lib/proof';
import { domainOf, valueTaskIssues } from '../../src/engines/math-scene/validate-values';

const plus = (a: number, b: number): Sum => ({ op: '+', a, b });
const minus = (a: number, b: number): Sum => ({ op: '−', a, b });

describe('the number each slip gives (docs/96 §2)', () => {
  const cases: [MisconceptionCode, [Sum, number][], Sum[]][] = [
    ['carry-not-added', [[plus(47, 35), 72], [plus(276, 158), 324], [plus(3647, 1585), 4122], [plus(458, 267), 615], [plus(2768, 1475), 3133], [plus(638, 85), 613]], [plus(24, 35), minus(52, 28)]],
    ['digits-concatenated', [[plus(47, 35), 712], [plus(28, 36), 514]], [plus(24, 35), minus(52, 28)]],
    ['left-aligned', [[plus(345, 27), 615], [plus(638, 85), 1488]], [plus(276, 158)]],
    ['smaller-from-larger', [[minus(52, 28), 36], [minus(84, 37), 53], [minus(541, 267), 326], [minus(4000, 1358), 3358], [minus(700, 264), 564]], [minus(68, 25), plus(47, 35)]],
    ['trade-not-reduced', [[minus(52, 28), 34], [minus(84, 37), 57], [minus(541, 267), 384], [minus(632, 275), 467]], [minus(68, 25), plus(47, 35)]],
    ['zeros-to-tens', [[minus(1000, 376), 734], [minus(4000, 1358), 2752], [minus(700, 264), 446], [minus(304, 128), 186], [minus(2003, 457), 1656]], [minus(541, 267), minus(309, 102)]],
    ['zero-nine-only', [[minus(1000, 376), 1624], [minus(4000, 1358), 3642], [minus(700, 264), 536], [minus(304, 128), 276], [minus(2003, 457), 2546]], [minus(541, 267), minus(309, 102)]],
    ['operation-swapped', [[minus(503, 268), 771], [plus(317, 186), 131]], []],
  ];
  it.each(cases)('%s', (code, gives, not) => {
    for (const [s, n] of gives) expect(slipValue(code, s), `${s.a} ${s.op} ${s.b}`).toBe(n);
    for (const s of not) expect(slipValue(code, s), `${s.a} ${s.op} ${s.b}`).toBeNull();
  });
});

describe('a whole number written', () => {
  const ctx = (n: number, op: InputSpec['op'] | null = null): WholeContext => ({ op: op ?? null, answer: { n } });
  const shows = (code: MisconceptionCode, right: number, n: number, op?: InputSpec['op']) => wholeShows(code, ctx(right, op), { n });
  it('zeros left out, a number written as it is said, a digit read without its place', () => {
    for (const [right, n] of [[4052, 452], [3070, 370], [604, 64], [4068, 468], [308, 38], [5206, 526]]) expect(shows('zero-placeholder', right!, n!)).toBe(true);
    expect(shows('zero-placeholder', 4052, 4502)).toBe(false);
    expect(shows('zero-placeholder', 352, 35)).toBe(false);
    for (const [right, n] of [[305, 3005], [308, 3008], [352, 30052], [352, 3502]]) expect(shows('written-as-said', right!, n!)).toBe(true);
    expect(shows('written-as-said', 305, 35)).toBe(false);
    expect(shows('tens-as-ones', 700, 7)).toBe(true);
  });
  it('a pattern whose wrong place moved: 3490 and 10 more is not 3590', () => {
    const op = { kind: '+' as const, a: 3490, b: 10 };
    expect(shows('wrong-place-changed', 3500, 3590, op)).toBe(true);
    expect(shows('wrong-place-changed', 2600, 1700, { kind: '−', a: 2700, b: 100 })).toBe(true);
    expect(shows('wrong-place-changed', 3500, 3491, op)).toBe(true);
    expect(shows('wrong-place-changed', 3500, 3510, op)).toBe(false);
  });
  it('a missing number is worked the other way round', () => {
    const op = { kind: '+' as const, a: 235, b: 268, missing: 'a' as const };
    expect(opResult(op)).toEqual({ n: 235 });
    expect(sumSentence(op)).toBe('? + 268 = 503');
    expect(shows('operation-swapped', 235, 771, op)).toBe(true);
    expect(shows('operation-swapped', 413, 123, { kind: '−', a: 413, b: 145, missing: 'a' })).toBe(true);
  });
});

const T = { en: 'x', zh: 'x' };
function task(fields: Record<string, unknown>, wrong: [MisconceptionCode, string][] = []): Task {
  return taskSchema.parse({ id: 'probe', prompt: T, guide: T, hints: [T], feedback: { correct: T, fallback: T, reveal: T, wrong: wrong.map(([when, sample]) => ({ when, say: T, sample })) }, ...fields });
}
const column = (op: '+' | '−', a: number, b: number, wrong: [MisconceptionCode, string][] = [], model: Record<string, unknown> = {}) => task({ kind: 'work-column', model: { kind: 'blocks', sum: { op, a, b }, ...model } }, wrong);

describe('work-column', () => {
  const t = column('−', 632, 275, [['smaller-from-larger', '443'], ['trade-not-reduced', '467']]);
  it('is sound: its solution checks right, each sample shows its slip', () => {
    expect(domainOf(t)).toBe('whole-ops');
    expect(proveTask(t)).toEqual([]);
    expect(valueTaskIssues(t, undefined)).toEqual([]);
    expect(proveTask(column('−', 4000, 1358, [['smaller-from-larger', '3358'], ['zero-nine-only', '3642'], ['zeros-to-tens', '2752']], { look: 'discs' }))).toEqual([]);
    expect(proveTask(column('+', 28, 36, [['carry-not-added', '54'], ['digits-concatenated', '514']]))).toEqual([]);
  });

  it('checks only the answer: the trades may be left out, or made in any order', () => {
    const write = (n: string, s = initialState(t)) => apply(t, [...n].reverse().map((value, e): Action => ({ do: 'wdigit', place: (['O', 'T', 'H', 'Th'] as const)[e]!, value })), s);
    expect(check(t, write('357')).ok).toBe(true);
    const traded = apply(t, [{ do: 'wtrade', trade: 'H>T' }, { do: 'wtrade', trade: 'T>O' }]);
    expect(traded.wtrades).toEqual(['H>T', 'T>O']);
    expect(check(t, write('357', traded)).ok).toBe(true);
    expect(check(t, write('350')).code).toBeNull();
    expect(check(t, write('443')).code).toBe('smaller-from-larger');
  });

  it('waits until every digit is there, moves on to the next place, and rubs out', () => {
    let s = initialState(t);
    expect([s.wat, answered(t, s)]).toEqual(['O', false]);
    s = reduce(t, s, { do: 'wdigit', place: 'O', value: '7' });
    expect([s.wat, answered(t, s)]).toEqual(['T', false]);
    s = reduce(t, s, { do: 'wdigit', place: 'H', value: '3' });
    expect(columnAnswer(t, s)).toBeNull();
    s = reduce(t, s, { do: 'wdigit', place: 'T', value: '5' });
    expect([columnAnswer(t, s), answered(t, s)]).toEqual([357, true]);
    s = reduce(t, s, { do: 'wdigit', place: 'T', value: '' });
    expect(answered(t, s)).toBe(false);
    expect(reduce(t, s, { do: 'clear' }).wdigits).toEqual({});
  });

  it('offers the trade that helps at a place, only when it can be made', () => {
    const sub = t.model.kind === 'blocks' ? t.model.sum! : null!;
    expect(tradeAt(sub, [], 'O')).toBe('T>O');
    expect(tradeAt(sub, [], 'H')).toBeNull();
    expect(tradeAt({ op: '−', a: 304, b: 128 }, [], 'O')).toBeNull();
    expect(tradeAt({ op: '−', a: 304, b: 128 }, ['H>T'], 'O')).toBe('T>O');
    expect(tradeAt({ op: '+', a: 28, b: 36 }, [], 'O')).toBe('O>T');
    expect(tradeAt({ op: '+', a: 23, b: 36 }, [], 'O')).toBeNull();
    expect(tradeChoices({ op: '−', a: 632, b: 275 })).toEqual(['T>O', 'H>T']);
    expect(tradeChoices({ op: '+', a: 276, b: 58 })).toEqual(['O>T', 'T>H', 'H>Th']);
    expect(answerPlaces({ op: '+', a: 47, b: 35 })).toEqual(['O', 'T', 'H']);
    expect(answerPlaces({ op: '−', a: 1000, b: 376 })).toEqual(['O', 'T', 'H', 'Th']);
  });

  it('writes the sum above the line, the answer only once it is done', () => {
    expect(workingLines(t, initialState(t), 'en')).toEqual(['632 − 275']);
    expect(workingLines(t, solvedState(t), 'en', true)).toEqual(['632 − 275 = 357']);
  });

  it('a slip that cannot be told from another, or does not show, is turned down', () => {
    expect(valueTaskIssues(column('−', 52, 27, [['smaller-from-larger', '35'], ['trade-not-reduced', '35']]), undefined)).toContain('52 − 27: smaller-from-larger and trade-not-reduced give the same number');
    expect(valueTaskIssues(column('+', 24, 35, [['carry-not-added', '59']]), undefined)).toContain('"carry-not-added" does not show in 24 + 35');
    expect(sampleState(t, '1234')).toBeNull();
  });
});

describe('regroup down to a goal', () => {
  const t = task({ kind: 'regroup', value: 1000, start: { Th: 1 }, goal: { H: 9, T: 9, O: 10 }, model: { kind: 'blocks', value: 1000 } });
  it('is solved by breaking up from the left', () => {
    expect(proveTask(t)).toEqual([]);
    expect(valueTaskIssues(t, undefined)).toEqual([]);
    expect(solvedState(t).mat).toEqual({ Th: 0, H: 9, T: 9, O: 10 });
    expect(check(t, apply(t, [{ do: 'trade', trade: 'Th>H' }])).ok).toBe(false);
  });
});

describe('whole numbers compared by their first digits', () => {
  it('compare: 987 is not more than 1023', () => {
    const t = task({ kind: 'compare', a: '987', b: '1023', ask: 'symbol', model: { kind: 'blocks', rows: [987, 1023] } }, [['first-digit-only', '>']]);
    expect(domainOf(t)).toBe('whole-ops');
    expect(proveTask(t)).toEqual([]);
    expect(valueTaskIssues(t, undefined)).toEqual([]);
  });
  it('order: 987 last', () => {
    const t = task({ kind: 'order', items: ['3205', '987', '3052'], direction: 'asc', model: { kind: 'blocks', rows: [3205, 987, 3052] } }, [['first-digit-only', '3052,3205,987']]);
    expect(proveTask(t)).toEqual([]);
  });
});
