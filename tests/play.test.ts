import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse } from 'yaml';
import { layPage, rowGap } from '../src/play/page';
import { sceneSvg } from '../src/play/scenes';
import { readOpened, syncOpened } from '../src/play/stickers';
import { ERAS, fill, FIRST_ERA, leadTopic, SAY, SHORT_NAMES, WORLDS } from '../src/play/worlds';

const ROOT = join(import.meta.dirname, '..');
const TOPICS = join(ROOT, 'src/content/topics');
const published = readdirSync(TOPICS).filter((slug) => {
  const file = join(TOPICS, slug, 'topic.yaml');
  return existsSync(file) && (parse(readFileSync(file, 'utf8')) as { status?: string }).status === 'published';
});
const listed = WORLDS.flatMap((w) => w.topics);

describe('the app’s entry page (docs/94)', () => {
  it('puts every published topic in exactly one world (add new ones to src/play/worlds.json)', () => {
    expect([...listed].sort()).toEqual([...published].sort());
  });

  it('has the art for every sticker and big object (scripts/play/art.py)', () => {
    const names = [...listed.flatMap((s) => [`s-${s}`, `c-${s}`]), ...WORLDS.map((w) => `hero-${leadTopic(w)}`), ...ERAS.map((e) => `hero-${e.topic}`)];
    expect(names.filter((n) => !existsSync(join(ROOT, 'public/play', `${n}.webp`)))).toEqual([]);
  });

  it('says everything in both languages', () => {
    const words = [...Object.values(SAY), ...Object.values(SHORT_NAMES), ...ERAS.map((e) => e.when), ...WORLDS.flatMap((w) => [w.name, w.title, w.say, ...w.groups.flatMap((g) => g.name ?? [])])];
    for (const w of words) expect(w.en.trim() && w.zh.trim(), JSON.stringify(w)).toBeTruthy();
    expect(fill(SAY.count.zh, { n: 3, all: 79 })).toBe('3/79');
  });

  it('keeps wars off the time dial', () => {
    expect(ERAS[FIRST_ERA]?.topic).toBe('zheng-he');
    for (const e of ERAS) expect(['ww1', 'ww2', 'china-1911-1949']).not.toContain(e.topic);
  });

  it('paints scenery and page only with tokens that exist', () => {
    const tokens = readFileSync(join(ROOT, 'src/theme/play-tokens.css'), 'utf8');
    const css = readFileSync(join(ROOT, 'src/play/play.css'), 'utf8');
    const used = [css, ...WORLDS.map((w) => sceneSvg(w.id) + w.ink)].join(' ').match(/--(?:play|world)-[a-z0-9-]+/g) ?? [];
    expect([...new Set(used)].filter((name) => !tokens.includes(`${name}:`))).toEqual([]);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b(?=[^{}]*;)/i);
  });
});

describe('a page of the sticker book', () => {
  // Width and height of the page on a 13-inch iPad and an iPad mini, both ways up.
  const pages = [[1238, 690], [928, 1034], [1020, 402], [670, 791]] as const;

  it('shows every world of today at once, with cards big enough to tap', () => {
    for (const [width, height] of pages) for (const w of WORLDS) {
      const groups = w.groups.map((g) => g.topics.length);
      const { card, columns } = layPage(groups, width, height);
      const lines = groups.reduce((sum, n) => sum + Math.ceil(n / columns), 0);
      expect(card, `${w.id} at ${width}`).toBeGreaterThanOrEqual(92);
      expect(columns * (card + 16) - 16, `${w.id} at ${width}`).toBeLessThanOrEqual(width);
      expect(lines * (card * 0.86 + 56), `${w.id} at ${width}`).toBeLessThanOrEqual(height);
    }
  });

  it('spreads one group evenly, saves lonely rows, and scrolls when there is too much', () => {
    expect(layPage([6], 1238, 690).columns).toBe(3);
    expect(layPage([5, 6], 1238, 690).columns).toBe(6);
    expect(layPage([60, 60, 60], 1020, 402)).toEqual({ card: 132, columns: 7 });
  });
});

it('a row too long for the screen shows half of its last sticker', () => {
  for (const [width, card] of [[1307, 118], [1150, 95], [1076, 88], [980, 120], [707, 120], [482, 117]] as const) {
    const gap = rowGap(width, card);
    expect(gap).toBeGreaterThanOrEqual(8);
    expect((width / (card + gap)) % 1).toBeCloseTo(0.5);
  }
});

describe('opened topics', () => {
  const web = new Map<string, string>();
  const stub = (kept: string[] | null) => {
    const save = vi.fn(() => Promise.resolve());
    vi.stubGlobal('localStorage', { getItem: (k: string) => web.get(k) ?? null, setItem: (k: string, v: string) => web.set(k, v) });
    vi.stubGlobal('window', kept ? { Capacitor: { Plugins: { AtlasStickers: { load: () => Promise.resolve({ topics: kept }), save } } } } : {});
    return save;
  };
  afterEach(() => {
    web.clear();
    vi.unstubAllGlobals();
  });

  it('are remembered in a browser', async () => {
    stub(null);
    await syncOpened('heat');
    expect([...readOpened()]).toEqual(['heat']);
  });

  it('come back from the app’s own file after web storage is cleared', async () => {
    const save = stub(['heat', 'sound']);
    expect([...(await syncOpened())].sort()).toEqual(['heat', 'sound']);
    expect([...readOpened()].sort()).toEqual(['heat', 'sound']);
    expect(save).not.toHaveBeenCalled();
    await syncOpened('forces');
    expect(save).toHaveBeenCalledWith({ topics: expect.arrayContaining(['heat', 'sound', 'forces']) });
  });
});
