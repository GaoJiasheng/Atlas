/**
 * A bar model of whole amounts in words (docs/97 §3.1): what a screen reader
 * hears, and the names the card gives an amount. A `?` is "not known", an
 * amount the drawing does not write is left out: the answer is never said
 * before it is found. Pure.
 */
import type { Locale } from '../../core/types';
import { t, tx } from '../../../i18n';
import type { AmountPicture, AmountShow, AmountsModelSpec } from '../schema';
import { comparedOf, type Amount } from './amounts';

/** What an amount is called: its bar's or part's name, else what it is on the drawing. */
export function amountName(p: AmountPicture, a: Pick<Amount, 'id' | 'role'>, locale: Locale): string {
  const own = p.bars.flatMap((b) => [b, ...(b.parts ?? [])]).find((x) => x.id === a.id);
  if (own?.label) return tx(own.label, locale);
  return t(locale, a.role === 'bar' ? 'math.amount.whole' : `math.amount.${a.role}`);
}

function pictureWords(p: AmountPicture, locale: Locale): string {
  const say = (name: string, show: AmountShow | undefined, v: number) =>
    show ? t(locale, show === 'ask' ? 'math.amount.unknown' : 'math.amount.is', { name, n: v }) : name;
  const out = [t(locale, p.type === 'comparison' ? 'math.amount.comparison' : p.type === 'loose' ? 'math.amount.loose' : 'math.amount.partWhole')];
  for (const b of p.bars) {
    const name = amountName(p, { id: b.id, role: 'bar' }, locale);
    out.push(say(name, b.show, b.v ?? b.parts?.reduce((n, x) => n + x.v, 0) ?? (b.units ?? 0) * (p.each?.v ?? 0)));
    for (const x of b.parts ?? []) out.push(say(amountName(p, { id: x.id, role: 'part' }, locale), x.show, x.v));
    if (b.units) out.push(b.count === 'ask' ? t(locale, 'math.amount.unitsUnknown') : t(locale, 'math.amount.units', { n: b.units }));
  }
  if (p.each?.show) out.push(say(t(locale, 'math.amount.each'), p.each.show, p.each.v));
  const c = comparedOf(p);
  if (c) {
    if (p.difference) out.push(say(t(locale, 'math.amount.difference'), p.difference, c.diff));
    if (p.total) {
      const v = (b: (typeof p.bars)[number]) => b.v ?? (b.units ?? 0) * (p.each?.v ?? 0);
      out.push(say(t(locale, 'math.amount.total'), p.total, v(c.long) + v(c.short)));
    }
  }
  if (p.ghost) out.push(t(locale, 'math.amount.ghost', { n: p.ghost.v }));
  return out.join(locale === 'zh' ? '；' : '; ');
}

export function describeAmounts(m: AmountsModelSpec, locale: Locale): string {
  const end = locale === 'zh' ? '。' : '. ';
  return [m, ...(m.pair ? [m.pair] : [])].map((p) => pictureWords(p, locale)).join(end) + end.trim();
}
