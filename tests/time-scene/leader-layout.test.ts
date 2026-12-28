import { describe, expect, it } from 'vitest';
import { LEADER_REACH, START_GAP, leaderPoints, placeLeaders, runHits, type LeaderBand, type LeaderInput, type LeaderSlot } from '../../src/engines/time-scene/lib/leader-layout';

const band: LeaderBand = { left: 340, right: 1002, top: 14, bottom: 590, u: 1, obstacles: [{ x: 16, y: 10, w: 300, h: 70 }] };
const item = (key: string, sx: number, sy: number, over: Partial<LeaderInput> = {}): LeaderInput => ({ key, w: 168, h: 50, sx, sy, side: null, ...over });

describe('placeLeaders', () => {
  it('keeps a placard beside an anchor far from its column', () => {
    const slot = placeLeaders([item('a', 452, 299)], band, 1024, 768).get('a')!;
    const run = slot.side === 'R' ? slot.x - 452 : 452 - (slot.x + slot.w);
    expect(run).toBeGreaterThan(0);
    expect(run).toBeLessThanOrEqual(LEADER_REACH);
  });

  it('leaves the start gap and elbow between the placard and its anchor', () => {
    const slot = placeLeaders([item('a', 452, 299)], band, 1024, 768).get('a')!;
    const run = slot.side === 'R' ? slot.x - 452 : 452 - (slot.x + slot.w);
    expect(run).toBeGreaterThanOrEqual(14 + START_GAP);
  });

  it('uses the other side when the near side has no room', () => {
    const slot = placeLeaders([item('a', 169, 474)], band, 1024, 768).get('a')!;
    expect(slot.side).toBe('R');
    expect(slot.x - 169).toBeLessThanOrEqual(LEADER_REACH);
  });

  it('keeps placards off each other and off other anchors', () => {
    const anchors = [item('a', 500, 300), item('b', 505, 320), item('c', 620, 310), item('d', 470, 340)];
    const slots = [...placeLeaders(anchors, band, 1024, 768).entries()].filter(([, s]) => s);
    expect(slots.length).toBeGreaterThanOrEqual(3);
    for (const [k, s] of slots) {
      for (const [l, o] of slots) if (k !== l) expect(s!.x < o!.x + o!.w && s!.x + s!.w > o!.x && s!.y < o!.y + o!.h && s!.y + s!.h > o!.y).toBe(false);
      for (const a of anchors) if (a.key !== k) expect(a.sx > s!.x && a.sx < s!.x + s!.w && a.sy > s!.y && a.sy < s!.y + s!.h).toBe(false);
    }
  });

  it('never covers a HUD panel and hides off-stage anchors', () => {
    const out = placeLeaders([item('a', 200, 40), item('off', -10, 40)], band, 1024, 768);
    expect(out.get('off')).toBeNull();
    const s = out.get('a');
    if (s) expect(s.y >= 80 || s.x >= 316).toBe(true);
  });

  /** Leaders that run through a placard other than their own. */
  const runThrough = (items: LeaderInput[], out: Map<string, LeaderSlot | null>, u = 1) => items.flatMap((e) => {
    const own = out.get(e.key);
    if (!own) return [];
    const [a, b, c] = leaderPoints(own, e.sx, e.sy, u);
    return items.filter((o) => o.key !== e.key && out.get(o.key) && (runHits(a, b, out.get(o.key)!) || runHits(b, c, out.get(o.key)!))).map((o) => `${e.key}>${o.key}`);
  });

  // The Americas at 1920 × 1080, chapter 5: eight events, five of them one above another down the Andes.
  const wide: LeaderBand = { left: 360, right: 1470, top: 14, bottom: 885, u: 1, obstacles: [{ x: 18, y: 55, w: 320, h: 810 }, { x: 1162, y: 20, w: 330, h: 250 }, { x: 28, y: 897, w: 1464, h: 66 }] };
  const americas = [
    ['us', 905, 456], ['haiti', 914, 546], ['ayacucho', 909, 670], ['war', 922, 585], ['boyaca', 911, 600], ['mexico', 815, 546], ['dolores', 808, 540], ['chacabuco', 921, 752],
  ].map(([key, sx, sy], i) => item(key as string, sx as number, sy as number, { w: 210, h: 46, pinned: i < 3 }));

  it('splits a crowded cluster to both sides: every placard shown, no leader through another one', () => {
    const out = placeLeaders(americas, wide, 1520, 977);
    expect([...out.values()].every(Boolean)).toBe(true);
    expect(runThrough(americas, out)).toEqual([]);
    expect(out.get('mexico')!.side).toBe('L');
    expect(out.get('us')!.side).toBe('R');
  });

  it('moves a placard off marks it does not name when the other side is clear', () => {
    const one = [item('a', 700, 300)];
    const clean = placeLeaders(one, band, 1024, 768).get('a')!;
    const under = (x: number, y: number) => [{ x, y }, { x: x + 30, y: y + 10 }];
    const moved = placeLeaders(one, { ...band, marks: under(clean.x + 40, clean.y + 20) }, 1024, 768).get('a')!;
    expect(moved.side).not.toBe(clean.side);
    // Marks elsewhere change nothing; a placard already on show does not jump to the other side for a single one.
    expect(placeLeaders(one, { ...band, marks: under(500, 500) }, 1024, 768).get('a')).toEqual(clean);
    expect(placeLeaders([item('a', 700, 300, { side: clean.side })], { ...band, marks: [{ x: clean.x + 40, y: clean.y + 20 }] }, 1024, 768).get('a')).toEqual(clean);
  });

  it('settles: laying out again from the sides of the last frame keeps the placards where they are', () => {
    let seed = 7;
    const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    for (let scene = 0; scene < 300; scene++) {
      const at = () => [560 + random() * 400, 200 + random() * 400] as const;
      let items = Array.from({ length: 3 + (scene % 6) }, (_, i) => item(`k${i}`, ...at(), { pinned: i < 3 }));
      const marks = Array.from({ length: 12 }, () => { const [x, y] = at(); return { x, y }; });
      const frames = Array.from({ length: 5 }, () => {
        const out = placeLeaders(items, { ...wide, marks }, 1520, 977);
        items = items.map((e) => ({ ...e, side: out.get(e.key)?.side ?? null }));
        return JSON.stringify([...out]);
      });
      expect(frames[4], `scene ${scene}`).toBe(frames[2]);
    }
  });
});
