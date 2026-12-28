/**
 * Decimals and money inside plain text, typeset: each amount stays on one line with the operator beside it and is read
 * in words by screen readers. The part of `renderRich` (rich-text.ts, which builds on this file) that text without
 * `{…}` tokens needs, so a glossary card outside the lessons loads only this. Client-safe, no JSX needed.
 */
import { createElement, Fragment, type ReactNode } from 'react';
import { groupRuns, splitGlue } from './frac-glue';
import { digitsWords, moneyWords } from './number-words';

export type NumberPart =
  | { text: string }
  /** A decimal as written, without the `…` (`more`: it goes on, `0.666…`). */
  | { dec: string; raw: string; more: boolean }
  /** An amount of money, in cents. */
  | { money: number; raw: string };

/** Money (`$2.35`, `$7`) and decimals (`0.35`, `0.666…`) in plain text. */
const NUMBERS = /\$(\d{1,5})(?:\.(\d{2}))?|(?<![\d.])(\d{1,5}\.\d{1,6})(…)?(?![\d.])/g;

/** Plain text split into its runs, decimals and amounts. */
export function splitNumbers(text: string): NumberPart[] {
  const out: NumberPart[] = [];
  let last = 0;
  for (const m of text.matchAll(NUMBERS)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ money: Number(m[1]) * 100 + (m[2] ? Number(m[2]) : 0), raw: m[0] });
    else out.push({ dec: m[3]!, raw: m[0], more: !!m[4] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

/** One unbreakable run, its words for screen readers. */
export function NumberRun({ words, children }: { words: string; children?: ReactNode }) {
  return createElement('span', { className: 'atlas-value', 'aria-label': words }, children);
}

/** Text runs and tokens in order; a token and the operator beside it stay on one line. */
export function typeset<T extends object>(parts: readonly (T | { text: string })[], token: (part: Exclude<T, { text: string }>, index: number) => ReactNode): ReactNode {
  const textOf = (p: T | { text: string } | undefined) => (p && 'text' in p ? (p as { text: string }).text : null);
  const only = parts.length === 1 ? textOf(parts[0]) : null;
  if (only !== null) return only;
  const items: { node: ReactNode; glued: boolean }[] = [];
  const isToken = (p: T | { text: string } | undefined) => p !== undefined && textOf(p) === null;
  parts.forEach((p, i) => {
    const text = textOf(p);
    if (text === null) items.push({ node: token(p as Exclude<T, { text: string }>, i), glued: true });
    else
      splitGlue(text, isToken(parts[i - 1]), isToken(parts[i + 1])).forEach((piece, k) =>
        items.push({ node: createElement(Fragment, { key: `t${i}.${k}` }, piece.text), glued: piece.glue }),
      );
  });
  return createElement(
    Fragment,
    null,
    groupRuns(items).map((g, i) => (Array.isArray(g) ? createElement('span', { key: `g${i}`, className: 'atlas-nowrap' }, g) : g)),
  );
}

/** Text whose decimals and amounts are typeset (`{…}` tokens are not read: that is `renderRich`). */
export function renderNumbers(text: string, locale: 'en' | 'zh'): ReactNode {
  return typeset(splitNumbers(text), (p, i) => {
    const [whole, digits] = 'dec' in p ? p.dec.split('.') : [];
    const words = 'money' in p ? moneyWords(p.money, locale) : digitsWords(Number(whole), digits!, locale, p.more);
    return createElement(NumberRun, { key: `v${i}`, words }, p.raw);
  });
}
