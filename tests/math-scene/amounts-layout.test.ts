/** The bar model's layout (docs/97 §3.1, §8): lengths go by the numbers, bars start from one line, places to tap are 44 px and apart. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { mathSceneData, type AmountPicture, type Task } from '../../src/engines/math-scene/schema';
import { barValue, comparedOf, isAmounts } from '../../src/engines/math-scene/lib/amounts';
import { labelPlaces } from '../../src/engines/math-scene/lib/story-tasks';
import { TOUCH, layoutAmounts, longestOf, type LayoutOptions } from '../../src/engines/math-scene/stage/amounts-layout';
import type { Rect } from '../../src/engines/math-scene/stage/layout';

const lesson = mathSceneData.shape.lesson.parse(JSON.parse(readFileSync(join(import.meta.dirname, '../../src/content/topics/bar-model-problems/data/lesson.json'), 'utf8')));
const tasks: Task[] = [...lesson.steps.flatMap((s) => s.pool), ...lesson.practice.map((q) => q.task)];
const pictures: { where: string; p: AmountPicture }[] = [
  ...lesson.steps.flatMap((s) => s.beats.flatMap((b, i) => (isAmounts(b.model) ? [b.model, ...(b.model.pair ? [b.model.pair] : [])].map((p) => ({ where: `${s.id} beat ${i + 1}`, p })) : []))),
  ...tasks.flatMap((t) => (isAmounts(t.model) ? [{ where: t.id, p: t.model as AmountPicture }] : [])),
  ...tasks.flatMap((t) => (t.kind === 'choose' ? t.options.flatMap((o) => (isAmounts(o.model) ? [{ where: `${t.id}/${o.id}`, p: o.model as AmountPicture }] : [])) : [])),
];
const SIZES = [
  ['desktop', { x: 0, y: 0, w: 900, h: 420 }],
  ['iPad', { x: 0, y: 0, w: 640, h: 380 }],
  ['phone', { x: 0, y: 0, w: 340, h: 260 }],
] as const;
const text = (x: { en: string; zh: string }) => x.en;
const overlap = (a: Rect, b: Rect) => a.x + a.w > b.x + 0.5 && b.x + b.w > a.x + 0.5 && a.y + a.h > b.y + 0.5 && b.y + b.h > a.y + 0.5;

describe.each(SIZES)('bar model at %s size', (_, box) => {
  it('draws every bar as long as its number, from one line on the left', () => {
    for (const { where, p } of pictures) {
      const L = layoutAmounts(p, box, { text });
      const perOne: number[] = [];
      const starts: number[] = [];
      for (const b of p.bars) {
        const own = L.segs.filter((s) => s.key === b.id || s.key.startsWith(`${b.id}.`) || b.parts?.some((x) => x.id === s.key));
        const from = Math.min(...own.map((s) => s.x));
        perOne.push((Math.max(...own.map((s) => s.x + s.w)) - from) / barValue(p, b));
        starts.push(from);
        for (const x of b.parts ?? []) perOne.push(L.segs.find((s) => s.key === x.id)!.w / x.v);
      }
      for (const k of perOne) expect(k / perOne[0]!, where).toBeCloseTo(1, 6);
      if (p.type !== 'loose') for (const x of starts) expect(x, where).toBeCloseTo(starts[0]!, 6);
      const c = comparedOf(p);
      const gap = L.boxes.find((b) => b.kind === 'difference');
      if (c && gap) expect(gap.rect.w / c.diff, where).toBeCloseTo(perOne[0]!, 6);
      const ghost = L.boxes.find((b) => b.kind === 'ghost');
      if (ghost) expect(ghost.rect.w / p.ghost!.v, where).toBeCloseTo(perOne[0]!, 6);
      expect(perOne[0]! * longestOf(p), where).toBeLessThanOrEqual(box.w + 0.5);
    }
  });

  it('writes one mark for each amount shown, none on another', () => {
    for (const { where, p } of pictures) {
      const marks = layoutAmounts(p, box, { text }).marks;
      expect(new Set(marks.map((m) => m.id)).size, where).toBe(marks.length);
      const at = marks.map((m) => ({ id: m.id, w: (m.show === 'ask' ? 1 : String(m.v).length) * 0.6 * m.size, h: m.size, x: m.x - ((m.show === 'ask' ? 1 : String(m.v).length) * 0.6 * m.size) / 2, y: m.y - m.size / 2 }));
      at.forEach((a, i) => at.slice(i + 1).forEach((b) => expect(overlap(a, b), `${where}: ${a.id} on ${b.id}`).toBe(false)));
    }
  });

  it('gives a drawing to fill in places of at least 44 px, inside the stage and apart from one another', () => {
    for (const t of tasks) {
      if (t.kind !== 'label-model' || !isAmounts(t.model)) continue;
      const o: LayoutOptions = { slots: true, nameSlots: t.names, text };
      const L = layoutAmounts(t.model, box, o);
      const want = labelPlaces(t).map((x) => x.slot);
      const places = [...L.names.flatMap((n) => (n.slot ? [{ id: `@${n.key}`, r: n.slot }] : [])), ...L.marks.map((m) => ({ id: m.id, r: m.slot }))].filter((x) => want.includes(x.id));
      expect(places.map((x) => x.id).sort(), t.id).toEqual([...want].sort());
      for (const { id, r } of places) {
        expect(Math.min(r.w, r.h), `${t.id} ${id}`).toBeGreaterThanOrEqual(TOUCH);
        expect(r.x >= -1 && r.x + r.w <= box.w + 1, `${t.id} ${id} across`).toBe(true);
        expect(r.y >= -1 && r.y + r.h <= box.h + 1, `${t.id} ${id} down`).toBe(true);
      }
      places.forEach((a, i) => places.slice(i + 1).forEach((b) => expect(overlap(a.r, b.r), `${t.id}: ${a.id} on ${b.id}`).toBe(false)));
    }
  });
});
