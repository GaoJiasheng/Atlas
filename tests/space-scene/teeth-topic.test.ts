import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { partsFile, spaceChapterState } from '../../src/engines/space-scene/schema';
import { evaluateSim } from '../../src/engines/space-scene/lib/sim';
import { resolveSimValues } from '../../src/engines/space-scene/lib/sim/controls';
import { simEffects } from '../../src/engines/space-scene/lib/sim/bind';

// docs/99 (teeth): the teeth drawn at each age against the age table, and the decay, root and balance cards.
const dir = 'src/content/topics/teeth';
const raw = JSON.parse(readFileSync(`${dir}/data/parts.json`, 'utf8'));
const sim = partsFile.parse(raw).sim!;
const chapters = readdirSync(`${dir}/chapters`).filter((n) => n.endsWith('.mdx')).sort().map((n) => {
  const text = readFileSync(`${dir}/chapters/${n}`, 'utf8');
  return { state: spaceChapterState.parse(parse(text.match(/^---\n([\s\S]*?)\n---/)![1]!).state), body: text };
});
const run = (set: Record<string, unknown>) => {
  const values = resolveSimValues(sim, set);
  const out = evaluateSim(sim, values);
  return { out, hidden: simEffects(sim, values, out).hidden };
};
const ids = (raw.parts as { id: string; bilateral?: unknown }[]).flatMap((p) => (p.bilateral ? [p.id, `${p.id}-r`] : [p.id]));
const teeth = (kind: string) => ids.filter((id) => new RegExp(`^${kind}-(upper|lower)-`).test(id));
const drawn = (kind: string, age: number) => teeth(kind).filter((id) => !run({ age }).hidden.has(id));

/** docs/99 table A: [milk tooth in, out (years)], [adult tooth in], upper then lower; months as years. */
type Range = [number, number];
const MILK: Record<string, Range> = {
  'upper-central': [6, 7], 'upper-lateral': [7, 8], 'upper-canine': [10, 12], 'upper-molar-1': [9, 11], 'upper-molar-2': [10, 12],
  'lower-central': [6, 7], 'lower-lateral': [7, 8], 'lower-canine': [9, 12], 'lower-molar-1': [9, 11], 'lower-molar-2': [10, 12],
};
const ADULT: Record<string, Range> = {
  'upper-central': [7, 8], 'upper-lateral': [8, 9], 'upper-canine': [11, 12], 'upper-premolar-1': [10, 11], 'upper-premolar-2': [10, 12], 'upper-molar-1': [6, 7], 'upper-molar-2': [12, 13], 'upper-molar-3': [17, 21],
  'lower-central': [6, 7], 'lower-lateral': [7, 8], 'lower-canine': [9, 10], 'lower-premolar-1': [10, 12], 'lower-premolar-2': [11, 12], 'lower-molar-1': [6, 7], 'lower-molar-2': [11, 13], 'lower-molar-3': [17, 21],
};
const mid = ([a, b]: Range) => (a + b) / 2;
const AGES = [0, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 21];

describe('teeth topic', () => {
  it('has seven chapters and 35 beats, with captions of at most 45 words', () => {
    expect(chapters.map((c) => (c.state.beats ?? []).length)).toEqual([6, 5, 5, 5, 5, 5, 4]);
    for (const c of chapters) for (const b of c.state.beats ?? []) expect((b.caption as { en: string }).en.split(/\s+/).length).toBeLessThanOrEqual(45);
  });

  it('draws as many teeth as the card counts, both sides alike', () => {
    for (const age of AGES) {
      const { out } = run({ age });
      const milk = drawn('milk', age), adult = drawn('adult', age);
      expect([milk.length, adult.length], `age ${age}`).toEqual([out['milk-count'], out['adult-count']]);
      expect(out['total-count']).toBe(milk.length + adult.length);
      for (const id of [...milk, ...adult]) expect([...milk, ...adult]).toContain(id.endsWith('-r') ? id.slice(0, -2) : `${id}-r`);
      expect(out['more-of']).toBe(age === 0 ? 'none' : milk.length === adult.length ? 'same' : milk.length > adult.length ? 'milk' : 'adult');
    }
  });

  it('changes each tooth at the middle of its range in the age table', () => {
    for (const age of AGES.filter((a) => a >= 3)) {
      const has = (kind: string, tooth: string) => drawn(kind, age).includes(`${kind}-${tooth}`);
      for (const [tooth, range] of Object.entries(MILK)) expect(has('milk', tooth), `milk ${tooth} at ${age}`).toBe(age < mid(range));
      for (const [tooth, range] of Object.entries(ADULT)) {
        // An adult tooth does not come before the milk tooth in its place has gone.
        const before = MILK[tooth.replace('premolar', 'molar')];
        const from = before && !/-molar-/.test(tooth) ? Math.max(mid(range), mid(before)) : mid(range);
        expect(has('adult', tooth), `adult ${tooth} at ${age}`).toBe(age >= from);
      }
    }
  });

  it('has no milk premolar, and an adult tooth never shares its place with the milk tooth before it', () => {
    expect(teeth('milk')).toHaveLength(20);
    expect(teeth('adult')).toHaveLength(32);
    expect(teeth('milk').some((id) => id.includes('premolar'))).toBe(false);
    for (const age of AGES) {
      const milk = drawn('milk', age);
      for (const id of drawn('adult', age)) {
        if (/-molar-/.test(id)) continue; // The adult molars replace no milk tooth.
        expect(milk, `${id} at ${age}`).not.toContain(id.replace('adult', 'milk').replace('premolar', 'molar'));
      }
    }
  });

  it('decay goes inward one step at a time, and only the white spot can recover', () => {
    const steps = ['sound', 'spot', 'enamel', 'dentine', 'pulp'];
    steps.forEach((step, n) => {
      const { out, hidden } = run({ 'decay-step': step });
      expect(out.recover).toBe(n === 0 ? 'well' : n === 1 ? 'can' : 'dentist');
      const shown = [1, 2, 3, 4].filter((k) => !hidden.has(`decay-${k}`));
      if (n < 2) expect(shown).toEqual(n === 0 ? [] : [1]);
      else expect(Math.max(...shown)).toBe(n);
    });
  });

  it('shows one stage of the milk root at a time, and the hold weakens as it shortens', () => {
    const holds = [100, 67, 33, 0].map((left, n) => {
      const { out, hidden } = run({ 'root-left': left });
      expect([0, 1, 2, 3].filter((k) => !hidden.has(`loose-root-${k}`))).toEqual([n]);
      return out.hold;
    });
    expect(holds).toEqual(['firm', 'slight', 'wobbles', 'out']);
  });

  it('the balance card gives a direction and no score', () => {
    const balance = (sugar: string, brush: string) => run({ sugar, brush }).out.balance;
    expect([balance('few', 'twice'), balance('few', 'none'), balance('many', 'twice'), balance('many', 'none')]).toEqual(['keeps-up', 'close', 'close', 'losing']);
    for (const c of chapters) expect(c.state.sim?.try?.observe ?? []).not.toEqual(expect.arrayContaining(['loss-pace']));
  });

  it('the enamel of the cut tooth stops where the root begins', () => {
    const glb = readFileSync('public/models/teeth.glb');
    const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString('utf8'));
    const heights = (name: string) => {
      const node = json.nodes.find((n: { name: string }) => n.name === name);
      const at = json.accessors[json.meshes[node.mesh].primitives[0].attributes.POSITION];
      const unit = at.normalized ? { 5122: 32767, 5120: 127 }[at.componentType as 5122 | 5120]! : 1;
      const y = (v: number) => (v / unit) * (node.scale?.[1] ?? 1) + (node.translation?.[1] ?? 0);
      return { low: y(at.min[1]), high: y(at.max[1]) };
    };
    expect(heights('cut-enamel').low).toBeGreaterThan(heights('cut-cementum').low + 1);
    expect(heights('cut-enamel').low).toBeGreaterThan(heights('cut-cementum').high - 0.12);
  });

  it('ends the chapters on a loose tooth, decay and brushing with the dentist', () => {
    for (const i of [2, 4, 5]) {
      expect(chapters[i]!.body).toMatch(/ask a dentist/);
      expect(chapters[i]!.body).toMatch(/问牙医/);
    }
  });
});
