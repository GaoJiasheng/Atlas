import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { partsFile, spaceChapterState } from '../../src/engines/space-scene/schema';
import { evaluateSim } from '../../src/engines/space-scene/lib/sim';
import { resolveSimValues } from '../../src/engines/space-scene/lib/sim/controls';
import { simEffects } from '../../src/engines/space-scene/lib/sim/bind';
import { fillShapeForPrimitive, levelForVolume } from '../../src/engines/space-scene/lib/fill';
import { partBounds } from '../../src/engines/space-scene/lib/parts';

// docs/100 (flush-toilet): the water adds up, the levels meet across the bend, and rain never joins the sewer.
const dir = 'src/content/topics/flush-toilet';
const raw = JSON.parse(readFileSync(`${dir}/data/parts.json`, 'utf8'));
const file = partsFile.parse(raw);
const sim = file.sim!;
const chapters = readdirSync(`${dir}/chapters`).filter((n) => n.endsWith('.mdx')).sort().map((n) => {
  const text = readFileSync(`${dir}/chapters/${n}`, 'utf8');
  const front = parse(text.match(/^---\n([\s\S]*?)\n---/)![1]!);
  return { id: front.id as string, state: spaceChapterState.parse(front.state) };
});
const run = (set: Record<string, unknown>) => {
  const values = resolveSimValues(sim, set);
  const out = evaluateSim(sim, values) as Record<string, number | string>;
  return { out, effects: simEffects(sim, values, out as never) };
};
const bounds = (id: string) => partBounds(part(id))!;
const part = (id: string) => file.parts.find((p) => p.id === id)!;
/** Height of a liquid's surface above the bathroom floor, metres. */
const surface = (id: string, ml: number) => part(id).primitive!.at[1] + levelForVolume(fillShapeForPrimitive(part(id).primitive)!, ml * 1e-6);

// The design study's own numbers (sources.json S1), written again here and not read from the table.
const WEIR = 200, LIP = 150, CISTERN = 6000, INFLOW = 100, OUTFLOW = 2000, MM_PER_L = 1e6 / (290 * 135);
const MOMENTS = ['ready', 'pouring', 'valve-shut', 'refilling', 'full-again'] as const;
const FLUSH = { full: 4000, half: 3000 } as const;
const timeline = (flush: keyof typeof FLUSH) => {
  const used = FLUSH[flush], shut = used / OUTFLOW;
  return { ready: [0, CISTERN], pouring: [1, CISTERN - OUTFLOW], 'valve-shut': [shut, CISTERN - used], refilling: [shut + 20, CISTERN - used + 20 * INFLOW], 'full-again': [shut + used / INFLOW, CISTERN] } as Record<string, [number, number]>;
};
const cases = (Object.keys(FLUSH) as (keyof typeof FLUSH)[]).flatMap((flush) => MOMENTS.flatMap((moment) => (['filled', 'low'] as const).map((trap) => ({ flush, moment, trap }))));

describe('flush-toilet topic', () => {
  it('has seven chapters and 34 beats, with captions of at most 45 words', () => {
    expect(chapters.map((c) => (c.state.beats ?? []).length)).toEqual([4, 6, 5, 5, 5, 5, 4]);
    for (const c of chapters) for (const b of c.state.beats ?? []) expect((b.caption as { en: string }).en.split(/\s+/).length).toBeLessThanOrEqual(45);
  });

  it('the cistern empties and fills as the design study says', () => {
    for (const c of cases) {
      const { out } = run(c), [seconds, ml] = timeline(c.flush)[c.moment]!;
      expect(out.seconds).toBeCloseTo(seconds, 6);
      expect(out['cistern-ml']).toBe(ml);
      expect(out['cistern-l']).toBe(ml / 1000);
      expect(out['level-mm']).toBe(Math.round((ml / 1000) * MM_PER_L));
      expect(out['fill-valve-state']).toBe(ml < CISTERN ? 'open' : 'shut');
      expect(out['flush-valve-state']).toBe(c.moment === 'pouring' ? 'open' : 'shut');
    }
    for (const halves of [0, 1, 2, 3, 4, 5]) expect(run({ halves }).out['five-litres']).toBe(20 - halves);
  });

  it('what goes to the pipe is the whole flush once all is still: 4.0 L or 3.0 L', () => {
    const held = (o: Record<string, number | string>) => (o['bowl-ml'] as number) + (o['leg-ml'] as number);
    for (const flush of ['full', 'half'] as const) {
      const still = run({ flush, moment: 'ready' }).out;
      for (const moment of MOMENTS.slice(1)) {
        const { out } = run({ flush, moment });
        const poured = Math.min(FLUSH[flush], OUTFLOW * (out.seconds as number));
        expect(out['gone-ml']).toBe(poured - (held(out) - held(still)));
      }
      expect(run({ flush, moment: 'full-again' }).out['gone-ml']).toBe(FLUSH[flush]);
      // A bend that had run low keeps the rest for its own seal.
      const low = run({ flush, moment: 'full-again', trap: 'low' }).out['gone-ml'] as number;
      expect(low).toBeGreaterThan(0);
      expect(low).toBeLessThan(FLUSH[flush]);
    }
  });

  it('the water stands equally high on both sides of the bend, and shows its volume', () => {
    for (const c of cases) {
      const { out } = run(c), level = WEIR + (out['rise-mm'] as number);
      expect(Math.abs(surface('bowl-water', out['bowl-ml'] as number) * 1000 - level)).toBeLessThan(1);
      expect(Math.abs(surface('trap-water', out['leg-ml'] as number) * 1000 - level)).toBeLessThan(1);
      expect(out['seal-mm']).toBe(Math.max(0, level - LIP));
      expect(out.smell).toBe(level > LIP ? 'held' : 'through');
    }
    expect(run({}).out['seal-mm']).toBe(50);
    expect(run({ trap: 'low' }).out).toMatchObject({ 'seal-mm': 0, smell: 'through' });
    // Any flush puts the seal back.
    for (const flush of ['full', 'half']) expect(run({ flush, trap: 'low', moment: 'full-again' }).out).toMatchObject({ 'seal-mm': 50, smell: 'held' });
  });

  it('the float rides on the water: it moves by the change in depth and stays in the surface', () => {
    const rest = surface('cistern-water', CISTERN), box = bounds('float');
    expect(box.min[1]).toBeLessThan(rest);
    expect(box.max[1]).toBeGreaterThan(rest);
    for (const c of cases) {
      const { out, effects } = run(c);
      const moved = effects.offset.get('float')?.[1] ?? 0;
      expect(Math.abs(rest + moved - surface('cistern-water', out['cistern-ml'] as number))).toBeLessThan(0.001);
    }
  });

  it('smelly air stops at the water, and comes in only when the bend has run low', () => {
    const shown = (set: Record<string, unknown>, flow: string) => run(set).effects.flows.get(flow)?.visible;
    expect([shown({}, 'drain-air'), shown({}, 'drain-air-in')]).toEqual([true, false]);
    expect([shown({ trap: 'low' }, 'drain-air'), shown({ trap: 'low' }, 'drain-air-in')]).toEqual([false, true]);
    expect(shown({ trap: 'low', moment: 'full-again' }, 'drain-air-in')).toBe(false);
  });

  it('rainwater stays out of the sewer: no shared connection, no touching pipe', () => {
    const rain = part('rain-drain'), a = bounds('rain-drain');
    expect(rain.connects ?? []).toEqual([]);
    for (const p of file.parts) expect(p.connects ?? []).not.toContain('rain-drain');
    for (const f of file.flows ?? []) expect(f.parts ?? []).not.toContain('rain-drain');
    for (const id of ['inspection-chamber', 'drain-line', 'public-sewer', 'drop-shaft', 'deep-tunnel']) {
      const b = bounds(id);
      expect([0, 1, 2].every((i) => a.min[i]! < b.max[i]! && b.min[i]! < a.max[i]!), id).toBe(false);
    }
  });

  it('the pipes go downhill, and the low floor drains into the secondary stack', () => {
    const y = (id: string) => { const b = bounds(id); return (b.min[1] + b.max[1]) / 2; };
    const line = ['discharge-pipe', 'main-stack', 'drain-line', 'public-sewer', 'deep-tunnel'].map(y);
    for (let i = 1; i < line.length; i++) expect(line[i]!).toBeLessThan(line[i - 1]!);
    expect(part('pan-second-floor').connects).toContain('secondary-stack');
    expect(part('pan-second-floor').connects).not.toContain('main-stack');
  });
});
