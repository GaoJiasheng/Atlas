/** The place-value mat's layout (docs/96 §3.1, §8): blocks that can be counted, inside their columns, on every screen. */
import { describe, expect, it } from 'vitest';
import { layoutPlaceMat, roomFor, slotAt, type PlaceMatSpec } from '../../src/engines/math-scene/stage/place-mat-layout';
import { sumSpan } from '../../src/engines/math-scene/lib/sums';
import type { SumSpec } from '../../src/engines/math-scene/schema';

const specOf = (sum: SumSpec, boxes = 1): PlaceMatSpec => {
  const span = sumSpan(sum);
  return { look: 'blocks', places: span.places, rows: [{ most: span.rows[0]! }, { most: span.rows[1]!, label: sum.op === '−' }], mat: true, column: { cells: span.places.length + 1, boxes } };
};
const sumOf = (op: SumSpec['op'], a: number, b: number): SumSpec => ({ op, a, b, trades: [], fresh: 0, done: [], pooled: [], slips: [] });
const ACROSS = sumOf('−', 1000, 376);
const inside = (r: { x: number; y: number; w: number; h: number }, box: { x: number; y: number; w: number; h: number }) => r.x >= box.x - 1 && r.y >= box.y - 1 && r.x + r.w <= box.x + box.w + 1 && r.y + r.h <= box.y + box.h + 1;

describe('place-value mat layout', () => {
  it.each([
    ['1180×820', { x: 40, y: 60, w: 700, h: 600 }, 8],
    ['820×1180', { x: 30, y: 90, w: 760, h: 760 }, 8],
    ['390×844', { x: 10, y: 160, w: 330, h: 460 }, 5],
  ] as const)('9 hundreds, 9 tens and 10 ones can be counted at %s', (_, box, least) => {
    const spec = specOf(ACROSS);
    // A phone gives the room to what is on the mat at this step (PlaceMat's `onMatNow`).
    const L = layoutPlaceMat(least < 8 ? { ...spec, rows: [{ most: { Th: 0, H: 9, T: 9, O: 10 } }] } : spec, box);
    expect(L.fits).toBe(true);
    expect(L.u).toBeGreaterThanOrEqual(least);
    expect(inside(L.mat, box)).toBe(true);
    for (const c of L.columns) expect(inside(c, box)).toBe(true);
  });

  it('keeps the two slips and the worked column inside the stage, none on another', () => {
    const box = { x: 0, y: 0, w: 330, h: 520 };
    const L = layoutPlaceMat(specOf(ACROSS, 3), box);
    expect(L.columns).toHaveLength(3);
    const all = [L.mat, ...L.columns];
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true)));
  });

  it('keeps every block in its own column, also when the tens of both numbers are pushed together', () => {
    for (const [a, b] of [[47, 35], [58, 67], [289, 156], [999, 999]] as const) {
      const spec = specOf(sumOf('+', a, b));
      const L = layoutPlaceMat(spec, { x: 0, y: 0, w: 700, h: 600 });
      for (const p of spec.places) {
        const col = L.cols[p]!;
        const most = Math.max(...spec.rows.map((r) => r.most[p]));
        expect(roomFor('blocks', p, col.set, most, L.u).w, `${a} + ${b} ${p}`).toBeLessThanOrEqual(col.w);
      }
    }
  });

  it('never puts two blocks in one spot', () => {
    for (const p of ['O', 'T', 'H'] as const) {
      const at = Array.from({ length: 18 }, (_, i) => slotAt('blocks', p, { per: p === 'O' ? 5 : 9, fan: p === 'H' }, i, 9));
      expect(new Set(at.map((s) => `${s.x},${s.y}`)).size).toBe(18);
    }
  });
});
