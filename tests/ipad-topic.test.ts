import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import worlds from '../src/play/worlds.json';

/** Topic pages in the iPad app (docs/95 §4): the colours of the eight worlds, and where they may appear. */
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const css = read('src/play/topic.css');
const declared = (text: string) => new Map([...text.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1]!, m[2]!.trim()]));
const play = declared(read('src/theme/play-tokens.css'));
const site = read('src/theme/tokens.css');

const channel = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const luminance = (hex: string) => {
  const h = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1);
  const [r, g, b] = [0, 2, 4].map((i) => channel(Number.parseInt(h.slice(i, i + 2), 16) / 255)) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
};
const blockOf = (selector: string) => {
  const at = css.indexOf(`${selector} {`);
  expect(at, selector).toBeGreaterThanOrEqual(0);
  return declared(css.slice(at, css.indexOf('}', at)));
};
/** A world's `--name`, followed through `var()` to its hex value. */
const colour = (world: string, name: string): string => {
  const own = blockOf(`:root[data-world="${world}"]`);
  let value = own.get(name) ?? play.get(name);
  for (let i = 0; value?.startsWith('var(') && i < 5; i++) {
    const next = value.slice(4, -1);
    value = own.get(next) ?? play.get(next);
  }
  expect(value, `${world} ${name}`).toMatch(/^#[0-9a-f]{3,6}$/);
  return value!;
};
const LIGHT = ['earth', 'machine', 'math'];

describe('a topic page in the app wears its world', () => {
  for (const { id } of worlds.worlds)
    it(`${id}: every text on its colours reads at 4.5:1 or better`, () => {
      const [bar, ink, pill] = [colour(id, '--bar'), colour(id, '--bar-ink'), colour(id, '--bar-pill')];
      expect(contrast(bar, ink)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(pill, ink)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(colour(id, '--play-white'), LIGHT.includes(id) ? ink : bar)).toBeGreaterThanOrEqual(4.5);
      for (const paper of ['#e9e4d8', '#f1ede4']) {
        expect(site, `paper token ${paper}`).toContain(paper);
        expect(contrast(colour(id, '--world-mark'), paper)).toBeGreaterThanOrEqual(4.5);
      }
      for (const dark of ['#1f2124', '#242629']) {
        expect(site, `cinema token ${dark}`).toContain(dark);
        expect(contrast(colour(id, '--world-mark-dark'), dark)).toBeGreaterThanOrEqual(4.5);
      }
    });

  it('light worlds use their dark ink on white', () => {
    const rule = css.match(/:root:is\(([^)]*)\) \{\s*--bar-on-white: var\(--bar-ink\)/)![1]!;
    expect([...rule.matchAll(/"([a-z]+)"/g)].map((m) => m[1])).toEqual(LIGHT);
    for (const { id } of worlds.worlds) expect(colour(id, '--bar-ink') === colour(id, '--play-white')).toBe(!LIGHT.includes(id));
  });

  it('takes every colour from a token and touches nothing without a world', () => {
    expect(css.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/#[0-9a-f]{3,8}\b|\brgb|\bhsl/i);
    const selectors = css.replace(/\/\*[\s\S]*?\*\//g, '').match(/[^{}]+(?=\{)/g)!.map((s) => s.trim()).filter((s) => !s.startsWith('@'));
    // The self-playing topic (docs/101) has its own elements, which exist in the app only.
    for (const s of selectors) expect(s).toMatch(/^(?::root(?::is\()?\[data-(?:world|story)|\.atlas-present\[data-story\]|\.atlas-story)/);
    // The signal colour keeps its meaning: maps, models, links and data never change.
    expect(css).not.toContain('--signal');
  });
});
