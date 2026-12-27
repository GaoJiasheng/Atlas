/**
 * The volume lesson (src/content/topics/volume, docs/81): 6 steps of 4–5 beats (26 in all), pools of 9–10 and 8
 * practice questions; every task filed under the volume domain and proved; every volume code planned by a check;
 * no cm³ ↔ m³ conversion, no question that works back from a volume.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { describe, expect, it } from 'vitest';
import { VOLUME_CODES, mathSceneData, type Task } from '../../src/engines/math-scene/schema';
import { lessonIssues, type ChapterInfo } from '../../src/engines/math-scene/validate';
import { domainOf } from '../../src/engines/math-scene/validate-values';
import { proveTask } from '../../src/engines/math-scene/lib/proof';
import { declaredCodes } from '../../src/engines/math-scene/lib/check';

const ROOT = join(import.meta.dirname, '../../src/content/topics/volume');
const raw = (f: string) => readFileSync(join(ROOT, 'data', f), 'utf8');
const data = mathSceneData.parse({ lesson: JSON.parse(raw('lesson.json')), sources: JSON.parse(raw('sources.json')), glossary: JSON.parse(raw('glossary.json')) });
const lesson = data.lesson;
const files = readdirSync(join(ROOT, 'chapters'));
const chapters: ChapterInfo[] = files.map((f) => {
  const front = parseYaml(readFileSync(join(ROOT, 'chapters', f), 'utf8').split('---')[1]!) as { id: string; order: number; kind?: 'chapter' | 'background'; state: unknown };
  return { id: front.id, order: front.order, kind: front.kind, state: front.state };
});
const all: { where: string; task: Task }[] = [...lesson.steps.flatMap((s) => s.pool.map((task) => ({ where: s.id, task }))), ...lesson.practice.map((q) => ({ where: 'practice', task: q.task }))];

describe('volume lesson', () => {
  it('has no lesson errors or warnings', () => {
    expect(lessonIssues(data, chapters)).toEqual([]);
  });
  it('has 6 steps, 26 beats, pools of 9–10 and 8 practice questions', () => {
    expect(lesson.steps).toHaveLength(6);
    expect(lesson.steps.reduce((n, s) => n + s.beats.length, 0)).toBe(26);
    expect(lesson.steps.map((s) => s.pool.length)).toEqual([9, 9, 9, 10, 9, 10]);
    expect(lesson.practice).toHaveLength(8);
  });
  it('proves every task, all in the volume domain', () => {
    for (const { where, task } of all) {
      expect(domainOf(task), `${where}/${task.id}`).toBe('volume');
      expect(proveTask(task), `${where}/${task.id}`).toEqual([]);
    }
  });
  it('plans every volume code in some check, and the factor between litres and cm³ more than twice', () => {
    const planned = all.map(({ task }) => declaredCodes(task) as string[]);
    for (const c of VOLUME_CODES) expect(planned.some((p) => p.includes(c)), c).toBe(true);
    expect(planned.filter((p) => p.includes('unit-factor-wrong')).length).toBeGreaterThan(2);
  });
  it('keeps to the syllabus: no conversion between cm³ and m³', () => {
    for (const { where, task } of all) {
      const text = JSON.stringify(task.prompt);
      expect(text.includes('cm3') && /\bm3/.test(text), `${where}/${task.id}`).toBe(false);
    }
  });
  it('names no school level in the chapters', () => {
    for (const f of files) expect(readFileSync(join(ROOT, 'chapters', f), 'utf8')).not.toMatch(/\bP[1-6]\b|Primary (One|Two|Three|Four|Five|Six)|小[一二三四五六]/);
  });
});
