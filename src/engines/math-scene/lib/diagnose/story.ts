/**
 * What a wrong answer to a word problem shows (docs/97 §2.1, §3.4), read
 * against its own drawing. The first code of the task's that explains the
 * number is taken; two plus-and-minus slips look alike on paper
 * (`keyword-operation` follows the word "more" or "fewer",
 * `operation-swapped` any other), so a task plans the one its story invites.
 * Pure.
 */
import type { AmountPicture, MisconceptionCode } from '../../schema';
import { amountsOf, askedOf, knownOf, workOf } from '../amounts';

/** The numbers a slip leads to for the amount asked (`right`). */
export function storySlips(code: MisconceptionCode, p: AmountPicture, right: number): number[] {
  const asked = askedOf(p, right);
  if (!asked) return [];
  const steps = workOf(p, asked.id) ?? [];
  const last = steps.at(-1);
  const others = amountsOf(p).filter((a) => a.id !== asked.id && a.role !== 'same');
  const first = [...steps.slice(0, -1).map((s) => s.r), ...others.filter((a) => a.show === 'ask').map((a) => a.v)];
  const units = p.bars.reduce((n, b) => n + (b.units ?? 0), 0);
  switch (code) {
    case 'keyword-operation':
      return last && (last.rel === 'longer' || last.rel === 'shorter') ? swapped(last.op, last.nums) : [];
    case 'operation-swapped':
      return last ? swapped(last.op, last.nums) : [];
    case 'first-step-only':
      return first;
    case 'all-numbers-added': {
      const known = knownOf(p);
      return known.length > 1 ? [known.reduce((n, a) => n + a.v, 0)] : [];
    }
    case 'asked-for-other':
      return others.map((a) => a.v).filter((v) => !first.includes(v));
    case 'units-miscounted': {
      // The amount shared out, over one bar's units only or one unit too many or too few.
      const share = steps.find((s) => s.rel === 'unit-total' || s.rel === 'unit-difference' || s.rel === 'unit-bar');
      if (!share) return [];
      const [whole, n] = share.nums as [number, number];
      const times = asked.role === 'bar' ? asked.v / share.r : 1;
      const wrong = [...p.bars.map((b) => b.units ?? 0), units, n - 1, n + 1].filter((k) => k > 0 && k !== n && whole % k === 0);
      return wrong.map((k) => (whole / k) * times);
    }
    case 'added-not-multiplied': {
      const s = steps.find((x) => x.op === '×' || x.op === '÷');
      return s ? [s.op === '×' ? s.nums[0]! + s.nums[1]! : s.nums[0]! - s.nums[1]!] : [];
    }
    default:
      return [];
  }
}

const swapped = (op: string, nums: readonly number[]): number[] => {
  const [a, ...rest] = nums as [number, ...number[]];
  const b = rest.reduce((x, y) => x + y, 0);
  return op === '−' ? [a + b] : op === '+' ? [Math.abs(a - b)] : [];
};

export function diagnoseStory(codes: readonly MisconceptionCode[], p: AmountPicture, right: number, n: number): MisconceptionCode | null {
  return n === right ? null : (codes.find((c) => storySlips(c, p, right).includes(n)) ?? null);
}
