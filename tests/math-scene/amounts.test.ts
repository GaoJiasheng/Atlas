/** Whole amounts drawn as bars (docs/97 §3.1): the numbers of a drawing, and the working from the known to the asked. */
import { describe, expect, it } from 'vitest';
import type { AmountPicture } from '../../src/engines/math-scene/schema';
import { amountsOf, askedOf, comparedOf, knownOf, solvedPicture, stepText, workOf } from '../../src/engines/math-scene/lib/amounts';
import { storyNumbers, storyParts, storyPlain } from '../../src/engines/math-scene/lib/story';

const parts = (a: number, b: number, asked: 'whole' | 'part'): AmountPicture => ({
  type: 'part-whole',
  bars: [{ id: 'all', show: asked === 'whole' ? 'ask' : 'known', parts: [{ id: 'a', v: a, show: 'known' }, { id: 'b', v: b, show: asked === 'whole' ? 'known' : 'ask' }] }],
});
const compared = (over: Partial<AmountPicture> = {}, a: Partial<AmountPicture['bars'][number]> = {}, b: Partial<AmountPicture['bars'][number]> = {}): AmountPicture => ({
  type: 'comparison',
  bars: [{ id: 'morning', v: 350, show: 'known', ...a }, { id: 'afternoon', v: 230, show: 'ask', ...b }],
  difference: 'known',
  ...over,
});
const units = (big: number, each: number, over: Partial<AmountPicture> = {}): AmountPicture => ({ type: 'comparison', bars: [{ id: 'one', units: 1, show: 'ask' }, { id: 'many', units: big }], each: { v: each }, ...over });
const work = (p: AmountPicture, v?: number) => workOf(p, askedOf(p, v)!.id)?.map(stepText);

describe('amounts of a drawing', () => {
  it('works the difference and the total out of the two bars, whichever comes first', () => {
    const p = compared();
    expect(comparedOf(p)).toMatchObject({ long: { id: 'morning' }, short: { id: 'afternoon' }, diff: 120 });
    expect(comparedOf({ ...p, bars: [...p.bars].reverse() })).toMatchObject({ long: { id: 'morning' }, diff: 120 });
    expect(amountsOf(p).find((a) => a.id === 'total')?.v).toBe(580);
    expect(comparedOf(parts(1, 2, 'whole'))).toBeNull();
  });

  it('knows which ? the question is about: the one that ends the working', () => {
    expect(askedOf(compared({ total: 'ask' }))).toMatchObject({ id: 'total', v: 580 });
    expect(askedOf(compared({ total: 'ask' }), 230)).toMatchObject({ id: 'afternoon' });
    expect(askedOf(compared({}, {}, { show: 'known' }))).toBeNull();
  });

  it('counts what is known once, not the stretch that repeats the shorter bar', () => {
    expect(knownOf(compared({ same: 'known' })).map((a) => a.v)).toEqual([350, 120]);
  });

  it('writes the answers where the ?s were and leaves the rest', () => {
    const p = solvedPicture(compared({ total: 'ask' }));
    expect(p.bars.map((b) => b.show)).toEqual(['known', 'found']);
    expect(p.total).toBe('found');
    expect(p.difference).toBe('known');
  });
});

describe('the working', () => {
  it('adds parts and takes a part away', () => {
    expect(work(parts(245, 128, 'whole'))).toEqual(['245 + 128 = 373']);
    expect(work(parts(135, 105, 'part'))).toEqual(['240 − 135 = 105']);
  });

  it('adds for the longer bar and subtracts for the shorter, whatever the words say', () => {
    expect(work(compared())).toEqual(['350 − 120 = 230']);
    expect(work(compared({}, { show: 'ask' }, { show: 'known' }))).toEqual(['230 + 120 = 350']);
  });

  it('takes two steps for a total that needs a bar first', () => {
    expect(work(compared({ total: 'ask' }))).toEqual(['350 − 120 = 230', '350 + 230 = 580']);
    expect(work(compared({ total: 'known', difference: 'ask' }))).toEqual(['580 − 350 = 230', '350 − 230 = 120']);
  });

  it('shares a total over every unit, and a difference over the units of the gap', () => {
    expect(work(units(3, 45, { total: 'known' }))).toEqual(['180 ÷ 4 = 45']);
    expect(work(units(3, 45, { difference: 'known' }))).toEqual(['90 ÷ 2 = 45']);
    const both: AmountPicture = { ...units(3, 45, { total: 'known' }), bars: [{ id: 'one', units: 1 }, { id: 'many', units: 3, show: 'ask' }] };
    expect(work(both)).toEqual(['180 ÷ 4 = 45', '45 × 3 = 135']);
  });

  it('finds one unit, the whole, or how many units', () => {
    const p = (each: 'ask' | 'known', whole: 'ask' | 'known', count?: 'ask'): AmountPicture => ({ type: 'part-whole', bars: [{ id: 'all', units: 8, show: whole, count }], each: { v: 6, show: each } });
    expect(work(p('known', 'ask'))).toEqual(['6 × 8 = 48']);
    expect(work(p('ask', 'known'))).toEqual(['48 ÷ 8 = 6']);
    expect(work(p('known', 'known', 'ask'))).toEqual(['48 ÷ 6 = 8']);
  });

  it('says so when the drawing does not give enough', () => {
    expect(workOf(compared({ difference: 'ask' }), 'afternoon')).toBeNull();
  });
});

describe('story text', () => {
  const s = 'It sold {k:350} buns. {q:How many altogether?}';
  it('splits its marks and reads as plain text without them', () => {
    expect(storyParts(s).map((x) => x.kind)).toEqual(['text', 'k', 'text', 'q']);
    expect(storyPlain(s)).toBe('It sold 350 buns. How many altogether?');
    expect(storyNumbers(s)).toEqual([350]);
    expect(storyPlain('No marks.')).toBe('No marks.');
  });
});
