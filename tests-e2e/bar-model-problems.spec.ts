/**
 * MathScene e2e on bar models for word problems (docs/97 §8): the story over its drawing; a drawing filled in by tapping and
 * by keyboard alone, each slip named; a story of two steps in two boxes; nothing on the page gives a check's working away;
 * the longest stories on an iPad and a phone with the drawing and the answer in view at once; the practice to its summary;
 * every check solved through the browser.
 */
import { expect, test, type Page } from '@playwright/test';

type Info = { id: string; kind: string; done: boolean; feedback: { code: string | null } | null };
type Engine = {
  task(): Info;
  tasks(): { step: string; index: number; id: string; practice: boolean }[];
  goToTask(step: string, index: number, options: { instant: boolean }): void;
  solve(): boolean;
};
const info = (page: Page) => page.evaluate(() => (window.__atlas!.engine as unknown as Engine).task());
const code = (page: Page) => expect.poll(async () => (await info(page)).feedback?.code);
const done = (page: Page, message?: string) => expect.poll(async () => (await info(page)).done, { message }).toBe(true);
const tray = (page: Page) => page.locator('[data-hud-panel="task"]');
const check = (page: Page) => tray(page).locator('[data-command="check"]').click();
const place = (page: Page, slot: string) => page.locator(`.ms-svg .ms-place[data-slot="${slot}"]`);
const card = (page: Page, name: string) => tray(page).locator(`[data-card="${name}"]`);
async function open(page: Page, locale: string, chapter: string, beat?: number) {
  await page.goto(`/${locale}/topics/bar-model-problems/?ch=${chapter}${beat ? `&b=${beat}` : ''}`);
  await page.waitForFunction(() => window.__atlas?.ready, null, { timeout: 30_000 });
  await page.evaluate(() => window.__atlas!.ready);
}
async function task(page: Page, id: string) {
  await page.evaluate((name) => {
    const engine = window.__atlas!.engine as unknown as Engine;
    const t = engine.tasks().find((x) => x.id === name)!;
    engine.goToTask(t.step, t.index, { instant: true });
  }, id);
  await expect.poll(async () => (await info(page)).id).toBe(id);
  await expect(tray(page)).toBeVisible();
}
/** Solves each part of the check: the drawing, then the number where one is asked for. */
async function solve(page: Page) {
  for (let part = 0; part < 2 && !(await info(page)).done; part++) {
    await page.evaluate(() => (window.__atlas!.engine as unknown as Engine).solve());
    await check(page);
  }
}

test.describe('bar models for word problems', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
  });

  test('a story stands over its drawing, its numbers and its question marked', async ({ page }) => {
    await open(page, 'en', 'more-than-fewer-than', 5);
    const story = page.locator('.ms-story').filter({ visible: true }).first();
    await expect(story).toContainText('Mei Ling has 130 shells.');
    await expect(page.locator('.ms-svg .ms-amounts__box[data-kind="difference"]')).toHaveCount(1);
    await expect(page.locator('.ms-svg .ms-amounts__box[data-kind="ghost"]')).toHaveCount(1);
  });

  test('fill a drawing in by tapping: names the wrong way round, then the gap as an amount, then right', async ({ page }) => {
    await open(page, 'en', 'more-than-fewer-than');
    await task(page, 'label-stamps-more');
    const put = async (name: string, slot: string) => {
      if ((await card(page, name).getAttribute('aria-pressed')) !== 'true') await card(page, name).click();
      await place(page, slot).click();
    };
    await put('@hui-min', '@arjun');
    await put('@arjun', '@hui-min');
    await put('?', 'arjun');
    await put('120', 'hui-min');
    await put('45', 'difference');
    await check(page);
    await code(page).toBe('longer-bar-swapped');
    await put('@hui-min', '@hui-min');
    await put('@arjun', '@arjun');
    await put('45', 'hui-min');
    await put('120', 'difference');
    await check(page);
    await code(page).toBe('model-mismatch');
    await put('120', 'hui-min');
    await put('45', 'difference');
    await check(page);
    await done(page);
  });

  test('fill a drawing in by keyboard alone, then write the difference', async ({ page }) => {
    await open(page, 'en', 'finding-the-difference');
    await task(page, 'label-visitors');
    for (const [name, slot] of [['425', 'saturday'], ['260', 'friday'], ['?', 'difference']] as const) {
      await card(page, name).focus();
      await page.keyboard.press('Enter');
      await place(page, slot).focus();
      await page.keyboard.press('Enter');
    }
    await tray(page).locator('[data-command="check"]').focus();
    await page.keyboard.press('Enter');
    const box = tray(page).locator('input').first();
    await expect(box).toBeVisible();
    await box.focus();
    await page.keyboard.type('165');
    await page.keyboard.press('Enter');
    await done(page);
  });

  test('two steps in two boxes: stopping after the first is named', async ({ page }) => {
    await open(page, 'en', 'two-steps');
    await task(page, 'juice-all-day');
    const boxes = tray(page).locator('input');
    await expect(boxes).toHaveCount(2);
    await boxes.nth(0).fill('165');
    await boxes.nth(1).fill('165');
    await check(page);
    await code(page).toBe('first-step-only');
    await boxes.nth(1).fill('405');
    await check(page);
    await done(page);
  });

  test('nothing on the page gives the working away before a check is done', async ({ page }) => {
    await open(page, 'en', 'more-than-fewer-than');
    await task(page, 'more-leaves');
    const answer = '245';
    const said = () => page.evaluate(() => [document.querySelector('.ms-card-body')?.textContent ?? '', ...[...document.querySelectorAll('.ms-svg [aria-label]')].map((e) => e.getAttribute('aria-label'))].join(' '));
    expect(await said()).not.toContain(answer);
    await expect(page.locator('.ms-card-body').first()).toContainText('?');
    await solve(page);
    await done(page);
    await expect.poll(said).toContain(answer);
  });

  for (const size of [{ width: 1180, height: 820 }, { width: 820, height: 1180 }, { width: 390, height: 844 }])
    test(`the longest stories at ${size.width}×${size.height}: story, drawing and answer in view, each clear of the others`, async ({ page }) => {
      await page.setViewportSize(size);
      await open(page, 'en', 'parts-and-whole');
      for (const id of ['three-shelves', 'label-stamps-more', 'juice-all-day', 'seats-downstairs', 'how-many-times']) {
        await task(page, id);
        await expect(tray(page).locator('.ms-story')).toBeVisible();
        await expect(page.locator('.ms-svg .ms-amounts').first()).toBeVisible();
        await expect
          .poll(
            () =>
              page.evaluate(() => {
                const panel = document.querySelector('[data-hud-panel="task"]')!.getBoundingClientRect();
                const out: string[] = [];
                for (const e of document.querySelectorAll('.ms-svg .ms-amounts :is(rect, text)')) {
                  const r = e.getBoundingClientRect();
                  if (r.width === 0) continue;
                  if (r.left < -0.5 || r.right > innerWidth + 0.5 || r.top < 0) out.push(`off the stage: ${e.textContent || e.className}`);
                  if (r.right > panel.left + 1 && r.left < panel.right - 1 && r.bottom > panel.top + 1 && r.top < panel.bottom - 1) out.push(`under the panel: ${e.textContent || e.getAttribute('class')}`);
                }
                for (const e of document.querySelectorAll('[data-hud-panel="task"] :is(button, input)')) {
                  const r = e.getBoundingClientRect();
                  if (r.width && (r.right > panel.right + 1 || r.height < 43.5)) out.push(`button: ${e.textContent}`);
                }
                for (const e of document.querySelectorAll('.ms-svg .ms-place > rect')) {
                  const r = e.getBoundingClientRect();
                  if (Math.min(r.width, r.height) < 43.5) out.push(`small place: ${r.width}×${r.height}`);
                }
                return out;
              }),
            { message: id },
          )
          .toEqual([]);
      }
    });

  test('practice: one check per question, then the summary', async ({ page }) => {
    await open(page, 'en', 'practice');
    const ids = await page.evaluate(() => (window.__atlas!.engine as unknown as Engine).tasks().flatMap((t) => (t.practice ? [t.id] : [])));
    expect(ids).toHaveLength(8);
    for (const id of ids) {
      await task(page, id);
      await solve(page);
      await done(page, id);
    }
    await tray(page).locator('.ms-tray__next').click();
    await expect(page.locator('.ms-summary')).toContainText('You got all 8.');
  });

  test('every check solves through the browser controller', async ({ page }) => {
    test.setTimeout(240_000);
    await open(page, 'en', 'parts-and-whole');
    const pool = (await page.evaluate(() => (window.__atlas!.engine as unknown as Engine).tasks())).filter((t) => !t.practice);
    expect(pool).toHaveLength(83);
    for (const t of pool) {
      await task(page, t.id);
      await solve(page);
      await done(page, t.id);
    }
  });

  test('Chinese cinema phone: drawings to choose from stand whole in their cards, no sideways scroll', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => localStorage.setItem('atlas:theme', 'cinema'));
    await open(page, 'zh', 'more-than-fewer-than');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'cinema');
    for (const id of ['model-marbles-altogether', 'model-children-boys', 'model-bags-of-rice-cakes', 'model-three-times', 'whose-bar-beads']) {
      await task(page, id);
      await expect(page.locator('.ms-svg .ms-option .ms-amounts').first()).toBeVisible();
      const spill = () =>
        page.evaluate(() =>
          [...document.querySelectorAll('.ms-svg .ms-option')].flatMap((o) => {
            const c = o.querySelector('.ms-option__card')!.getBoundingClientRect();
            return [...o.querySelectorAll('.ms-amounts :is(rect, text)')]
              .filter((e) => {
                const r = e.getBoundingClientRect();
                return r.left < c.left || r.right > c.right || r.top < c.top || r.bottom > c.bottom;
              })
              .map((e) => e.textContent || e.getAttribute('class'));
          }),
        );
      await expect.poll(spill, { message: id }).toEqual([]);
    }
    await page.locator('.ms-svg .ms-option').first().click();
    await expect(page.locator('.ms-svg .ms-option').first()).toHaveAttribute('aria-checked', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});

/** Beat after beat, as a child turns them: bars and blocks slide from one to the next, and the sum must end up clear of them. */
for (const [slug, size, drawing] of [
  ['bar-model-problems', { width: 1920, height: 1080 }, '.ms-amounts'],
  ['bar-model-problems', { width: 1180, height: 820 }, '.ms-amounts'],
  ['bar-model-problems', { width: 820, height: 1180 }, '.ms-amounts'],
  ['place-value', { width: 1180, height: 820 }, '.ms-beat'],
] as const)
  test(`${slug}: at ${size.width}×${size.height} no number sentence lies on its drawing`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize(size);
    await page.goto(`/en/topics/${slug}/`);
    await page.waitForFunction(() => window.__atlas?.ready, null, { timeout: 30_000 });
    await page.evaluate(() => window.__atlas!.ready);
    const seen = new Set<string>();
    let met = 0;
    const presenting = size.width === 1920;
    const beats = await page.evaluate(() => window.__atlas!.beats().length);
    for (let i = 0; i < 70; i++) {
      if (presenting) {
        if (i >= beats) break;
        await page.evaluate((n) => window.__atlas!.goToBeat(n), i);
      } else await page.keyboard.press('.');
      const r = await page.evaluate(async (selector) => {
        const svg = document.querySelector('.ms-svg')!;
        await new Promise((done) => setTimeout(done, 60));
        const moving = () => svg.getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity);
        for (let k = 0; k < 5 && moving().length; k++) await Promise.allSettled(moving().map((a) => a.finished));
        const g = svg.querySelector(selector);
        const line = document.querySelector('.ms-equation > span');
        if (!g || !line) return null;
        await Promise.allSettled((line.closest('.ms-equation-panel')?.getAnimations() ?? []).map((a) => a.finished));
        const [a, b] = [g.getBoundingClientRect(), line.getBoundingClientRect()];
        return { at: `${location.search} ${line.textContent}`, over: Math.round(Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)), text: line.textContent };
      }, drawing);
      if (!r) continue;
      if (!seen.has(r.at)) met++;
      seen.add(r.at);
      expect.soft(r.over, `${r.at}: "${r.text}" over the drawing by px`).toBeLessThanOrEqual(0);
    }
    expect(met).toBeGreaterThan(12);
  });
