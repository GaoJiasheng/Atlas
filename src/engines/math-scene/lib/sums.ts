/**
 * Adding and subtracting in columns (docs/96 §3.1): one description of how
 * far a sum has been worked (`SumSpec`) and one function that reads it
 * (`sumState`). The blocks or discs on the mat, the written column with its
 * small digits, the card, the plate and the spoken description are all drawn
 * from that one state, so they always agree. Here too: the trades a sum
 * needs, and the number each known slip gives (`slipValue`), which the
 * diagnosis and the "Look again" columns share. Pure.
 */
import { SUM_SLIPS, TRADES } from '../constants';
import type { MisconceptionCode, PlaceKey, SumSpec, Trade } from '../schema';
import { applyTrade, canTrade, standard, tradeOf, type Counts } from './blocks';

/** Ones first. */
export const UP: readonly PlaceKey[] = ['O', 'T', 'H', 'Th'];
/** Highest first, as they stand on the mat. */
export const DOWN: readonly PlaceKey[] = ['Th', 'H', 'T', 'O'];
export const expOf = (p: PlaceKey): number => UP.indexOf(p);
export const placeUp = (p: PlaceKey): PlaceKey | null => UP[expOf(p) + 1] ?? null;
export const placeDown = (p: PlaceKey): PlaceKey | null => UP[expOf(p) - 1] ?? null;
const digitsOf = (n: number): number => String(n).length;

/** A sum as the child's task or a beat gives it: only the numbers matter for the arithmetic. */
export interface Sum {
  op: '+' | '−';
  a: number;
  b: number;
}
export const sumResult = (s: Sum): number => (s.op === '+' ? s.a + s.b : s.a - s.b);

/* ------------------------------------------------------------------ */
/* The small digits above a column (whole numbers and decimals)         */
/* ------------------------------------------------------------------ */

export interface Marks {
  /** The small digit above each place: a traded 1 (+), or how many the place holds after its trades (−). */
  above: Map<number, string>;
  /** Digits of the top number with a line through them (−). */
  struck: Set<number>;
}

/** The marks of a finished + or − column, by power of ten (ones 0, tenths −1), from `low` to `top`. */
export function columnMarks(op: '+' | '−', a: ReadonlyMap<number, number>, b: ReadonlyMap<number, number>, low: number, top: number): Marks {
  const above = new Map<number, string>();
  const struck = new Set<number>();
  if (op === '+') {
    let carry = 0;
    for (let e = low; e <= top; e++) {
      const s = (a.get(e) ?? 0) + (b.get(e) ?? 0) + carry;
      carry = s >= 10 ? 1 : 0;
      if (carry && e + 1 <= top) above.set(e + 1, '1');
    }
    return { above, struck };
  }
  const work = new Map<number, number>();
  for (let e = low; e <= top; e++) work.set(e, a.get(e) ?? 0);
  for (let e = low; e <= top; e++) {
    if (work.get(e)! >= (b.get(e) ?? 0)) continue;
    let k = e + 1;
    while (k <= top && work.get(k)! === 0) k++;
    for (let j = k; j > e; j--) {
      work.set(j, work.get(j)! - 1);
      work.set(j - 1, work.get(j - 1)! + 10);
    }
  }
  for (let e = low; e <= top; e++)
    if (work.get(e) !== (a.get(e) ?? 0)) {
      above.set(e, String(work.get(e)));
      struck.add(e);
    }
  return { above, struck };
}

/* ------------------------------------------------------------------ */
/* Trades                                                              */
/* ------------------------------------------------------------------ */

export const tradeUp = (from: PlaceKey): Trade | null => (placeUp(from) ? (`${from}>${placeUp(from)}` as Trade) : null);
export const tradeDown = (from: PlaceKey): Trade | null => (placeDown(from) ? (`${from}>${placeDown(from)}` as Trade) : null);

const add = (x: Counts, y: Counts): Counts => ({ Th: x.Th + y.Th, H: x.H + y.H, T: x.T + y.T, O: x.O + y.O });

/** What is on the mat before any trade: both numbers of a +, the top number of a −. */
export const startCounts = (s: Sum): Counts => (s.op === '+' ? add(standard(s.a), standard(s.b)) : standard(s.a));

/** The trades a sum needs, in the order they are made (from the ones; across zeros, from the left). */
export function properTrades(s: Sum): Trade[] {
  const out: Trade[] = [];
  let c = startCounts(s);
  const go = (t: Trade) => {
    c = applyTrade(c, t);
    out.push(t);
  };
  if (s.op === '+') {
    for (const p of UP) if (c[p] >= 10 && placeUp(p)) go(tradeUp(p)!);
    return out;
  }
  const need = standard(s.b);
  UP.forEach((p, e) => {
    if (c[p] >= need[p]) return;
    let k = e + 1;
    while (k < UP.length && c[UP[k]!] === 0) k++;
    for (let j = k; j > e && j < UP.length; j--) go(tradeDown(UP[j]!)!);
  });
  return out;
}

/** The fewest trades from one set of blocks to another of the same value (`null`: no way in eight). */
export function tradesTo(start: Counts, goal: Counts): Trade[] | null {
  const key = (c: Counts) => DOWN.map((p) => c[p]).join('.');
  const seen = new Set([key(start)]);
  let edge: { c: Counts; path: Trade[] }[] = [{ c: start, path: [] }];
  for (let depth = 0; depth <= 8; depth++) {
    const hit = edge.find((x) => key(x.c) === key(goal));
    if (hit) return hit.path;
    edge = edge.flatMap(({ c, path }) =>
      TRADES.filter((t) => canTrade(c, t)).flatMap((t) => {
        const next = applyTrade(c, t);
        if (seen.has(key(next))) return [];
        seen.add(key(next));
        return [{ c: next, path: [...path, t] }];
      }),
    );
  }
  return null;
}

/** The counts after the trades that can be made; `bad` is the first that cannot. */
export function afterTrades(start: Counts, trades: readonly Trade[]): { counts: Counts; bad: Trade | null } {
  let c = start;
  for (const t of trades) {
    if (!canTrade(c, t)) return { counts: c, bad: t };
    c = applyTrade(c, t);
  }
  return { counts: c, bad: null };
}

/* ------------------------------------------------------------------ */
/* The state of a sum                                                  */
/* ------------------------------------------------------------------ */

/** The rows of the mat: the two numbers of a +, what is pushed together or left, what a − has taken away. */
export type MatRow = 'a' | 'b' | 'all' | 'away';

/** One block (or disc). Its id stays the same from beat to beat, so it can be seen to move. */
export interface Token {
  id: string;
  place: PlaceKey;
  /** The number it came from; `new` when a trade made it. */
  from: 'a' | 'b' | 'new';
  row: MatRow;
  /** Made by a trade this beat shows (0 = the first of them). */
  fresh?: number;
}

/** A block traded away by a trade this beat shows. */
export interface Gone {
  id: string;
  place: PlaceKey;
  from: Token['from'];
  row: MatRow;
  to: PlaceKey;
  step: number;
}

export interface SumState {
  tokens: Token[];
  gone: Gone[];
  /** Blocks on the mat by place (− : what is taken away is not counted). */
  mat: Counts;
  away: Counts;
  /** The small digits and the struck digits of the column, by place. */
  above: Partial<Record<PlaceKey, string>>;
  struck: PlaceKey[];
  /** Digits of the answer written so far. */
  written: Partial<Record<PlaceKey, number>>;
  /** The place being worked, lit on the mat and in the column (`null` once every place is done). */
  at: PlaceKey | null;
  /** Every digit of the answer is written. */
  complete: boolean;
}

/** The places a sum uses, highest first (the answer's too). */
export function sumPlaces(s: Sum): PlaceKey[] {
  const n = Math.max(digitsOf(s.a), digitsOf(s.b), digitsOf(sumResult(s)));
  return UP.slice(0, Math.min(4, n)).reverse();
}

export function sumState(s: SumSpec): SumState {
  const start = standard(s.a);
  const second = standard(s.b);
  const done = new Set(s.done);
  const fresh = Math.min(s.fresh, s.trades.length);
  const firstFresh = s.trades.length - fresh;
  const places = sumPlaces(s);
  // One list per place, in the order the blocks stand.
  const stand: Record<PlaceKey, Token[]> = { Th: [], H: [], T: [], O: [] };
  for (const p of places) {
    for (let i = 0; i < start[p]; i++) stand[p].push({ id: `a${p}${i}`, place: p, from: 'a', row: s.op === '+' ? 'a' : 'all' });
    if (s.op === '+') for (let i = 0; i < second[p]; i++) stand[p].push({ id: `b${p}${i}`, place: p, from: 'b', row: 'b' });
  }
  const pooled = new Set<PlaceKey>(s.back ? [] : [...s.pooled, ...s.done]);
  const gone: Gone[] = [];
  s.trades.forEach((t, k) => {
    if (s.back) return;
    const { from, to, take, give } = tradeOf(t);
    if (s.op === '+') pooled.add(from);
    // Trading up takes the first ten, so the blocks that stay are the ones left over; breaking one up takes the last.
    const taken = take > 1 ? stand[from].splice(0, take) : stand[from].splice(-take, take);
    if (k >= firstFresh) for (const x of taken) gone.push({ id: x.id, place: from, from: x.from, row: s.op === '+' ? 'all' : x.row, to, step: k - firstFresh });
    for (let i = 0; i < give; i++) stand[to].push({ id: `n${k}.${i}`, place: to, from: 'new', row: s.op === '+' ? 'a' : 'all', ...(k >= firstFresh ? { fresh: k - firstFresh } : {}) });
  });
  const mat: Counts = { Th: 0, H: 0, T: 0, O: 0 };
  const away: Counts = { Th: 0, H: 0, T: 0, O: 0 };
  for (const p of places) {
    const n = stand[p].length;
    if (s.op === '+') {
      for (const x of stand[p]) if (pooled.has(p)) x.row = 'all';
    } else if (done.has(p)) for (const x of stand[p].slice(n - second[p])) x.row = 'away';
    away[p] = stand[p].filter((x) => x.row === 'away').length;
    mat[p] = n - away[p];
  }
  // The column: + a small 1 above every place a trade gave to; − the count a place holds after its trades, its digit struck.
  const above: SumState['above'] = {};
  const struck: PlaceKey[] = [];
  const after = afterTrades(startCounts(s), s.trades).counts;
  if (s.op === '+') for (const t of s.trades) above[tradeOf(t).to] = '1';
  else
    for (const p of places)
      if (after[p] !== start[p]) {
        above[p] = String(after[p]);
        struck.push(p);
      }
  const result = sumResult(s);
  const top = digitsOf(result);
  const written: SumState['written'] = {};
  for (const p of places) if (done.has(p) && expOf(p) < top) written[p] = standard(result)[p];
  const complete = UP.slice(0, top).every((p) => done.has(p));
  const at = s.at ?? (complete ? null : (UP.find((p) => places.includes(p) && !done.has(p)) ?? null));
  return { tokens: DOWN.flatMap((p) => stand[p]), gone, mat, away, above, struck, written, at, complete };
}

/** A sum worked to the end: every trade it needs, every digit written. */
export function solvedSum(s: Sum): SumSpec {
  return { op: s.op, a: s.a, b: s.b, trades: properTrades(s), fresh: 0, done: sumPlaces(s).reverse(), pooled: [], slips: [] };
}

/**
 * The most blocks each row of the mat holds in each place while the sum is worked from start to end: the mat is laid out for
 * these, so it keeps its size as the blocks move.
 */
export function sumSpan(s: Sum): { rows: Counts[]; places: PlaceKey[] } {
  const places = sumPlaces(s);
  const grow = (x: Counts, y: Counts): Counts => ({ Th: Math.max(x.Th, y.Th), H: Math.max(x.H, y.H), T: Math.max(x.T, y.T), O: Math.max(x.O, y.O) });
  if (s.op === '+') {
    // The block a trade makes joins the upper row until its place is pushed together.
    const a = standard(s.a);
    for (const t of properTrades(s)) a[tradeOf(t).to] += 1;
    return { rows: [a, standard(s.b)], places };
  }
  let c = startCounts(s);
  let most = c;
  for (const t of properTrades(s)) {
    c = applyTrade(c, t);
    most = grow(most, c);
  }
  return { rows: [most, standard(s.b)], places };
}

/* ------------------------------------------------------------------ */
/* The slips                                                           */
/* ------------------------------------------------------------------ */

export type SumSlip = (typeof SUM_SLIPS)[number];
export const isSumSlip = (code: string): code is SumSlip => (SUM_SLIPS as readonly string[]).includes(code);

const value = (digits: readonly number[]): number => digits.reduce((n, d, e) => n + d * 10 ** e, 0);

/** What each place of the top number holds (ones first), traded with one slip in the breaking up across zeros; `null` when no zero is passed. */
function across(a: number, b: number, slip: 'zeros-to-tens' | 'zero-nine-only'): number[] | null {
  const x = UP.map((p) => standard(a)[p]);
  const y = UP.map((p) => standard(b)[p]);
  let passed = false;
  for (let e = 0; e < 4; e++) {
    if (x[e]! >= y[e]!) continue;
    let k = e + 1;
    while (k < 4 && x[k] === 0) k++;
    if (k >= 4) return null;
    for (let j = k - 1; j > e; j--) {
      passed = true;
      x[j] = slip === 'zeros-to-tens' ? 10 : 9;
    }
    // The first digit that is not 0 gives one away; the other slip forgets that when it had zeros to pass.
    if (slip === 'zeros-to-tens' || k === e + 1) x[k] = x[k]! - 1;
    x[e] = x[e]! + 10;
  }
  return passed ? x : null;
}

/** The small digits a − column shows when it is worked with a slip (the other slips write none). */
export function slipMarks(code: string, s: Sum): Partial<Record<PlaceKey, string>> {
  if (s.op !== '−') return {};
  const x = UP.map((p) => standard(s.a)[p]);
  const held = code === 'zeros-to-tens' || code === 'zero-nine-only' ? across(s.a, s.b, code) : code === 'trade-not-reduced' ? x.map((d, e) => (d < standard(s.b)[UP[e]!] ? d + 10 : d)) : null;
  return Object.fromEntries(UP.flatMap((p, e) => (held && held[e] !== x[e] ? [[p, String(held[e])]] : [])));
}

/** The number a slip gives for `a op b`; `null` when the slip does not apply, or gives the right answer after all. */
export function slipValue(code: string, s: Sum): number | null {
  const { op, a, b } = s;
  const right = sumResult(s);
  const x = UP.map((p) => standard(a)[p]);
  const y = UP.map((p) => standard(b)[p]);
  const len = Math.max(digitsOf(a), digitsOf(b));
  const held = (h: number[] | null) => h && value(h.map((d, e) => d - y[e]!));
  const get = (): number | null => {
    switch (code) {
      case 'carry-not-added':
        // Each place keeps its last digit; the top place is written whole.
        return op === '+' ? value(x.slice(0, len).map((d, e) => (e === len - 1 ? d + y[e]! : (d + y[e]!) % 10))) : null;
      case 'digits-concatenated':
        return op === '+' ? Number(x.slice(0, len).map((d, e) => String(d + y[e]!)).reverse().join('')) : null;
      case 'left-aligned': {
        const gap = digitsOf(a) - digitsOf(b);
        if (gap === 0) return null;
        const [p, q] = gap > 0 ? [a, b * 10 ** gap] : [a * 10 ** -gap, b];
        return op === '+' ? p + q : p >= q ? p - q : null;
      }
      case 'smaller-from-larger':
        return op === '−' ? value(x.map((d, e) => Math.abs(d - y[e]!))) : null;
      case 'trade-not-reduced':
        return op === '−' && x.slice(0, digitsOf(a) - 1).some((d, e) => d < y[e]!) ? value(x.map((d, e) => (d < y[e]! ? d + 10 : d) - y[e]!)) : null;
      case 'zeros-to-tens':
      case 'zero-nine-only':
        return op === '−' ? held(across(a, b, code)) : null;
      case 'operation-swapped':
        return op === '−' ? a + b : a >= b ? a - b : null;
      default:
        return null;
    }
  };
  const n = get();
  return n === null || n === right || n < 0 ? null : n;
}

/** The first of `codes` whose slip gives `n`. */
export const diagnoseSum = <C extends MisconceptionCode>(codes: readonly C[], s: Sum, n: number): C | null => codes.find((c) => slipValue(c, s) === n) ?? null;
