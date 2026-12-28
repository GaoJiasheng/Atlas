/** What a wrong answer to a word problem shows (docs/97 §2.1): each code on two stories, and on one where it does not hold. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STORY_CODES, mathSceneData, type AmountPicture, type MisconceptionCode, type Task } from '../../src/engines/math-scene/schema';
import { diagnoseStory, storySlips } from '../../src/engines/math-scene/lib/diagnose/story';
import { diagnoseLabels, labelCards, labelDone, labelPlaces, labelRight, labelSample, labelSolve, storyInitial, storyLines, storyReduce, type StoryState } from '../../src/engines/math-scene/lib/story-tasks';

const cmp = (a: number, b: number, asks: { a?: boolean; b?: boolean; difference?: 'known' | 'ask'; total?: 'known' | 'ask' }): AmountPicture => ({
  type: 'comparison',
  bars: [{ id: 'a', v: a, show: asks.a ? 'ask' : 'known' }, { id: 'b', v: b, show: asks.b ? 'ask' : 'known' }],
  difference: asks.difference ?? 'known',
  total: asks.total,
});
const units = (n: number, each: number, given: 'total' | 'difference', big = false): AmountPicture => ({ type: 'comparison', bars: [{ id: 'one', units: 1, ...(big ? {} : { show: 'ask' as const }) }, { id: 'many', units: n, ...(big ? { show: 'ask' as const } : {}) }], each: { v: each }, [given]: 'known' });
const groups = (n: number, each: number, asked: 'whole' | 'each'): AmountPicture => ({ type: 'part-whole', bars: [{ id: 'all', units: n, show: asked === 'whole' ? 'ask' : 'known' }], each: { v: each, show: asked === 'each' ? 'ask' : 'known' } });
const part: AmountPicture = { type: 'part-whole', bars: [{ id: 'all', show: 'known', parts: [{ id: 'x', v: 456, show: 'known' }, { id: 'y', v: 347, show: 'ask' }] }] };

describe('numbers written down', () => {
  it.each<[MisconceptionCode, AmountPicture, number, number]>([
    ['operation-swapped', part, 347, 1259],
    ['operation-swapped', cmp(215, 147, { b: true }), 147, 283],
    ['keyword-operation', cmp(230, 145, { b: true }), 145, 315],
    ['keyword-operation', cmp(134, 98, { a: true }), 134, 62],
    ['added-not-multiplied', groups(6, 24, 'whole'), 144, 30],
    ['added-not-multiplied', groups(4, 24, 'each'), 24, 92],
    ['first-step-only', cmp(185, 107, { b: true, total: 'ask' }), 292, 107],
    ['first-step-only', cmp(345, 275, { a: true, difference: 'ask', total: 'known' }), 70, 345],
    ['all-numbers-added', cmp(185, 107, { b: true, total: 'ask' }), 292, 263],
    ['all-numbers-added', cmp(350, 230, { b: true, total: 'ask' }), 580, 470],
    ['units-miscounted', units(5, 40, 'total'), 40, 48],
    ['units-miscounted', units(3, 24, 'difference'), 24, 16],
    ['asked-for-other', units(5, 40, 'total'), 40, 200],
    ['asked-for-other', units(3, 30, 'total'), 30, 90],
  ])('%s', (code, p, right, wrong) => {
    expect(storySlips(code, p, right)).toContain(wrong);
    expect(diagnoseStory([code], p, right, wrong)).toBe(code);
    expect(diagnoseStory([code], p, right, right)).toBeNull();
    expect(diagnoseStory([code], p, right, wrong + 1)).toBeNull();
  });

  it.each<[MisconceptionCode, AmountPicture, number]>([
    ['keyword-operation', part, 347],
    ['first-step-only', part, 347],
    ['units-miscounted', cmp(230, 145, { b: true }), 145],
    ['added-not-multiplied', cmp(230, 145, { b: true }), 145],
    ['operation-swapped', groups(6, 24, 'whole'), 144],
    ['model-mismatch', part, 347],
    ['longer-bar-swapped', cmp(230, 145, { b: true }), 145],
  ])('%s does not hold for every story', (code, p, right) => {
    expect(storySlips(code, p, right)).toEqual([]);
  });

  it('takes 1 unit alone for the first step when the larger amount is asked', () => {
    expect(diagnoseStory(['first-step-only'], units(3, 60, 'total', true), 180, 60)).toBe('first-step-only');
  });
});

const lesson = mathSceneData.shape.lesson.parse(JSON.parse(readFileSync(join(import.meta.dirname, '../../src/content/topics/bar-model-problems/data/lesson.json'), 'utf8')));
const all: Task[] = [...lesson.steps.flatMap((s) => s.pool), ...lesson.practice.map((q) => q.task)];
const byId = (id: string) => all.find((t) => t.id === id)!;
const play = (task: Task, sample: string): StoryState => labelSample(task, sample)!.reduce<StoryState>((s, a) => storyReduce(task, s, a), storyInitial(task));

describe('a drawing filled in (label-model)', () => {
  const named = byId('label-stamps-more');
  const plain = byId('label-shells');
  const codes: MisconceptionCode[] = ['longer-bar-swapped', 'model-mismatch'];

  it('deals the cards as the story tells them, the ? last', () => {
    expect(labelCards(named as never)).toEqual(['@hui-min', '@arjun', '120', '45', '?']);
    expect(labelPlaces(named as never).map((p) => p.slot)).toEqual(['@hui-min', '@arjun', 'hui-min', 'arjun', 'difference']);
  });

  it('is right only with every card in its place', () => {
    const done = labelSolve(plain).reduce<StoryState>((s, a) => storyReduce(plain, s, a), storyInitial(plain));
    expect(labelRight(plain, done)).toBe(true);
    const less = storyReduce(plain, done, { do: 'hold', card: '?' });
    expect(labelDone(plain, less)).toBe(false);
    expect(less.lheld).toBe('?');
  });

  it('swaps a card with the one that is there, and takes a placed one up again', () => {
    let s = storyReduce(plain, storyInitial(plain), { do: 'fit', slot: 'mei-ling' });
    expect(s.lplaced).toEqual({ 'mei-ling': '152' });
    s = storyReduce(plain, s, { do: 'fit', slot: 'mei-ling' });
    expect(s.lheld).toBe('152');
    s = storyReduce(plain, { ...s, lheld: null }, { do: 'fit', slot: 'mei-ling' });
    expect(s).toMatchObject({ lplaced: {}, lheld: '97' });
  });

  it('keeps names off the bars and numbers off the names', () => {
    const s = storyInitial(named);
    expect(storyReduce(named, s, { do: 'fit', slot: 'difference' })).toBe(s);
    const held = storyReduce(named, s, { do: 'hold', card: '45' });
    expect(storyReduce(named, held, { do: 'fit', slot: '@arjun' })).toBe(held);
  });

  it('tells two bars the other way round from cards that do not fit', () => {
    expect(diagnoseLabels(plain, play(plain, 'mei-ling=97,hafiz=152,difference=?'), codes)).toBe('longer-bar-swapped');
    expect(diagnoseLabels(named, play(named, '@arjun=hui-min,@hui-min=arjun,arjun=?,hui-min=120,difference=45'), codes)).toBe('longer-bar-swapped');
    expect(diagnoseLabels(plain, play(plain, 'mei-ling=152,hafiz=?,difference=97'), codes)).toBe('model-mismatch');
    expect(diagnoseLabels(plain, play(plain, 'mei-ling=152,hafiz=?,difference=97'), ['longer-bar-swapped'])).toBeNull();
  });
});

it('every code of the lesson is planned somewhere, and the working is not printed before a check is done', () => {
  const planned = new Set(all.flatMap((t) => t.feedback.wrong.map((w) => w.when)));
  for (const c of STORY_CODES) expect(planned.has(c), c).toBe(true);
  for (const t of all) expect(storyLines(t, false), t.id).toEqual([]);
  expect(storyLines(byId('juice-all-day'), true)).toEqual(['240 − 75 = 165 · 240 + 165 = 405']);
});
