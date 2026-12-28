/**
 * The word-problem rules (docs/97 §3.1–3.4), shared by `pnpm validate` and
 * `check-pool`: a drawing's bars can be drawn and read; the story's numbers
 * are the drawing's and it asks one question; the number asked can be worked
 * out from the numbers known; every planned slip gives a number of its own;
 * a drawing to fill in has one card for each place. Build time only.
 */
import { STORY_CODES, type AmountPicture, type Beat, type StepLimits, type Task } from './schema';
import type { BilingualText } from '../../i18n';
import { AMOUNT_IDS, amountsOf, askedOf, barValue, comparedOf, isAmounts, knownOf, workOf } from './lib/amounts';
import { storyParts, storyPlain, storyNumbers } from './lib/story';
import { labelCards } from './lib/story-tasks';
import { inputSpecOf } from './lib/state';
import { answerValues } from './lib/forms';
import { diagnoseStory, storySlips } from './lib/diagnose/story';
import { longestOf } from './stage/amounts-layout';

const STORY_EN = 240;
const STORY_ZH = 90;
/** A piece shorter than this part of the drawing cannot be read (docs/97 §3.1). */
const LEAST_PIECE = 0.06;

export function pictureIssues(p: AmountPicture, limits?: StepLimits): string[] {
  const out: string[] = [];
  const ids = p.bars.flatMap((b) => [b.id, ...(b.parts ?? []).map((x) => x.id)]);
  if (new Set(ids).size !== ids.length) out.push('two bars or parts share an id');
  for (const id of ids) if ((AMOUNT_IDS as readonly string[]).includes(id)) out.push(`"${id}" is the engine's own id`);
  if (p.type === 'part-whole' ? p.bars.length !== 1 : p.bars.length !== 2) out.push(`a ${p.type} drawing has ${p.type === 'part-whole' ? 'one bar' : 'two bars'}`);
  for (const b of p.bars) {
    if ([b.v, b.parts, b.units].filter((x) => x !== undefined).length !== 1) out.push(`bar "${b.id}" needs one of v, parts or units`);
    if (b.units && !p.each) out.push(`bar "${b.id}" is drawn in units: say what one is (each)`);
    if (b.count && (b.units ?? 0) < 3) out.push(`bar "${b.id}": a number of units to find is at least 3`);
  }
  if (p.type !== 'comparison' && (p.difference || p.total || p.same)) out.push('difference, same and total are for two bars compared');
  if (p.each && !p.bars.some((b) => b.units)) out.push('each needs a bar drawn in units');
  if (p.ring && !p.bars.some((b) => b.id === p.ring && b.units)) out.push('ring names a bar of units');
  if (out.length > 0) return out;
  const c = comparedOf(p);
  if (c && c.diff === 0) out.push('two equal bars have nothing to compare');
  const longest = longestOf(p);
  const pieces = [...p.bars.flatMap((b) => b.parts?.map((x) => x.v) ?? [b.units ? p.each!.v : barValue(p, b)]), ...(c && p.difference ? [c.diff] : [])];
  for (const v of pieces) if (v / longest < LEAST_PIECE) out.push(`${v} beside ${longest} is too short to read (at least ${LEAST_PIECE * 100} %)`);
  for (const b of p.bars) for (const x of b.parts ?? []) if (x.show === undefined) out.push(`part "${x.id}" is not written`);
  const max = limits?.maxValue;
  for (const a of amountsOf(p)) if (max !== undefined && a.show && a.v > max) out.push(`${a.v} is over the step's ${max}`);
  return out;
}

/** The story's marks against the drawing it is of: every number known is told, nothing else is marked; one question. */
function storyIssues(story: BilingualText | undefined, pictures: AmountPicture[], question: boolean): string[] {
  const out: string[] = [];
  if (!story) return out;
  for (const [lang, text, max] of [['EN', story.en, STORY_EN], ['ZH', story.zh ?? '', STORY_ZH]] as const) {
    const plain = storyPlain(text);
    if (/[{}]/.test(plain)) out.push(`${lang} story: a mark is {k:350} or {q:How many …?}`);
    if ([...plain].length > max) out.push(`${lang} story is ${[...plain].length} characters (≤ ${max})`);
    const sentences = plain.split(/(?<=[.?。？])\s*/).filter((s) => s.trim()).length;
    if (sentences > 3) out.push(`${lang} story has ${sentences} sentences (≤ 3)`);
    const asks = storyParts(text).filter((x) => x.kind === 'q').length;
    if (question ? asks !== 1 : asks > 1) out.push(`${lang} story marks ${asks} questions (one)`);
    const told = storyNumbers(text);
    if (told.some((n) => Number.isNaN(n))) out.push(`${lang} story marks something that is not a number with {k:…}`);
    for (const p of pictures) {
      // A number of units is told too ("4 boxes", "3 times as many").
      const units = p.bars.flatMap((b) => (b.units && b.units > 1 && (b.count ?? 'known') === 'known' ? [b.units] : []));
      for (const a of knownOf(p)) if (a.role !== 'bar' || !p.bars.find((b) => b.id === a.id)?.parts) if (!told.includes(a.v)) out.push(`${lang} story does not tell ${a.v}`);
      for (const n of units) if (!told.includes(n)) out.push(`${lang} story does not tell ${n} (units)`);
    }
  }
  if (story.zh && storyNumbers(story.en).slice().sort().join() !== storyNumbers(story.zh).slice().sort().join()) out.push('the EN and ZH stories tell different numbers');
  return out;
}

export function storyBeatIssues(beat: Beat, limits?: StepLimits): string[] {
  const m = beat.model;
  if (!isAmounts(m)) return beat.story ? ['story is for a drawing of amounts'] : [];
  const pictures = [m, ...(m.pair ? [m.pair] : [])];
  return [...pictures.flatMap((p) => pictureIssues(p, limits)), ...storyIssues(beat.story, m.pair ? [] : [m], false), ...(beat.under ? ['two drawings of amounts stand side by side: pair'] : [])];
}

export function storyTaskIssues(task: Task, limits?: StepLimits): string[] {
  const out: string[] = [];
  const m = task.model;
  if (!isAmounts(m)) return ['a word problem needs a drawing of amounts'];
  const options = task.kind === 'choose' ? task.options.flatMap((o) => (isAmounts(o.model) ? [o.model] : [])) : [];
  out.push(...[m, ...(m.pair ? [m.pair] : []), ...options].flatMap((p) => pictureIssues(p, limits)));
  if (out.length > 0) return out;
  if (!task.story) out.push('a word problem needs its story');
  if (task.kind !== 'choose' && task.kind !== 'input' && task.kind !== 'label-model') return [...out, `a ${task.kind} task is not one for a word problem`];
  // A choice may have a story without a question, or a number that is not needed.
  out.push(...storyIssues(task.story, options.length > 0 || task.kind === 'choose' ? [] : [m], task.kind !== 'choose'));
  if (m.ghost && task.kind !== 'choose') out.push('a slip is drawn on a beat or a choice, not on a check to work out');
  if (task.kind === 'label-model') {
    const cards = labelCards(task);
    if (new Set(cards).size !== cards.length) out.push(`two cards are the same (${cards.join(' ')})`);
    if (cards.filter((c) => !c.startsWith('@')).length < 2) out.push('a drawing to fill in has at least two numbers or a ?');
    if (task.names && m.bars.some((b) => !b.label)) out.push('names: every bar needs its name');
  }
  const spec = inputSpecOf(task);
  if (!spec) return out;
  if (spec.form !== 'whole') out.push(`form ${spec.form} (a word problem is answered with a whole number)`);
  if (spec.op || spec.sentence) out.push('op and sentence print the working: the operation is the question');
  const answers = answerValues(spec).map((a) => ('n' in a ? a.n : NaN));
  if (answers.length > 1 && spec.boxNames?.length !== answers.length) out.push(`${answers.length} boxes need ${answers.length} names`);
  const right = answers.at(-1)!;
  for (const n of answers) if (!askedOf(m, n)) out.push(`${n} is not a ? on the drawing`);
  const asked = askedOf(m, right);
  if (!asked) return out;
  const work = workOf(m, asked.id);
  if (!work || work.length === 0) return [...out, `${right} cannot be worked out from the numbers on the drawing`];
  if (answers.length > 1 && work.at(-2)?.r !== answers.at(-2)) out.push(`the step before the answer gives ${work.at(-2)?.r}, not ${answers.at(-2)}`);
  for (const s of work) if ((s.op === '+' ? s.nums.reduce((a, b) => a + b) : s.op === '−' ? s.nums.reduce((a, b) => a - b) : s.op === '×' ? s.nums[0]! * s.nums[1]! : s.nums[0]! / s.nums[1]!) !== s.r) out.push(`${s.nums.join(s.op)} is not ${s.r}`);
  const codes = task.feedback.wrong.map((w) => w.when);
  const wrong = new Map<number, string>();
  for (const w of task.feedback.wrong) {
    if ((STORY_CODES as readonly string[]).includes(w.when) || w.when === 'operation-swapped' || w.when === 'added-not-multiplied') {
      if (w.when === 'model-mismatch' || w.when === 'longer-bar-swapped') {
        if (task.kind !== 'label-model') out.push(`"${w.when}" is for a drawing chosen or filled in`);
        continue;
      }
      const n = Number(/(\d+)\s*$/.exec(w.sample ?? '')?.[1] ?? NaN);
      if (!storySlips(w.when, m, right).includes(n)) out.push(`"${w.when}" gives ${storySlips(w.when, m, right).join(' or ') || 'nothing here'}, not ${n}`);
      if (n === right) out.push(`"${w.when}" gives the right answer`);
      if (wrong.has(n)) out.push(`"${w.when}" and "${wrong.get(n)}" both give ${n}`);
      wrong.set(n, w.when);
      if (diagnoseStory(codes, m, right, n) !== w.when) out.push(`${n} is taken for ${diagnoseStory(codes, m, right, n)}, planned as "${w.when}"`);
    } else out.push(`"${w.when}" is not a word-problem code`);
  }
  return out;
}
