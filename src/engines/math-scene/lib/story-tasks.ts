/**
 * Word problems on a bar model (docs/97 §3.2–3.4): the check that fills a
 * drawing in (`label-model`: the numbers of the story and the `?` are cards,
 * the model's places start empty), its state, actions, check, solution and
 * samples; the drawing a check has on show; what a written number is
 * diagnosed against. Pure.
 *
 * Samples: a drawing `"nurul=68,difference=215,daniel=?"` (names are cards
 * too: `"@nurul=daniel"`), then `"=283"` for the number worked out.
 */
import type { AmountsModelSpec, MisconceptionCode, Task } from '../schema';
import { amountsOf, askedOf, comparedOf, isAmounts, solvedPicture, stepText, workOf, type WorkStep } from './amounts';
import { storyNumbers } from './story';
import { answerValues } from './forms';
import { inputSpecOf } from './state';

type LabelTask = Extract<Task, { kind: 'label-model' }>;

export interface StoryState {
  /** label-model: the card in each place. */
  lplaced: Record<string, string>;
  /** label-model: the card in hand. */
  lheld: string | null;
}
export type StoryAction = { do: 'hold'; card: string } | { do: 'fit'; slot: string };
export const STORY_ACTIONS: ReadonlySet<string> = new Set(['hold', 'fit']);

/** A task about a word problem: its drawing, or the drawings it offers, are bars of whole amounts. */
export const isStoryTask = (task: Task): boolean => isAmounts(task.model) || task.kind === 'label-model' || (task.kind === 'choose' && task.options.some((o) => isAmounts(o.model)));

/** The places of a `label-model` drawing and the card each one wants. */
export function labelPlaces(task: LabelTask): { slot: string; card: string }[] {
  const m = task.model;
  if (!isAmounts(m)) return [];
  const names = task.names ? m.bars.map((b) => ({ slot: `@${b.id}`, card: `@${b.id}` })) : [];
  return [...names, ...amountsOf(m).flatMap((a) => (a.show === 'known' ? [{ slot: a.id, card: String(a.v) }] : a.show === 'ask' ? [{ slot: a.id, card: '?' }] : []))];
}

/** The cards, as the story tells them: names, numbers, then the `?`. */
export function labelCards(task: LabelTask): string[] {
  const cards = labelPlaces(task).map((p) => p.card);
  const text = task.story?.en ?? '';
  const numbers = storyNumbers(text).map(String);
  const m = task.model;
  const at = (c: string): number => {
    if (c === '?') return 1e6;
    if (!c.startsWith('@')) return 1e4 + numbers.indexOf(c);
    const name = isAmounts(m) ? m.bars.find((b) => `@${b.id}` === c)?.label?.en : undefined;
    return name ? text.indexOf(name) : 0;
  };
  return cards.sort((a, b) => at(a) - at(b));
}

export const storyInitial = (task: Task): StoryState => ({ lplaced: {}, lheld: task.kind === 'label-model' ? (labelCards(task)[0] ?? null) : null });

export function storyReduce<S extends StoryState>(task: Task, s: S, a: StoryAction): S {
  if (task.kind !== 'label-model') return s;
  const cards = labelCards(task);
  if (a.do === 'hold') {
    if (!cards.includes(a.card)) return s;
    return { ...s, lheld: a.card, lplaced: Object.fromEntries(Object.entries(s.lplaced).filter(([, c]) => c !== a.card)) };
  }
  if (!labelPlaces(task).some((p) => p.slot === a.slot)) return s;
  const here = s.lplaced[a.slot];
  const lplaced = { ...s.lplaced };
  if (s.lheld === null) {
    if (here === undefined) return s;
    delete lplaced[a.slot];
    return { ...s, lplaced, lheld: here };
  }
  // A name goes to a bar's end, a number on a bar.
  if (s.lheld.startsWith('@') !== a.slot.startsWith('@')) return s;
  lplaced[a.slot] = s.lheld;
  const placed = Object.values(lplaced);
  return { ...s, lplaced, lheld: here ?? cards.find((c) => !placed.includes(c)) ?? null };
}

export const storyClear = <S extends StoryState>(task: Task, s: S): S => ({ ...s, ...storyInitial(task) });

export const labelDone = (task: Task, s: StoryState): boolean => task.kind === 'label-model' && labelPlaces(task).every((p) => s.lplaced[p.slot] !== undefined);
export const labelRight = (task: Task, s: StoryState): boolean => task.kind === 'label-model' && labelPlaces(task).every((p) => s.lplaced[p.slot] === p.card);

/** A drawing filled in wrong: the two bars the other way round (their names or their amounts), or cards that do not fit it. */
export function diagnoseLabels(task: Task, s: StoryState, codes: readonly MisconceptionCode[]): MisconceptionCode | null {
  if (task.kind !== 'label-model' || !isAmounts(task.model)) return null;
  const c = comparedOf(task.model);
  const want = new Map(labelPlaces(task).map((p) => [p.slot, p.card]));
  const turned = (a: string, b: string) => want.has(a) && want.has(b) && s.lplaced[a] === want.get(b) && s.lplaced[b] === want.get(a);
  const code: MisconceptionCode = c && (turned(`@${c.long.id}`, `@${c.short.id}`) || turned(c.long.id, c.short.id)) ? 'longer-bar-swapped' : 'model-mismatch';
  return codes.includes(code) ? code : null;
}

export const labelSolve = (task: Task): StoryAction[] => (task.kind === 'label-model' ? labelPlaces(task).flatMap((p): StoryAction[] => [{ do: 'hold', card: p.card }, { do: 'fit', slot: p.slot }]) : []);

export function labelSample(task: Task, text: string): StoryAction[] | null {
  if (task.kind !== 'label-model') return null;
  const [places, cards] = [labelPlaces(task).map((p) => p.slot), labelCards(task)];
  const out: StoryAction[] = [];
  for (const x of text.split(',')) {
    const m = /^(.+)=([^=]+)$/.exec(x.trim());
    if (!m) return null;
    const card = m[1]!.startsWith('@') ? `@${m[2]!}` : m[2]!;
    if (!places.includes(m[1]!) || !cards.includes(card)) return null;
    out.push({ do: 'hold', card }, { do: 'fit', slot: m[1]! });
  }
  return out;
}

/** Mono caption of a drawing being filled in: `68 → ? · 2/3`. */
export function labelLabel(task: Task, s: StoryState): string {
  if (task.kind !== 'label-model') return 'LABEL';
  return `LABEL ${labelPlaces(task).map((p) => (s.lplaced[p.slot] ?? '_').replace('@', '').toLocaleUpperCase('en')).join(' · ')}`;
}

/** The number the question asks for (`null`: a check with nothing to write). */
export function storyAnswer(task: Task): number | null {
  const spec = isAmounts(task.model) ? inputSpecOf(task) : null;
  const last = spec ? answerValues(spec).at(-1) : undefined;
  return last && 'n' in last ? last.n : null;
}

/** The working of a check that asks for a number (`null`: another check). */
export function storyWork(task: Task): WorkStep[] | null {
  const n = storyAnswer(task);
  const p = isAmounts(task.model) ? task.model : null;
  const asked = p && n !== null ? askedOf(p, n) : null;
  return p && asked ? workOf(p, asked.id) : null;
}

/** The working in number sentences, once a check is done (nothing before: the operation is the question). */
export function storyLines(task: Task, done: boolean): string[] {
  const work = done ? storyWork(task) : null;
  return work && work.length > 0 ? [work.map(stepText).join(' · ')] : [];
}

/** The drawing on show: a check's own, its `?`s worked out once its number is written. */
export const shownAmounts = (task: Task, m: AmountsModelSpec, done: boolean): AmountsModelSpec => (done && storyAnswer(task) !== null ? solvedPicture(m) : m);

/** How a story check asks (docs/97 §2.3): a practice needs five different ways, and most of its questions are an answer to write. */
export function storyWay(task: Task): string {
  const work = task.kind === 'input' ? storyWork(task) : null;
  return work ? `input:${work.map((s) => s.rel).join('+')}` : task.kind;
}
