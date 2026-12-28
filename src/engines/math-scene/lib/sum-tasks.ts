/**
 * The column method worked by the child (`work-column`, docs/96 §3.2): the
 * sum is printed, the child trades blocks and writes the answer digit by
 * digit, in any order. Its actions, its check, its solution and its samples.
 * Only the answer is checked: a trade left out is not a fault, and when the
 * answer is not right the slip it shows is looked for (`lib/sums.ts`). Pure.
 *
 * Sample: the answer written, `"443"`.
 */
import { PLACES } from '../constants';
import type { BlocksModelSpec, MisconceptionCode, PlaceKey, SumSpec, Task, Trade } from '../schema';
import { afterTrades, diagnoseSum, expOf, placeDown, placeUp, properTrades, solvedSum, startCounts, sumResult, sumState, tradeDown, tradeUp, UP, type Sum, type SumState } from './sums';
import { canTrade } from './blocks';

export interface ColumnState {
  /** work-column: the trades made, in order. */
  wtrades: Trade[];
  /** work-column: the digits written, by place. */
  wdigits: Partial<Record<PlaceKey, string>>;
  /** work-column: the place being worked (its column lit on the mat and in the writing). */
  wat: PlaceKey;
}

export type ColumnAction =
  | { do: 'wtrade'; trade: Trade }
  /** Write a digit (`''` rubs it out); writing one moves on to the next place. */
  | { do: 'wdigit'; place: PlaceKey; value: string }
  | { do: 'wat'; place: PlaceKey };

export const COLUMN_ACTIONS: ReadonlySet<string> = new Set(['wtrade', 'wdigit', 'wat']);

export const isWorkColumn = (task: Task | null | undefined): boolean => task?.kind === 'work-column';

/** The sum a `work-column` task works (`null`: not one, or its model has none). */
export const workSum = (task: Task): SumSpec | null => (task.kind === 'work-column' && task.model.kind === 'blocks' ? (task.model.sum ?? null) : null);

/**
 * Drawn by `PlaceMat`: sums, numbers one under another, thousands, a trade down to a goal, and any model that says its
 * `look`; every other blocks model keeps the mat of the multiplication lesson.
 */
export function isPlaceMat(m: BlocksModelSpec, task?: Task | null): boolean {
  return !!(m.sum || m.look || m.rows || (m.value ?? 0) >= 1000 || m.left?.Th || (task?.kind === 'regroup' && task.goal));
}

/** The boxes of the answer, from the ones up: one more than the longer number for a +, the top number's for a −. */
export function answerPlaces(s: Sum): PlaceKey[] {
  const n = s.op === '+' ? Math.max(String(s.a).length, String(s.b).length) + 1 : String(s.a).length;
  return UP.slice(0, Math.min(4, n));
}

export const columnInitial = (): ColumnState => ({ wtrades: [], wdigits: {}, wat: 'O' });

/** The blocks on the mat now. */
export const columnCounts = (s: Sum, trades: readonly Trade[]) => afterTrades(startCounts(s), trades).counts;

/** The trade that helps at a place: + ten of it up; − one of the place on its left broken up. `null` when it cannot be made. */
export function tradeAt(s: Sum, trades: readonly Trade[], place: PlaceKey): Trade | null {
  const left = placeUp(place);
  const t = s.op === '+' ? tradeUp(place) : left ? tradeDown(left) : null;
  return t && canTrade(columnCounts(s, trades), t) ? t : null;
}

/** Every trade the number could ever need, from the ones up (a button each, live when it can be made). */
export function tradeChoices(s: Sum): Trade[] {
  const n = Math.max(String(s.a).length, s.op === '+' ? String(s.b).length : 1);
  const from = UP.slice(0, s.op === '+' ? Math.min(3, n) : n).filter((p) => s.op === '+' || placeDown(p));
  return from.map((p) => (s.op === '+' ? tradeUp(p)! : tradeDown(p)!));
}

export function columnReduce<S extends ColumnState>(task: Task, s: S, a: ColumnAction): S {
  const sum = workSum(task);
  if (!sum) return s;
  if (a.do === 'wtrade') return canTrade(columnCounts(sum, s.wtrades), a.trade) ? { ...s, wtrades: [...s.wtrades, a.trade] } : s;
  const boxes = answerPlaces(sum);
  if (!boxes.includes(a.place)) return s;
  if (a.do === 'wat') return s.wat === a.place ? s : { ...s, wat: a.place };
  const digit = a.value.replace(/\D/g, '').slice(-1);
  const wdigits = { ...s.wdigits };
  if (digit) wdigits[a.place] = digit;
  else delete wdigits[a.place];
  const next = digit ? boxes[expOf(a.place) + 1] : undefined;
  return { ...s, wdigits, wat: next ?? a.place };
}

export function columnClear<S extends ColumnState>(s: S): S {
  return { ...s, ...columnInitial() };
}

/** The number written (`null` while a digit is missing between two others, or too few are written). */
export function columnAnswer(task: Task, s: ColumnState): number | null {
  const sum = workSum(task);
  if (!sum) return null;
  const digits = answerPlaces(sum).map((p) => s.wdigits[p] ?? '');
  const text = digits.reverse().join('');
  const filled = digits.findIndex((d) => d !== '');
  if (filled < 0 || digits.slice(filled).some((d) => d === '')) return null;
  const least = sum.op === '+' ? Math.max(String(sum.a).length, String(sum.b).length) : String(sumResult(sum)).length;
  return text.length >= least ? Number(text) : null;
}

export const columnRight = (task: Task, s: ColumnState): boolean => {
  const sum = workSum(task);
  return !!sum && columnAnswer(task, s) === sumResult(sum);
};

export function diagnoseColumn(task: Task, s: ColumnState, codes: readonly MisconceptionCode[]): MisconceptionCode | null {
  const sum = workSum(task);
  const n = columnAnswer(task, s);
  return sum && n !== null ? diagnoseSum(codes, sum, n) : null;
}

/** Mono caption of the working: `COLUMN 6 _ 4 · TRADES 1`. */
export function columnLabel(task: Task, s: ColumnState): string {
  const sum = workSum(task);
  if (!sum) return 'COLUMN';
  const digits = answerPlaces(sum).map((p) => s.wdigits[p] ?? '_').reverse().join(' ').replace(/^(_ )+(?=\d)/, '');
  return `COLUMN ${digits} · TRADES ${s.wtrades.length}`;
}

/** The working as the child has it (or finished): what the mat, the column, the card and the plate draw. */
export function liveSum(task: Task, s: ColumnState, done: boolean): { spec: SumSpec; view: SumState } | null {
  const sum = workSum(task);
  if (!sum) return null;
  if (done) {
    const spec = solvedSum(sum);
    return { spec, view: sumState(spec) };
  }
  const spec: SumSpec = { op: sum.op, a: sum.a, b: sum.b, trades: s.wtrades, fresh: 0, done: [], pooled: [], slips: [], at: s.wat };
  const view = sumState(spec);
  for (const p of PLACES) if (s.wdigits[p]) view.written[p] = Number(s.wdigits[p]);
  return { spec, view };
}

/* ------------------------------------------------------------------ */
/* Solving and samples                                                 */
/* ------------------------------------------------------------------ */

const writeDigits = (text: string): ColumnAction[] => [...text].reverse().map((value, e) => ({ do: 'wdigit', place: UP[e]!, value }));

export function columnSolve(task: Task): ColumnAction[] {
  const sum = workSum(task);
  if (!sum) return [];
  return [...properTrades(sum).map((trade): ColumnAction => ({ do: 'wtrade', trade })), ...writeDigits(String(sumResult(sum)))];
}

/** A sample answer's moves (`null`: it cannot be written in the boxes). */
export function columnSample(task: Task, sample: string): ColumnAction[] | null {
  const sum = workSum(task);
  if (!sum || !/^\d{1,4}$/.test(sample) || sample.length > answerPlaces(sum).length) return null;
  return writeDigits(sample);
}
