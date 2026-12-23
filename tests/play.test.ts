import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse } from 'yaml';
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
    const words = [...Object.values(SAY), ...Object.values(SHORT_NAMES), ...ERAS.map((e) => e.when), ...WORLDS.flatMap((w) => [w.name, w.title, w.say])];
    for (const w of words) expect(w.en.trim() && w.zh.trim(), JSON.stringify(w)).toBeTruthy();
    expect(fill(SAY.book.zh, { n: 3, all: 79 })).toBe('贴纸册 3/79');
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
