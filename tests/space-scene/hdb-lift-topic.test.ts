import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { partsFile, spaceChapterState } from '../../src/engines/space-scene/schema';
import { evaluateSim } from '../../src/engines/space-scene/lib/sim';
import { resolveSimValues } from '../../src/engines/space-scene/lib/sim/controls';
import { simEffects } from '../../src/engines/space-scene/lib/sim/bind';

// docs/82 (hdb-lift): the try-it table, the ropes' ends, the wheels' turns and the door / brake / safety gear movements.
const dir = 'src/content/topics/hdb-lift';
const raw = JSON.parse(readFileSync(`${dir}/data/parts.json`, 'utf8'));
const file = partsFile.parse(raw);
const sim = file.sim!;
const chapters = readdirSync(`${dir}/chapters`).filter((n) => n.endsWith('.mdx')).sort().map((n) => {
  const text = readFileSync(`${dir}/chapters/${n}`, 'utf8');
  const front = parse(text.match(/^---\n([\s\S]*?)\n---/)![1]!);
  return { id: front.id as string, state: spaceChapterState.parse(front.state), body: text };
});
const run = (set: Record<string, unknown>) => {
  const values = resolveSimValues(sim, set);
  const out = evaluateSim(sim, values);
  return { values, out, effects: simEffects(sim, values, out) };
};
type V3 = [number, number, number];
interface Entry { offset?: V3; scale?: V3; rotation?: V3; pivot?: V3 }
interface Key extends Entry { t: number }
interface Clip { id: string; target: string; kind: string; pivot?: V3; keys: Key[] }
const part = (id: string) => raw.parts.find((p: { id: string }) => p.id === id);
const clips = raw.animations as Clip[];
const pose = (name: string) => raw.poses[name] as Record<string, Entry>;
const CAR = raw.parts.filter((p: { group?: string }) => p.group === 'car').map((p: { id: string }) => p.id) as string[];
/** Lower end of a rope after scaling about its fixed upper end. */
const lowerEnd = (id: string, e: Entry | undefined, pivot: V3 | undefined) => {
  const [, y] = part(id).primitive.at as V3, h = part(id).primitive.size[2] as number;
  const top = y + h / 2;
  if (e) expect(pivot![1]).toBeCloseTo(top, 3);
  return top - h * (e?.scale?.[1] ?? 1);
};

describe('hdb-lift topic', () => {
  it('has seven chapters and 31 beats, with captions of at most 45 words', () => {
    expect(chapters.map((c) => (c.state.beats ?? []).length)).toEqual([4, 5, 5, 5, 4, 4, 4]);
    for (const c of chapters) for (const b of c.state.beats ?? []) expect((b.caption as { en: string }).en.split(/\s+/).length).toBeLessThanOrEqual(45);
  });

  it('the table follows from the design study', () => {
    const near = (a: unknown, b: number, half: number) => expect(Math.abs((a as number) - b)).toBeLessThanOrEqual(half + 1e-9);
    for (const load of [0, 250, 500, 750, 1000]) for (const counterweight of ['with', 'without']) for (const direction of ['up', 'down']) {
      const { out } = run({ load, counterweight, direction });
      const w = 1100 + load - (counterweight === 'with' ? 1550 : 0);
      const lifts = direction === 'up' ? w > 0 : w < 0, force = Math.abs(w) * 9.8;
      expect(out['imbalance-kg']).toBe(w);
      expect(out.role).toBe(lifts ? 'lifts' : 'holds-back');
      near(out['motor-kw'], lifts ? (force * 1.75) / 0.8 / 1000 : 0, 0.05);
      near(out['trip-wh'], lifts ? (force * 30.8) / 0.8 / 3600 : 0, 0.5);
      near(out['back-wh'], lifts ? 0 : (force * 30.8 * 0.8) / 3600, 0.5);
    }
    expect(run({ load: 1000 }).out['motor-kw']).toBe(11.8);
    expect(run({ load: 1000, counterweight: 'without' }).out['motor-kw']).toBe(45);
  });

  it('the blocks, the counterweight and the flows follow the controls', () => {
    for (const load of [0, 250, 1000]) expect(run({ load }).effects.count.get('load-blocks')).toBe(load / 250);
    const bare = run({ counterweight: 'without' }).effects;
    expect(bare.hidden.has('counterweight') && bare.hidden.has('hoist-ropes-cw')).toBe(true);
    for (const c of chapters) {
      const card = c.state.sim?.try;
      if (card) expect([card.vary, ...(card.also ?? [])]).not.toContain('car');
    }
  });

  it('the whole car, mirrored halves too, goes to its floor', () => {
    const car = file.parts.filter((p) => p.group === 'car').map((p) => p.id);
    expect(car).toEqual(expect.arrayContaining(['car-doors-r', 'safety-wedges-r']));
    for (const [name, y] of [['car-at-2', 2.8], ['car-at-12', 7.2]] as const) {
      const moved = file.poses![name]!.parts;
      expect(car.filter((id) => moved[id]?.offset?.[1] !== y)).toEqual([]);
    }
    expect((sim.bind ?? []).filter((b) => 'pose' in b)).toEqual([]);
  });

  it('every rope still reaches its hitch in each resting place and all along a trip', () => {
    const hitchCar = lowerEnd('hoist-ropes-car', undefined, undefined), hitchCw = lowerEnd('hoist-ropes-cw', undefined, undefined);
    const check = (car: Entry, cw: Entry, ropeCar: Entry, ropeCw: Entry, pivotCar?: V3, pivotCw?: V3) => {
      const up = car.offset![1];
      expect(cw.offset![1]).toBeCloseTo(-up, 6);
      expect(Math.abs(lowerEnd('hoist-ropes-car', ropeCar, pivotCar) - (hitchCar + up))).toBeLessThan(0.005);
      expect(Math.abs(lowerEnd('hoist-ropes-cw', ropeCw, pivotCw) - (hitchCw - up))).toBeLessThan(0.005);
    };
    for (const [name, rise] of [['car-at-2', 2.8], ['car-at-12', 7.2]] as const) {
      const p = pose(name);
      for (const id of CAR) expect(p[id]!.offset).toEqual([0, rise, 0]);
      check(p['car-frame']!, p.counterweight!, p['hoist-ropes-car']!, p['hoist-ropes-cw']!, p['hoist-ropes-car']!.pivot, p['hoist-ropes-cw']!.pivot);
    }
    for (const way of ['up', 'down']) {
      const clip = (id: string) => clips.find((a) => a.id === `trip-${way}-${id}`)!;
      for (const id of CAR) expect(clip(id).keys).toEqual(clip('car-frame').keys);
      clip('car-frame').keys.forEach((k, i) => {
        check(k, clip('counterweight').keys[i]!, clip('hoist-ropes-car').keys[i]!, clip('hoist-ropes-cw').keys[i]!, clip('hoist-ropes-car').pivot, clip('hoist-ropes-cw').pivot);
        // No slip: rope travelled = angle × radius, on every wheel.
        for (const [id, axis, radius] of [['traction-sheave', 2, 0.24], ['deflector-sheave', 2, 0.2], ['governor', 0, 0.15], ['tension-pulley', 0, 0.15]] as const) {
          expect((clip(id).keys[i]!.rotation![axis]! * Math.PI) / 180 * radius).toBeCloseTo(k.offset![1], 2);
        }
      });
    }
  });

  it('the car only moves with the brake open and the doors shut', () => {
    for (const way of ['up', 'down']) {
      const brake = clips.find((a) => a.id === `trip-${way}-brake`)!.keys, car = clips.find((a) => a.id === `trip-${way}-car-frame`)!.keys;
      const open = brake.filter((k) => k.scale![0] > 1).map((k) => k.t);
      expect(Math.min(...open)).toBeLessThanOrEqual(car[1]!.t);
      expect(Math.max(...open)).toBeGreaterThanOrEqual(car[2]!.t);
    }
    const doorClips = clips.filter((a) => a.id.startsWith('doors-')).map((a) => a.id);
    expect(doorClips).toHaveLength(4);
    for (const id of doorClips) {
      expect(run({ car: 'trip' }).effects.animations.get(id)?.enabled).toBe(false);
      expect(run({ car: 'doors' }).effects.animations.get(id)?.enabled).not.toBe(false);
    }
    for (const id of ['trip-up-car-frame', 'trip-down-car-frame']) expect(run({ car: 'doors' }).effects.animations.get(id)?.enabled).toBe(false);
  });

  it('the safety test closes the wedge on the rail blade and pins the governor rope', () => {
    const p = pose('safety-test');
    const wedge = part('safety-wedges').primitive;
    // extruded profile: local x = −z; the rail blade is 8 mm to each side of z = 0
    const inner = -Math.max(...(wedge.shape as [number, number][]).map(([x]) => x));
    expect(inner).toBeGreaterThan(0.008);
    expect(Math.abs(inner + p['safety-wedges']!.offset![2] - 0.008)).toBeLessThan(0.0005);
    expect(p['safety-wedges']!.offset![1]).toBeGreaterThan(0);
    const jaw = part('governor-jaw').primitive;
    const face = jaw.at[2] - jaw.size[2] / 2 + p['governor-jaw']!.offset![2];
    expect(Math.abs(face - (0.23 + 0.005))).toBeLessThan(0.007);
  });
});
