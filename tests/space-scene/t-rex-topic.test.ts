import { readdirSync, readFileSync, statSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { partsFile, spaceChapterState } from '../../src/engines/space-scene/schema';
import { evaluateSim } from '../../src/engines/space-scene/lib/sim';
import { resolveSimValues } from '../../src/engines/space-scene/lib/sim/controls';
import { simEffects } from '../../src/engines/space-scene/lib/sim/bind';

// docs/98 (t-rex): proportions of the baked model, joints of the walking poses, the try-it tables, and how captions state their evidence.
const dir = 'src/content/topics/t-rex';
const raw = JSON.parse(readFileSync(`${dir}/data/parts.json`, 'utf8'));
const rig = JSON.parse(readFileSync('scripts/geo/t-rex/rig.json', 'utf8'));
const file = partsFile.parse(raw), sim = file.sim!;
const chapters = readdirSync(`${dir}/chapters`).filter((n) => n.endsWith('.mdx')).sort().map((n) => {
  const text = readFileSync(`${dir}/chapters/${n}`, 'utf8');
  const front = parse(text.match(/^---\n([\s\S]*?)\n---/)![1]!);
  return { id: front.id as string, state: spaceChapterState.parse(front.state), text };
});
type V3 = [number, number, number];
interface Entry { pivot: V3; rotation: V3; offset: V3 }
interface Leg { hip: V3; knee: V3; ankle: V3; ball: V3 }
const run = (set: Record<string, unknown>) => {
  const values = resolveSimValues(sim, set), out = evaluateSim(sim, values);
  return { out, hidden: simEffects(sim, values, out).hidden };
};

/** The glb's nodes with their bounds in metres (quantised positions, node scale and shift applied). */
const glb = (() => {
  const bytes = readFileSync('public/models/t-rex.glb');
  const json = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString());
  const box = new Map<string, { min: number[]; max: number[]; triangles: number }>();
  for (const n of json.nodes) {
    if (n.mesh === undefined) continue;
    const p = json.meshes[n.mesh].primitives[0], a = json.accessors[p.attributes.POSITION];
    const k = a.normalized ? { 5122: 32767, 5120: 127, 5123: 65535, 5121: 255 }[a.componentType as 5122] ?? 1 : 1;
    const s = n.scale ?? [1, 1, 1], t = n.translation ?? [0, 0, 0];
    box.set(n.name, { min: a.min.map((v: number, i: number) => (v / k) * s[i] + t[i]), max: a.max.map((v: number, i: number) => (v / k) * s[i] + t[i]), triangles: json.accessors[p.indices].count / 3 });
  }
  return { json, box, size: bytes.length };
})();
const box = (id: string) => glb.box.get(id)!;

describe('t-rex topic', () => {
  it('has seven chapters and 35 beats, each caption short and opening with its evidence level', () => {
    expect(chapters.map((c) => c.state.beats!.length)).toEqual([5, 6, 4, 6, 4, 4, 6]);
    for (const c of chapters) for (const b of c.state.beats!) {
      const { en, zh } = b.caption as { en: string; zh: string };
      const level = ['Fossils show: ', 'Worked out from the bones: ', 'Still debated: '].findIndex((w) => en.startsWith(w));
      expect(level, en).toBeGreaterThanOrEqual(0);
      expect(['化石显示：', '据推算：', '仍有争论：'].findIndex((w) => zh.startsWith(w)), zh).toBe(level);
      expect(en.split(/\s+/).length, en).toBeLessThanOrEqual(45);
    }
  });

  it('the baked mesh keeps the published proportions, one metre to one metre', () => {
    expect(Math.max(box('skull').max[0]!, box('teeth-upper').max[0]!) - box('tail-back').min[0]!).toBeCloseTo(12.29, 1);
    expect(Math.abs(rig.measured.bodyLength - 12.29)).toBeLessThanOrEqual(0.05);
    expect(Math.abs(rig.measured.skullLength - 1.275)).toBeLessThanOrEqual(0.02);
    expect(rig.measured.femur).toBeCloseTo(1.312, 2);
    expect(rig.measured.shank + rig.measured.metatarsus).toBeCloseTo(1.99, 2);
    expect(rig.measured.humerus).toBeCloseTo(0.37, 1);
    expect(Math.abs(rig.measured.humerus - 0.37)).toBeLessThanOrEqual(0.01);
    expect(Math.abs(rig.measured.forearm - 0.2)).toBeLessThanOrEqual(0.01);
    expect(rig.measured.hipJoint).toBe(3);
    expect(box('hips').max[1]! - 3.72).toBeLessThan(0.06);
    expect(box('child').max[1]! - box('child').min[1]!).toBeCloseTo(1.33, 2);
    expect(box('hatchling').max[0]! - box('hatchling').min[0]!).toBeCloseTo(0.7, 1);
    const bus = raw.parts.find((p: { id: string }) => p.id === 'bus').primitive;
    expect([bus.size[0], bus.size[2]]).toEqual([11.995, 2.55]);
    expect(bus.at[1] + bus.size[1] / 2).toBeCloseTo(4.3, 3);
  });

  it('stands on its toes with the tail clear of the ground, and stays inside the budget', () => {
    expect(Math.abs(Math.min(box('toes').min[1]!, box('toes-l').min[1]!))).toBeLessThan(0.02);
    expect(Math.min(box('tail-front').min[1]!, box('tail-back').min[1]!)).toBeGreaterThan(2);
    expect([...glb.box.values()].reduce((s, b) => s + b.triangles, 0)).toBeLessThan(295_000);
    expect(glb.size).toBeLessThan(4_000_000);
    expect(statSync(`${dir}/data/parts.json`).size).toBeLessThan(122_880);
    expect(glb.json.asset.copyright).toMatch(/Original Atlas.*CC0/);
  });

  it('every node a part names is in the model, both sides', () => {
    for (const p of raw.parts) {
      if (p.mesh) expect(glb.box.has(p.mesh), p.id).toBe(true);
      if (p.bilateral) expect(glb.box.has(p.bilateral.mesh), p.id).toBe(true);
    }
  });

  it('no joint of a leg opens in a walking pose', () => {
    const moved = (e: Entry, p: V3): V3 => {
      const a = (e.rotation[2] * Math.PI) / 180, x = p[0] - e.pivot[0], y = p[1] - e.pivot[1];
      return [e.pivot[0] + x * Math.cos(a) - y * Math.sin(a) + e.offset[0], e.pivot[1] + x * Math.sin(a) + y * Math.cos(a) + e.offset[1], p[2] + e.offset[2]];
    };
    const gap = (a: V3, b: V3) => Math.hypot(...a.map((v, i) => v - b[i]!));
    for (const name of ['step-1', 'step-2', 'step-3']) for (const [suffix, side] of [['', 'right'], ['-l', 'left']] as const) {
      const pose = raw.poses[name] as Record<string, Entry>, leg = rig.joints.rest[side] as Leg, e = (id: string) => pose[`${id}${suffix}`]!;
      expect(gap(moved(e('thigh-bone'), leg.hip), leg.hip), name).toBeLessThan(0.005);
      expect(gap(moved(e('thigh-bone'), leg.knee), moved(e('shin-bones'), leg.knee)), name).toBeLessThan(0.005);
      expect(gap(moved(e('shin-bones'), leg.ankle), moved(e('upper-foot'), leg.ankle)), name).toBeLessThan(0.005);
      expect(gap(moved(e('upper-foot'), leg.ball), moved(e('toes'), leg.ball)), name).toBeLessThan(0.005);
    }
  });

  it('the tables follow from the published numbers', () => {
    for (const [beside, size, rex] of [['child', 1.33, 3.96], ['bus', 12, 12.29], ['hatchling', 0.7, 12.29]] as const) {
      const { out } = run({ beside });
      expect(out).toMatchObject({ 'beside-size': size, 'rex-size': rex });
      expect(out.times).toBeCloseTo(rex / size, 1);
    }
    for (const [study, end, n] of [['y2017', 'low', 18014], ['y2017', 'high', 34522], ['y2012', 'low', 35000], ['y2012', 'high', 57000]] as const) {
      const { out } = run({ 'bite-study': study, 'bite-end': end });
      expect(out['bite-force']).toBe(n);
      expect(Math.abs((out['bite-weight'] as number) - n / 9.81)).toBeLessThanOrEqual(5);
    }
    for (const [pace, ms] of [['slow', 0.8], ['middle', 1.28], ['fast', 1.64], ['model-limit', 7.7]] as const) {
      const { out } = run({ pace });
      expect(Math.abs((out['walk-kmh'] as number) - ms * 3.6)).toBeLessThanOrEqual(0.05);
      expect(Math.abs((out['walk-seconds'] as number) - 100 / ms)).toBeLessThanOrEqual(0.5);
      expect(out['bone-load']).toBe(pace === 'model-limit' ? 'breaks' : 'holds');
    }
    expect(run({ 'growth-study': 'y2004' }).out['growth-rate']).toBe(Math.round((21 * 365) / 10));
    expect(run({ 'growth-study': 'y2026' }).out['growth-rate']).toBe(361);
  });

  it('one thing at a time stands beside the animal, with the child kept for the hatchling', () => {
    expect([...run({ beside: 'child' }).hidden].sort()).toEqual(['bus', 'hatchling']);
    expect([...run({ beside: 'bus' }).hidden].sort()).toEqual(['child', 'hatchling']);
    expect([...run({ beside: 'hatchling' }).hidden]).toEqual(['bus']);
  });

  it('leaves out what the spec rules out', () => {
    const all = [...chapters.map((c) => c.text), JSON.stringify(raw)].join('\n');
    expect(all).not.toMatch(/40 km\/h|55°|monkey|baboon|猴|狒|ferocious|killer|凶猛|杀手|咆哮|\broar/i);
    // Questions stay out of titles; no exclamation marks anywhere.
    for (const c of chapters) {
      expect(c.text).not.toMatch(/[！]|[a-z]!/);
      for (const m of c.text.matchAll(/title(?:=\{|: )\{ en: "([^"]+)", zh: "([^"]+)"/g)) expect(`${m[1]}${m[2]}`).not.toMatch(/[?？]/);
    }
  });
});
