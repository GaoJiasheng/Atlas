/**
 * The word-problem lesson (src/content/topics/bar-model-problems, docs/97): 9 steps, 40 beats, 83 checks and 8 practice
 * questions; every number worked again from the drawing alone; step 04 mixes its wordings so that no new "more → add" rule
 * can be learnt; no keyword rules in the text; the four questions are the same in every chapter.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { describe, expect, it } from 'vitest';
import { STORY_CODES, mathSceneData, type AmountPicture, type Task } from '../../src/engines/math-scene/schema';
import { lessonIssues, type ChapterInfo } from '../../src/engines/math-scene/validate';
import { domainOf } from '../../src/engines/math-scene/validate-values';
import { proveTask } from '../../src/engines/math-scene/lib/proof';
import { barValue, isAmounts } from '../../src/engines/math-scene/lib/amounts';
import { storyAnswer, storyWork } from '../../src/engines/math-scene/lib/story-tasks';
import { storyNumbers, storyPlain } from '../../src/engines/math-scene/lib/story';
import { check, declaredCodes } from '../../src/engines/math-scene/lib/check';
import { sampleState } from '../../src/engines/math-scene/lib/solve';
import en from '../../src/i18n/ui.en.json';
import zh from '../../src/i18n/ui.zh.json';

const ROOT = join(import.meta.dirname, '../../src/content/topics/bar-model-problems');
const raw = (f: string) => readFileSync(join(ROOT, 'data', f), 'utf8');
const data = mathSceneData.parse({ lesson: JSON.parse(raw('lesson.json')), sources: JSON.parse(raw('sources.json')), glossary: JSON.parse(raw('glossary.json')) });
const lesson = data.lesson;
const files = readdirSync(join(ROOT, 'chapters'));
const text = (f: string) => readFileSync(join(ROOT, 'chapters', f), 'utf8');
const chapters: ChapterInfo[] = files.map((f) => {
  const front = parseYaml(text(f).split('---')[1]!) as { id: string; order: number; kind?: 'chapter' | 'background'; state: unknown };
  return { id: front.id, order: front.order, kind: front.kind, state: front.state };
});
const step = (id: string) => lesson.steps.find((s) => s.id === id)!;
const all: { where: string; task: Task }[] = [...lesson.steps.flatMap((s) => s.pool.map((task) => ({ where: s.id, task }))), ...lesson.practice.map((q) => ({ where: 'practice', task: q.task }))];

/** The answer again, by trying: put the numbers of the drawing's own bars together without the engine's working. */
function answers(p: AmountPicture): number[] {
  const v = p.bars.map((b) => barValue(p, b));
  const out: number[] = [];
  p.bars.forEach((b, i) => {
    if (b.show === 'ask') out.push(v[i]!);
    for (const x of b.parts ?? []) if (x.show === 'ask') out.push(v[i]! - b.parts!.filter((y) => y !== x).reduce((n, y) => n + y.v, 0));
    if (b.count === 'ask') out.push(v[i]! / p.each!.v);
  });
  if (p.each?.show === 'ask') out.push(p.each.v);
  if (p.difference === 'ask') out.push(Math.abs(v[0]! - v[1]!));
  if (p.total === 'ask') out.push(v[0]! + v[1]!);
  return out;
}

describe('bar-model-problems lesson', () => {
  it('has no lesson errors or warnings', () => {
    expect(lessonIssues(data, chapters)).toEqual([]);
  });

  it('has the steps, beats and pools of the spec', () => {
    expect(lesson.steps.map((s) => [s.id, s.beats.length, s.pool.length])).toEqual([
      ['what-is-it-asking', 4, 8],
      ['parts-and-whole', 4, 10],
      ['finding-the-difference', 4, 9],
      ['more-than-fewer-than', 5, 10],
      ['equal-parts', 4, 9],
      ['times-as-many', 5, 10],
      ['two-steps', 5, 10],
      ['how-many-units', 5, 9],
      ['does-it-fit', 4, 8],
    ]);
    expect(lesson.practice).toHaveLength(8);
    const kinds = (id: string) => ['label-model', 'input', 'choose'].map((k) => step(id).pool.filter((t) => t.kind === k).length);
    expect(['parts-and-whole', 'finding-the-difference', 'more-than-fewer-than', 'equal-parts', 'times-as-many', 'two-steps', 'how-many-units'].map(kinds)).toEqual([[3, 5, 2], [4, 5, 0], [3, 4, 3], [0, 6, 3], [3, 5, 2], [0, 6, 4], [0, 6, 3]]);
  });

  it('proves every task, all in the whole-number domain, and every planned slip gives its own feedback', () => {
    for (const { where, task } of all) {
      expect(domainOf(task), `${where}/${task.id}`).toBe('whole-ops');
      expect(proveTask(task), `${where}/${task.id}`).toEqual([]);
      for (const w of task.feedback.wrong) {
        const s = sampleState(task, w.sample!)!;
        expect(check(task, s), `${where}/${task.id} ${w.when}`).toMatchObject({ ok: false, code: w.when });
      }
      expect(declaredCodes(task).length, `${where}/${task.id}`).toBeGreaterThan(0);
    }
    const planned = new Set(all.flatMap(({ task }) => task.feedback.wrong.map((w) => w.when)));
    for (const c of STORY_CODES) expect(planned.has(c), c).toBe(true);
  });

  it('answers each story with the number its drawing asks for, by working that starts from the story\'s own numbers', () => {
    let worked = 0;
    for (const { where, task } of all) {
      const n = storyAnswer(task);
      if (n === null || !isAmounts(task.model)) continue;
      worked++;
      const at = `${where}/${task.id}`;
      expect(answers(task.model), at).toContain(n);
      expect(Number.isInteger(n) && n > 0 && n <= 1000, at).toBe(true);
      const have = new Set([...storyNumbers(task.story!.en), ...(at.includes('units') || where === 'practice' || where === 'how-many-units' ? [1, 2, 3, 4, 5, 6] : [])]);
      for (const s of storyWork(task)!) {
        const [a, ...rest] = s.nums as [number, ...number[]];
        const r = s.op === '+' ? rest.reduce((x, y) => x + y, a) : s.op === '−' ? rest.reduce((x, y) => x - y, a) : s.op === '×' ? a * rest[0]! : a / rest[0]!;
        expect(r, `${at}: ${s.nums.join(s.op)}`).toBe(s.r);
        for (const x of s.nums) expect(have.has(x), `${at}: ${x} comes from the story or the step before`).toBe(true);
        have.add(s.r);
        if (s.op === '÷' || s.op === '×') expect(Math.min(...s.nums), at).toBeLessThanOrEqual(9);
      }
    }
    expect(worked).toBe(5 + 1 + 5 + 1 + 4 + 6 + 5 + 1 + 6 + 6 + 7);
  });

  it('mixes the wordings of step 04: more and fewer, with and against the operation, half each', () => {
    const pool = step('more-than-fewer-than').pool.map((t) => {
      const story = storyPlain(t.story!.en);
      const p = t.model as AmountPicture;
      const asked = p.bars.findIndex((b) => b.show === 'ask');
      const adds = barValue(p, p.bars[asked]!) > barValue(p, p.bars[1 - asked]!);
      return { id: t.id, more: /\d+ more /.test(story), fewer: /\d+ fewer /.test(story), adds };
    });
    for (const t of pool) expect(t.more, t.id).toBe(!t.fewer);
    expect(pool.filter((t) => t.more)).toHaveLength(5);
    expect(pool.filter((t) => t.more === t.adds)).toHaveLength(5);
  });

  it('gives no keyword rule and names no level, and the fixed sentence stands in step 04', () => {
    const prose = [...files.map(text), JSON.stringify(lesson.steps.map((s) => [s.beats, s.pool, s.keyFacts])), JSON.stringify(lesson.practice)].join('\n');
    expect(prose).not.toMatch(/altogether["”']? (means|tells you to) (add|\+)|(see|spot) ["“]?(altogether|more)["”]?,? (then )?add/i);
    expect(prose).not.toMatch(/看到“(一共|多|少)”就[加减]/);
    expect(prose).not.toMatch(/\b(easy|wrong answer|well done|great)\b|错了|太棒|[!！]/i);
    expect(prose).not.toMatch(/\bP[1-6]\b|Primary (One|Two|Three|Four)|小[一二三四五六]年?级?[^孩朋时个段格]/);
    expect(prose).not.toMatch(/\$\d|\b(he|she|his|her|him|hers)\b|她|(?<!其)他/i);
    const four = text('04-more-than-fewer-than.mdx');
    expect(four).toContain('Find out who has more before you choose + or −.');
    expect(four).toContain('先看谁多，再决定加还是减。');
  });

  it('starts every chapter that teaches with the same four questions, and the stage lists the same', () => {
    const q = (d: Record<string, string>) => [1, 2, 3, 4].map((n) => `${n}. ${d[`math.story.q${n}`]}`).join('\n');
    for (const f of files.filter((x) => !/^(00|10)-/.test(x))) {
      expect(text(f).split('<Lang en>\n\n')[1]!.startsWith(q(en as Record<string, string>)), f).toBe(true);
      expect(text(f).split('<Lang zh>\n\n')[1]!.startsWith(q(zh as Record<string, string>)), f).toBe(true);
    }
  });
});
