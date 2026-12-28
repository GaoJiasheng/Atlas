/**
 * The column lesson (src/content/topics/place-value, docs/96): 9 steps of 4–5 beats (42 in all), pools of 9–10 and 9
 * practice questions; every task filed under whole-ops and proved, and its arithmetic worked again here from the numbers
 * alone; the four-digit sums; the break-ups of 1000 − 376; a sum with nothing to trade in every column step.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { describe, expect, it } from 'vitest';
import { WHOLE_SUM_CODES, mathSceneData, type SumSpec, type Task } from '../../src/engines/math-scene/schema';
import { lessonIssues, type ChapterInfo } from '../../src/engines/math-scene/validate';
import { domainOf } from '../../src/engines/math-scene/validate-values';
import { proveTask } from '../../src/engines/math-scene/lib/proof';
import { check, declaredCodes } from '../../src/engines/math-scene/lib/check';
import { sampleState } from '../../src/engines/math-scene/lib/solve';
import { properTrades, slipValue, startCounts, sumState } from '../../src/engines/math-scene/lib/sums';
import { total } from '../../src/engines/math-scene/lib/blocks';

const ROOT = join(import.meta.dirname, '../../src/content/topics/place-value');
const raw = (f: string) => readFileSync(join(ROOT, 'data', f), 'utf8');
const data = mathSceneData.parse({ lesson: JSON.parse(raw('lesson.json')), sources: JSON.parse(raw('sources.json')), glossary: JSON.parse(raw('glossary.json')) });
const lesson = data.lesson;
const files = readdirSync(join(ROOT, 'chapters'));
const text = (f: string) => readFileSync(join(ROOT, 'chapters', f), 'utf8');
const chapters: ChapterInfo[] = files.map((f) => {
  const front = parseYaml(text(f).split('---')[1]!) as { id: string; order: number; kind?: 'chapter' | 'background'; state: unknown };
  return { id: front.id, order: front.order, kind: front.kind, state: front.state };
});
const all: { where: string; task: Task }[] = [...lesson.steps.flatMap((s) => s.pool.map((task) => ({ where: s.id, task }))), ...lesson.practice.map((q) => ({ where: 'practice', task: q.task }))];
const sumOf = (task: Task): SumSpec | null => (task.model.kind === 'blocks' ? (task.model.sum ?? null) : null);
const step = (id: string) => lesson.steps.find((s) => s.id === id)!;

describe('place-value lesson', () => {
  it('has no lesson errors or warnings', () => {
    expect(lessonIssues(data, chapters)).toEqual([]);
  });

  it('has 9 steps, 42 beats, pools of 9–10 and 9 practice questions of 5 kinds', () => {
    expect(lesson.steps.map((s) => s.beats.length)).toEqual([4, 5, 4, 5, 5, 5, 5, 5, 4]);
    expect(lesson.steps.map((s) => s.pool.length)).toEqual([9, 9, 9, 10, 10, 10, 10, 10, 9]);
    expect(lesson.practice).toHaveLength(9);
    expect(new Set(lesson.practice.map((q) => q.task.kind)).size).toBe(5);
  });

  it('proves every task, all in the whole-number domain', () => {
    for (const { where, task } of all) {
      expect(domainOf(task), `${where}/${task.id}`).toBe('whole-ops');
      expect(proveTask(task), `${where}/${task.id}`).toEqual([]);
    }
  });

  it('works every sum again from its two numbers, and checks each planned slip against its number', () => {
    let worked = 0;
    for (const { where, task } of all) {
      const s = sumOf(task);
      if (!s || (task.kind !== 'work-column' && task.kind !== 'input')) continue;
      worked++;
      const right = s.op === '+' ? s.a + s.b : s.a - s.b;
      expect(right, `${where}/${task.id}`).toBeGreaterThanOrEqual(0);
      expect(right, `${where}/${task.id}`).toBeLessThanOrEqual(9999);
      if (task.kind === 'input') expect(check(task, sampleState(task, String(right))!).ok && Number((task.answer as { n: number }).n) === right, `${where}/${task.id}`).toBe(true);
      else expect(check(task, sampleState(task, String(right))!).ok, `${where}/${task.id}`).toBe(true);
      for (const w of task.feedback.wrong) {
        expect(Number(w.sample), `${where}/${task.id} ${w.when}`).toBe(slipValue(w.when, s));
        expect(Number(w.sample)).not.toBe(right);
      }
      // The sentence that shows the answer says the sum with its right number, in both languages.
      expect(task.feedback.reveal.en, task.id).toContain(String(right));
      expect(task.feedback.reveal.zh, task.id).toContain(String(right));
    }
    expect(worked).toBeGreaterThanOrEqual(35);
  });

  it('writes only true equations: a = b, in the beats, the feedback and the chapters', () => {
    const value = (e: string) => {
      const n = e.replace(/(\d) (?=\d{3}\b)/g, '$1').trim();
      if (!/^\d+( [+−×] \d+)*$/.test(n)) return null;
      return n.split(/ (?=[+−])/).reduce((sum, part) => {
        const sign = part.startsWith('−') ? -1 : 1;
        return sum + sign * part.replace(/^[+−] /, '').split(' × ').reduce((p, f) => p * Number(f), 1);
      }, 0);
    };
    const corpus = [...lesson.steps.flatMap((s) => [...s.beats.flatMap((b) => [b.equation ?? '', b.caption.en, b.caption.zh!]), ...(s.keyFacts ?? []).flatMap((k) => [k.en, k.zh!])]), ...all.flatMap(({ task: t }) => [t.feedback.correct, t.feedback.reveal, t.feedback.fallback, ...t.feedback.wrong.map((w) => w.say), ...t.hints].flatMap((x) => [x.en, x.zh!])), ...files.map(text)];
    let n = 0;
    for (const s of corpus)
      for (const m of s.matchAll(/(?<![\d+−×?] ?)\d[\d +−×]*(?: = \d[\d +−×]*)+/g)) {
        const sides = m[0].split(' = ').map(value);
        if (sides.some((v) => v === null)) continue;
        n++;
        expect(new Set(sides).size, m[0]).toBe(1);
      }
    expect(n).toBeGreaterThan(150);
  });

  it('breaks 1000 up twice and once more: 900 + 100, then 900 + 90 + 10, and it is 1000 all the way', () => {
    const [, , two, three, done] = step('across-zeros').beats.map((b) => sumState((b.model as { sum: SumSpec }).sum));
    expect(two!.mat).toEqual({ Th: 0, H: 9, T: 10, O: 0 });
    expect(three!.mat).toEqual({ Th: 0, H: 9, T: 9, O: 10 });
    expect([total(two!.mat), total(three!.mat), total(startCounts({ op: '−', a: 1000, b: 376 }))]).toEqual([1000, 1000, 1000]);
    expect(three!.above).toEqual({ Th: '0', H: '9', T: '9', O: '10' });
    expect(done!.written).toMatchObject({ O: 4, T: 2, H: 6 });
  });

  it('has a sum with nothing to trade in each column step but the two about trading again and across zeros', () => {
    for (const id of ['adding-in-columns', 'subtracting-in-columns', 'breaking-up-again']) expect(step(id).pool.some((t) => ['work-column', 'input'].includes(t.kind) && sumOf(t) && properTrades(sumOf(t)!).length === 0), id).toBe(true);
    expect(step('breaking-up-again').pool.flatMap((t) => (sumOf(t) ? [String(sumOf(t)!.a)] : [])).some((a) => a.includes('0'))).toBe(false);
    expect(step('across-zeros').pool.flatMap((t) => (sumOf(t) ? [String(sumOf(t)!.a)] : [])).every((a) => a.includes('0'))).toBe(true);
  });

  it('plans every new code in some check', () => {
    const planned = new Set(all.flatMap(({ task }) => declaredCodes(task) as string[]));
    for (const c of [...WHOLE_SUM_CODES, 'zero-placeholder', 'smaller-from-larger', 'carry-not-added', 'digits-concatenated', 'operation-swapped', 'tens-as-ones']) expect(planned.has(c), c).toBe(true);
  });

  it('names no school level, and "borrow" only once, to name it', () => {
    for (const f of files) expect(text(f)).not.toMatch(/\bP[1-6]\b|Primary (One|Two|Three|Four|Five|Six)|小[一二三四五六]|minuend|subtrahend|被减数/);
    const everything = files.map(text).join('\n') + raw('lesson.json') + raw('glossary.json');
    expect(everything.match(/borrow/gi)).toHaveLength(1);
    expect(everything.match(/借/g)).toHaveLength(1);
  });
});
