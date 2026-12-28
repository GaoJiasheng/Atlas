/**
 * MathScene e2e on place value and columns (docs/96 §8): the trade seen on the mat, in the column and in the card at once;
 * 1000 broken up twice, its 9 hundreds, 9 tens and 10 ones on the stage at three sizes; a column worked with the buttons, by
 * tapping the blocks, and by keyboard alone; a slip diagnosed; the practice to its summary; every check solved through the
 * browser; zh, cinema and the phone (finger-sized buttons, no sideways scroll).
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
const tray = (page: Page) => page.locator('[data-hud-panel="task"]');
const check = (page: Page) => tray(page).locator('[data-command="check"]').click();
/** Blocks of a place on the mat (what has gone in a trade left out). */
const blocks = (page: Page, place: string) => page.locator(`.ms-svg .ms-pm__thing[data-place="${place}"]:not([data-gone])`);
const small = (page: Page) => page.locator('.ms-svg .ms-col:not([data-slip]) .ms-col__carry');
async function open(page: Page, locale: string, chapter: string, beat?: number) {
  await page.goto(`/${locale}/topics/place-value/?ch=${chapter}${beat ? `&b=${beat}` : ''}`);
  await page.waitForFunction(() => window.__atlas?.ready, null, { timeout: 30_000 });
  await page.evaluate(() => window.__atlas!.ready);
}
async function task(page: Page, step: string, id: string) {
  await page.evaluate(
    ([s, name]) => {
      const engine = window.__atlas!.engine as unknown as Engine;
      engine.goToTask(s, engine.tasks().find((t) => t.id === name)!.index, { instant: true });
    },
    [step, id] as const,
  );
  await expect.poll(async () => (await info(page)).id).toBe(id);
  await expect(tray(page)).toBeVisible();
}

/** Solves each part of the check on the stage: the trades, then the number where one is asked for. */
async function solve(page: Page) {
  for (let part = 0; part < 2 && !(await info(page)).done; part++) {
    await page.evaluate(() => (window.__atlas!.engine as unknown as Engine).solve());
    await check(page);
  }
}

test.describe('place value', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
  });

  test('a trade is seen on the mat, in the column and in the card at once', async ({ page }) => {
    await open(page, 'en', 'subtracting-in-columns', 1);
    await expect(blocks(page, 'T')).toHaveCount(5);
    await expect(small(page)).toHaveCount(0);
    await page.locator('.atlas-axis__tick[data-beat="subtracting-in-columns.1"]').click();
    await expect(blocks(page, 'T')).toHaveCount(4);
    await expect(blocks(page, 'O')).toHaveCount(12);
    await expect(small(page)).toHaveText(['12', '4']);
    await expect(page.locator('.ms-pv')).toContainText('12');
    // The place lit in the column is the place lit on the mat.
    await expect(page.locator('.ms-mat__col[data-lit]')).toHaveAttribute('data-place', 'O');
  });

  for (const size of [{ width: 1180, height: 820, least: 8 }, { width: 820, height: 1180, least: 8 }, { width: 390, height: 844, least: 5 }])
    test(`1000 broken up can be counted at ${size.width}×${size.height}`, async ({ page }) => {
      await page.setViewportSize(size);
      await open(page, 'en', 'across-zeros', 4);
      for (const [place, n] of [['H', 9], ['T', 9], ['O', 10], ['Th', 0]] as const) await expect(blocks(page, place)).toHaveCount(n);
      await expect(small(page)).toHaveText(['10', '9', '9', '0']);
      // Measured at rest: a block grows a little as it comes in.
      await expect.poll(async () => (await blocks(page, 'O').first().locator('.ms-block__body').boundingBox())!.width).toBeGreaterThanOrEqual(size.least);
    });

  test('work a subtraction with the buttons; forgetting the ten that was broken up is diagnosed', async ({ page }) => {
    await open(page, 'en', 'subtracting-in-columns');
    await task(page, 'subtracting-in-columns', 'pv-col-84-37');
    await tray(page).locator('[data-trade="T>O"]').click();
    await expect(blocks(page, 'O')).toHaveCount(14);
    await expect(small(page)).toHaveText(['14', '7']);
    for (const key of ['7', '5']) await tray(page).locator('.ms-keypad').getByRole('button', { name: key, exact: true }).click();
    await check(page);
    await expect.poll(async () => (await info(page)).feedback?.code).toBe('trade-not-reduced');
    await tray(page).locator('[data-place="T"]').click();
    await page.keyboard.press('4');
    await check(page);
    await expect.poll(async () => (await info(page)).done).toBe(true);
    // What was taken away stays on the mat, with a line through it.
    await expect(page.locator('.ms-pm__slash')).toHaveCount(10);
  });

  test('tapping a place on the mat trades there, and undo takes it back', async ({ page }) => {
    await open(page, 'en', 'adding-in-columns');
    await task(page, 'adding-in-columns', 'pv-col-28-36');
    await page.locator('.ms-mat__hit[data-place="O"]').click();
    await expect(blocks(page, 'O')).toHaveCount(4);
    await expect(blocks(page, 'T')).toHaveCount(6);
    await expect(small(page)).toHaveText(['1']);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press('u');
    await expect(blocks(page, 'O')).toHaveCount(14);
    await expect(small(page)).toHaveCount(0);
  });

  test('a column across zeros by keyboard alone', async ({ page }) => {
    await open(page, 'en', 'across-zeros');
    await task(page, 'across-zeros', 'pv-col-304-128');
    await tray(page).locator('.ms-box[data-place="O"]').focus();
    // No ten to break up: go one place left, break up a hundred for it, then come back.
    await page.keyboard.press('t');
    await expect(small(page)).toHaveCount(0);
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('t');
    await expect(small(page)).toHaveText(['10', '2']);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('t');
    await expect(small(page)).toHaveText(['14', '9', '2']);
    for (const key of ['6', '7', '1']) await page.keyboard.press(key);
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await info(page)).done).toBe(true);
  });

  test('practice: one check per question, then the summary', async ({ page }) => {
    await open(page, 'en', 'practice');
    const ids = await page.evaluate(() => (window.__atlas!.engine as unknown as Engine).tasks().flatMap((t) => (t.practice ? [t.id] : [])));
    expect(ids).toHaveLength(9);
    for (const id of ids) {
      await task(page, 'practice', id);
      await solve(page);
      await expect.poll(async () => (await info(page)).done).toBe(true);
    }
    await tray(page).locator('.ms-tray__next').click();
    await expect(page.locator('.ms-summary')).toContainText('You got all 9.');
  });

  test('every check solves through the browser controller', async ({ page }) => {
    test.setTimeout(240_000);
    await open(page, 'en', 'thousands');
    const pool = (await page.evaluate(() => (window.__atlas!.engine as unknown as Engine).tasks())).filter((t) => !t.practice);
    expect(pool).toHaveLength(86);
    for (const t of pool) {
      await task(page, t.step, t.id);
      await solve(page);
      await expect.poll(async () => (await info(page)).done, { message: t.id }).toBe(true);
    }
  });

  test('Chinese cinema phone: a four-digit column with a finger, no sideways scroll', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => localStorage.setItem('atlas:theme', 'cinema'));
    await open(page, 'zh', 'across-zeros');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'cinema');
    await task(page, 'across-zeros', 'pv-col-6003-2458');
    const inside = (await tray(page).boundingBox())!;
    for (const b of await tray(page).locator(':is(button, input):visible').all()) {
      const box = (await b.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(43.5);
      expect(box.x + box.width).toBeLessThanOrEqual(inside.x + inside.width);
    }
    for (const x of ['Th>H', 'H>T', 'T>O']) await tray(page).locator(`[data-trade="${x}"]`).click();
    await expect(tray(page).locator('[data-trade="T>O"]')).toBeEnabled();
    if (await tray(page).locator('.ms-keys-show').isVisible()) await tray(page).locator('.ms-keys-show').click();
    for (const key of ['5', '4', '5', '3']) await tray(page).locator('.ms-keypad').getByRole('button', { name: key, exact: true }).click();
    await check(page);
    await expect.poll(async () => (await info(page)).done).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});
