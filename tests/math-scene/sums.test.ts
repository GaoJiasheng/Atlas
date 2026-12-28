/**
 * Adding and subtracting in columns (docs/96 §3.1; lib/sums.ts): the blocks,
 * the small digits and the answer all come from one state. Two thousand random
 * sums are worked to the end: every trade can be made and keeps the value, and
 * the answer written is the right one.
 */
import { describe, expect, it } from 'vitest';
import { model as modelSchema, type BlocksModelSpec, type PlaceKey, type SumSpec } from '../../src/engines/math-scene/schema';
import { applyTrade, canTrade, standard, total } from '../../src/engines/math-scene/lib/blocks';
import { columnMarks, properTrades, solvedSum, startCounts, sumPlaces, sumResult, sumSpan, sumState, tradesTo, UP, type Sum } from '../../src/engines/math-scene/lib/sums';
import { valueModelIssues } from '../../src/engines/math-scene/validate-values';

const model = (sum: Record<string, unknown>, more: Record<string, unknown> = {}) => modelSchema.parse({ kind: 'blocks', sum, ...more }) as BlocksModelSpec;
const spec = (sum: Record<string, unknown>): SumSpec => model(sum).sum!;

/** A small fixed generator: the same two thousand sums every run. */
function random(seed: number) {
  let s = seed;
  return (n: number) => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return Math.floor((s / 2147483648) * n);
  };
}
const next = random(96);
const upTo4 = () => 1 + next(10 ** (1 + next(4)) - 1);
const SUMS: Sum[] = Array.from({ length: 2000 }, (_, i) => {
  if (i % 2) {
    const a = upTo4();
    return { op: '+' as const, a, b: 1 + next(Math.max(1, 9999 - a)) };
  }
  const [x, y] = [upTo4(), upTo4()].sort((p, q) => q - p) as [number, number];
  return { op: '−' as const, a: x, b: y };
}).filter((s) => sumResult(s) <= 9999);

describe('a sum worked to the end', () => {
  it('keeps the value at every trade and writes the right answer (2000 sums)', () => {
    for (const s of SUMS) {
      const said = `${s.a} ${s.op} ${s.b}`;
      let c = startCounts(s);
      const value = total(c);
      for (const t of properTrades(s)) {
        expect(canTrade(c, t), `${said}: ${t}`).toBe(true);
        c = applyTrade(c, t);
        expect(total(c), said).toBe(value);
      }
      const end = sumState(solvedSum(s));
      expect(end.complete, said).toBe(true);
      expect(end.at, said).toBeNull();
      expect(Number(UP.map((p) => end.written[p] ?? '').reverse().join('')), said).toBe(sumResult(s));
      expect(total(end.mat), said).toBe(sumResult(s));
      expect(end.away, said).toEqual(s.op === '−' ? standard(s.b) : standard(0));
    }
  });

  it('never has more blocks in a row than the mat keeps room for', () => {
    for (const s of SUMS) {
      const [upper, lower] = sumSpan(s).rows as [Record<PlaceKey, number>, Record<PlaceKey, number>];
      const trades = properTrades(s);
      for (let k = 0; k <= trades.length; k++) {
        const v = sumState({ ...solvedSum(s), trades: trades.slice(0, k), done: [] });
        for (const p of sumPlaces(s)) {
          const n = (row: string) => v.tokens.filter((x) => x.place === p && x.row === row).length;
          expect(n('a') + (s.op === '−' ? n('all') : 0)).toBeLessThanOrEqual(upper[p]);
          expect(n('b')).toBeLessThanOrEqual(lower[p]);
          if (s.op === '+') expect(n('all')).toBeLessThanOrEqual(upper[p] + lower[p]);
        }
      }
    }
  });

  it('writes the same small digits as the column method worked on digits alone', () => {
    const digits = (n: number) => new Map([...String(n)].reverse().map((d, e) => [e, Number(d)]));
    for (const s of SUMS) {
      const marks = columnMarks(s.op, digits(s.a), digits(s.b), 0, sumPlaces(s).length - 1);
      const v = sumState(solvedSum(s));
      expect(UP.flatMap((p) => (v.above[p] ? [v.above[p]] : []))).toEqual([...marks.above].sort((x, y) => x[0] - y[0]).map(([, d]) => d));
      expect(v.struck.length).toBe(marks.struck.size);
    }
  });
});

describe('a sum part of the way', () => {
  it('47 + 35: the rows, the ones pushed together, the rod made and the small 1', () => {
    const start = sumState(spec({ op: '+', a: 47, b: 35 }));
    expect(start.tokens.filter((x) => x.row === 'a').length).toBe(11);
    expect(start.tokens.filter((x) => x.row === 'b').length).toBe(8);
    expect([start.at, start.above, start.written]).toEqual(['O', {}, {}]);
    const pooled = sumState(spec({ op: '+', a: 47, b: 35, pooled: ['O'] }));
    expect(pooled.tokens.filter((x) => x.place === 'O' && x.row === 'all').length).toBe(12);
    const traded = sumState(spec({ op: '+', a: 47, b: 35, trades: ['O>T'], fresh: 1, done: ['O'] }));
    expect(traded.mat).toEqual({ Th: 0, H: 0, T: 8, O: 2 });
    expect([traded.above, traded.written, traded.at]).toEqual([{ T: '1' }, { O: 2 }, 'T']);
    expect(traded.gone.length).toBe(10);
    // The two that stay are the last of the twelve: they keep their ids, so they are seen to stay.
    expect(traded.tokens.filter((x) => x.place === 'O').map((x) => x.id)).toEqual(['bO3', 'bO4']);
    expect(traded.tokens.filter((x) => x.fresh === 0).map((x) => x.place)).toEqual(['T']);
  });

  it('52 − 28: a ten broken up, the 5 struck, 8 ones and 2 tens taken away', () => {
    const broken = sumState(spec({ op: '−', a: 52, b: 28, trades: ['T>O'], fresh: 1 }));
    expect([broken.mat.T, broken.mat.O]).toEqual([4, 12]);
    expect(broken.above).toEqual({ T: '4', O: '12' });
    expect(broken.struck).toEqual(['T', 'O']);
    const ones = sumState(spec({ op: '−', a: 52, b: 28, trades: ['T>O'], done: ['O'] }));
    expect([ones.mat.O, ones.away.O, ones.written.O, ones.at]).toEqual([4, 8, 4, 'T']);
  });

  it('1000 − 376: 9 hundreds, 9 tens and 10 ones, still 1000', () => {
    const v = sumState(spec({ op: '−', a: 1000, b: 376, trades: ['Th>H', 'H>T', 'T>O'], fresh: 1 }));
    expect(v.mat).toEqual({ Th: 0, H: 9, T: 9, O: 10 });
    expect(total(v.mat)).toBe(1000);
    expect(v.above).toEqual({ Th: '0', H: '9', T: '9', O: '10' });
    expect(properTrades({ op: '−', a: 1000, b: 376 })).toEqual(['Th>H', 'H>T', 'T>O']);
    expect(properTrades({ op: '−', a: 304, b: 128 })).toEqual(['H>T', 'T>O']);
  });

  it('puts what was taken away back beside what is left: 624 and 376', () => {
    const v = sumState(spec({ op: '+', a: 624, b: 376, trades: ['O>T', 'T>H', 'H>Th'], done: ['O', 'T', 'H', 'Th'], back: true }));
    expect(v.tokens.filter((x) => x.row === 'a').length).toBe(12);
    expect(v.tokens.filter((x) => x.row === 'b').length).toBe(16);
    expect(v.written).toEqual({ Th: 1, H: 0, T: 0, O: 0 });
  });
});

describe('trades to a goal', () => {
  it('finds the fewest: 52 as 4 tens 12 ones, 1000 as 9 hundreds 9 tens 10 ones', () => {
    expect(tradesTo(standard(52), { Th: 0, H: 0, T: 4, O: 12 })).toEqual(['T>O']);
    expect(tradesTo(standard(1000), { Th: 0, H: 9, T: 9, O: 10 })).toEqual(['Th>H', 'H>T', 'T>O']);
    expect(tradesTo(standard(300), { Th: 0, H: 2, T: 9, O: 10 })).toEqual(['H>T', 'T>O']);
    expect(tradesTo(standard(52), { Th: 0, H: 0, T: 4, O: 11 })).toBeNull();
  });
});

describe('what validate asks of a sum', () => {
  const issues = (sum: Record<string, unknown>, more: Record<string, unknown> = {}) => valueModelIssues(model(sum, more));
  it('takes a working that can be done', () => {
    expect(issues({ op: '−', a: 1000, b: 376, trades: ['Th>H', 'H>T', 'T>O'], done: ['O', 'T', 'H', 'Th'], slips: ['zeros-to-tens', 'zero-nine-only'] })).toEqual([]);
    expect(issues({ op: '+', a: 345, b: 27, trades: ['O>T'], done: ['O', 'T', 'H'], slips: ['left-aligned'] })).toEqual([]);
    expect(issues({ op: '+', a: 345, b: 27, as: 'left-aligned' }, { mat: false })).toEqual([]);
  });
  it('turns down one that cannot', () => {
    expect(issues({ op: '−', a: 52, b: 28, done: ['O'] })[0]).toMatch(/O is not ready/);
    expect(issues({ op: '−', a: 300, b: 28, trades: ['T>O'] })[0]).toMatch(/T>O cannot be made/);
    expect(issues({ op: '+', a: 47, b: 35, done: ['O'] })[0]).toMatch(/O is not ready/);
    expect(issues({ op: '+', a: 47, b: 35, trades: ['O>T'], done: ['T'] })[0]).toMatch(/from the ones up/);
    expect(issues({ op: '+', a: 9000, b: 1000 })[0]).toMatch(/over 9999/);
    expect(issues({ op: '−', a: 52, b: 27, slips: ['smaller-from-larger', 'trade-not-reduced'] })).toContain('52 − 27: two slips give the same number');
    expect(issues({ op: '+', a: 24, b: 35, slips: ['carry-not-added'] })[0]).toMatch(/gives the right answer/);
    expect(issues({ op: '+', a: 47, b: 35, back: true })[0]).toMatch(/back is a finished/);
  });
});
