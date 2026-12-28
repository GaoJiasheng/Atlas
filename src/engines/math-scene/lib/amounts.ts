/**
 * Whole amounts drawn as bars (docs/97 §3.1): a whole and its parts, two
 * bars compared, equal units. The data writes each bar's real number; the
 * difference, the total and the stretch that is the same are worked out
 * here, so a drawing can never disagree with its story. `workOf` finds the
 * working that leads from the numbers known to the amount asked, one step
 * at a time: the card's relation, the number sentence and the diagnosis all
 * come from it. Pure.
 */
import type { AmountBar, AmountPicture, AmountShow, AmountsModelSpec, Model } from '../schema';

export type AmountRole = 'bar' | 'part' | 'difference' | 'same' | 'total' | 'each' | 'count';
export interface Amount {
  /** The bar's or part's own id, or the role (`difference`, `same`, `total`, `each`, `count`). */
  id: string;
  v: number;
  show: AmountShow | undefined;
  role: AmountRole;
}
/** Ids the engine gives: no bar or part may be called so. */
export const AMOUNT_IDS = ['difference', 'same', 'total', 'each', 'count'] as const;

export const isAmounts = (m: Model | null | undefined): m is AmountsModelSpec => m?.kind === 'amounts';

export const barValue = (p: AmountPicture, b: AmountBar): number => b.v ?? b.parts?.reduce((n, x) => n + x.v, 0) ?? (b.units ?? 0) * (p.each?.v ?? 0);

/** Two bars compared: the longer and the shorter (`null`: one bar, or two not compared). */
export function comparedOf(p: AmountPicture): { long: AmountBar; short: AmountBar; diff: number } | null {
  const [a, b] = p.bars;
  if (p.type !== 'comparison' || !a || !b) return null;
  const d = barValue(p, a) - barValue(p, b);
  return d >= 0 ? { long: a, short: b, diff: d } : { long: b, short: a, diff: -d };
}

/** Every amount of a drawing, written on it or not. */
export function amountsOf(p: AmountPicture): Amount[] {
  const out: Amount[] = [];
  for (const b of p.bars) {
    out.push({ id: b.id, v: barValue(p, b), show: b.show, role: 'bar' });
    for (const x of b.parts ?? []) out.push({ id: x.id, v: x.v, show: x.show, role: 'part' });
    if (b.count) out.push({ id: 'count', v: b.units ?? 0, show: b.count, role: 'count' });
  }
  if (p.each) out.push({ id: 'each', v: p.each.v, show: p.each.show, role: 'each' });
  const c = comparedOf(p);
  if (c) {
    out.push({ id: 'same', v: barValue(p, c.short), show: p.same, role: 'same' });
    out.push({ id: 'difference', v: c.diff, show: p.difference, role: 'difference' });
    out.push({ id: 'total', v: barValue(p, c.long) + barValue(p, c.short), show: p.total, role: 'total' });
  }
  return out;
}

const ASK_ORDER: AmountRole[] = ['total', 'difference', 'count', 'bar', 'part', 'each', 'same'];

/** The amount the question is about: of the `?`s the one that ends the working (with `v`, the one of that size). */
export function askedOf(p: AmountPicture, v?: number): Amount | null {
  const asks = amountsOf(p)
    .filter((a) => a.show === 'ask' && (v === undefined || a.v === v))
    .sort((a, b) => ASK_ORDER.indexOf(a.role) - ASK_ORDER.indexOf(b.role));
  return asks[0] ?? null;
}

/** The numbers the story gives, as they stand on the drawing (the stretch that is the same repeats the shorter bar). */
export const knownOf = (p: AmountPicture): Amount[] => amountsOf(p).filter((a) => a.show === 'known' && a.role !== 'same');

/** The drawing with its `?`s worked out. */
export function solvedPicture<P extends AmountPicture>(p: P): P {
  const f = (s: AmountShow | undefined) => (s === 'ask' ? ('found' as const) : s);
  return {
    ...p,
    bars: p.bars.map((b) => ({ ...b, show: f(b.show), count: f(b.count), parts: b.parts?.map((x) => ({ ...x, show: f(x.show) })) })),
    each: p.each && { ...p.each, show: f(p.each.show) },
    difference: f(p.difference),
    same: f(p.same),
    total: f(p.total),
  };
}

/* ------------------------------------------------------------------ */
/* The working                                                         */
/* ------------------------------------------------------------------ */

/** How the amount comes from the others (`math.rel.<name>`). */
export type Relation = 'whole' | 'part' | 'bar-units' | 'unit-bar' | 'count' | 'longer' | 'shorter' | 'difference' | 'total' | 'rest' | 'unit-total' | 'unit-difference' | 'total-units' | 'difference-units';
export interface WorkStep {
  op: '+' | '−' | '×' | '÷';
  nums: number[];
  r: number;
  out: string;
  rel: Relation;
}
interface Rule {
  out: string;
  from: string[];
  /** `null`: the same amount under another name (a bar of one unit). */
  step: WorkStep | null;
}

function rulesOf(p: AmountPicture): Rule[] {
  const v = new Map(amountsOf(p).map((a) => [a.id, a.v]));
  const rules: Rule[] = [];
  const rule = (rel: Relation, op: WorkStep['op'], out: string, from: string[], nums?: number[]) =>
    rules.push({ out, from, step: { op, nums: nums ?? from.map((id) => v.get(id)!), r: v.get(out)!, out, rel } });
  const counted = p.bars.some((b) => b.count);
  for (const b of p.bars) {
    if (b.parts) {
      const ids = b.parts.map((x) => x.id);
      rule('whole', '+', b.id, ids);
      for (const id of ids) rule('part', '−', id, [b.id, ...ids.filter((x) => x !== id)]);
    }
    if (b.units && p.each) {
      if (b.units === 1) rules.push({ out: b.id, from: ['each'], step: null }, { out: 'each', from: [b.id], step: null });
      else if (b.count) rule('count', '÷', 'count', [b.id, 'each']);
      else {
        rule('bar-units', '×', b.id, ['each'], [p.each.v, b.units]);
        rule('unit-bar', '÷', 'each', [b.id], [v.get(b.id)!, b.units]);
      }
    }
  }
  const c = comparedOf(p);
  if (!c) return rules;
  const [long, short] = [c.long.id, c.short.id];
  const n = (c.long.units ?? 0) + (c.short.units ?? 0);
  const d = (c.long.units ?? 0) - (c.short.units ?? 0);
  if (p.each && c.long.units && c.short.units && !counted) {
    rule('unit-total', '÷', 'each', ['total'], [v.get('total')!, n]);
    if (d > 1) rule('unit-difference', '÷', 'each', ['difference'], [c.diff, d]);
    else if (d === 1) rules.push({ out: 'each', from: ['difference'], step: null });
  }
  rule('total', '+', 'total', [long, short]);
  rule('difference', '−', 'difference', [long, short]);
  rule('longer', '+', long, [short, 'difference']);
  rule('shorter', '−', short, [long, 'difference']);
  rule('rest', '−', long, ['total', short]);
  rule('rest', '−', short, ['total', long]);
  if (p.each && !counted) {
    if (n > 1) rule('total-units', '×', 'total', ['each'], [p.each.v, n]);
    if (d > 1) rule('difference-units', '×', 'difference', ['each'], [p.each.v, d]);
  }
  return rules;
}

/** The steps from the numbers known to `target`, the shortest way (`null`: the drawing does not give enough). */
export function workOf(p: AmountPicture, target: string): WorkStep[] | null {
  const how = new Map<string, Rule | null>(amountsOf(p).filter((a) => a.show === 'known' && a.id !== target).map((a) => [a.id === 'same' ? (comparedOf(p)?.short.id ?? a.id) : a.id, null]));
  const rules = rulesOf(p);
  while (!how.has(target)) {
    const next = rules.filter((r) => !how.has(r.out) && r.from.every((id) => how.has(id)));
    if (next.length === 0) return null;
    for (const r of next) if (!how.has(r.out)) how.set(r.out, r);
  }
  const out: WorkStep[] = [];
  const seen = new Set<string>();
  const walk = (id: string) => {
    const r = how.get(id);
    if (!r || seen.has(id)) return;
    seen.add(id);
    r.from.forEach(walk);
    if (r.step) out.push(r.step);
  };
  walk(target);
  return out;
}

export const stepText = (s: WorkStep): string => `${s.nums.join(` ${s.op} `)} = ${s.r}`;
