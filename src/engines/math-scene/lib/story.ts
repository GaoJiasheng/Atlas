/**
 * The text of a word problem (docs/97 §3.2): `{k:350}` is a number the story
 * gives (underlined), `{q:How many …?}` its question (a dashed line). Pure.
 */
export interface StoryPart {
  kind: 'text' | 'k' | 'q';
  text: string;
}

const MARK = /\{([kq]):([^{}]*)\}/g;

export function storyParts(text: string): StoryPart[] {
  const out: StoryPart[] = [];
  let at = 0;
  for (const m of text.matchAll(MARK)) {
    if (m.index > at) out.push({ kind: 'text', text: text.slice(at, m.index) });
    out.push({ kind: m[1] as 'k' | 'q', text: m[2]! });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ kind: 'text', text: text.slice(at) });
  return out;
}

export const storyPlain = (text: string): string => text.replace(MARK, '$2');

/** The numbers a story marks as known, in the order it tells them. */
export const storyNumbers = (text: string): number[] =>
  storyParts(text)
    .filter((p) => p.kind === 'k')
    .map((p) => Number(/\d+/.exec(p.text)?.[0] ?? NaN));
