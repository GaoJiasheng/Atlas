/**
 * MathScene e2e on volume (docs/81 §7 P, §8): a beat from the chapter axis; the water already at its depth under reduced
 * motion; piling cubes on the plan by tapping on a phone and by keyboard alone; finishing a cuboid on isometric paper by
 * keyboard alone and by tapping dots (an edge one space short diagnosed); a volume in square units diagnosed; the
 * practice to its summary; every check solved through the browser; zh, cinema and the phone (finger-sized buttons, no
 * sideways scroll). No school level is shown anywhere.
 */
import { expect, test, type Page } from '@playwright/test';

type Info = { id: string; kind: string; done: boolean; revealed: boolean; tries: number; feedback: { code: string | null } | null };
type Engine = {
  task(): Info;
  tasks(): { step: string; index: number; id: string; practice: boolean }[];
  goToTask(step: string, index: number, options: { instant: boolean }): void;
  solve(): boolean;
};
const info = (page: Page) => page.evaluate(() => (window.__atlas!.engine as unknown as Engine).task());
const state = (page: Page) => page.evaluate(() => window.__atlas!.state() as unknown as { chapter: string; beat: number });
const tray = (page: Page) => page.locator('[data-hud-panel="task"]');
const check = (page: Page) => tray(page).locator('[data-command="check"]').click();
async function open(page: Page, locale = 'en', chapter = 'unit-cubes', beat?: number) {
  await page.goto(`/${locale}/topics/volume/?ch=${chapter}${beat ? `&b=${beat}` : ''}`);
  await page.waitForFunction(() => window.__atlas?.ready, null, { timeout: 30_000 });
  await page.evaluate(() => window.__atlas!.setLegends(true));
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
const press = async (page: Page, key: string, times: number) => {
  for (let i = 0; i < times; i++) await page.keyboard.press(key);
};

test.describe('volume', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
  });

  test('a beat tick lifts the layers; the solid keeps its 12 cubes', async ({ page }) => {
    await open(page);
    await page.locator('.atlas-axis__tick[data-beat="unit-cubes.3"]').click();
    await expect.poll(async () => (await state(page)).beat).toBe(3);
    await expect(page.locator('.ms-cube[data-dashed]')).toHaveCount(2);
    await expect(page.locator('.ms-beatline')).toContainText('The solid has 12 unit cubes.');
    await expect(page.locator('body')).not.toContainText(/\bP[1-6]\b|Primary [1-6]/);
  });

  test('reduced motion: the poured water stands at its depth at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, 'en', 'litres-and-cubic-centimetres', 1);
    await page.locator('.atlas-axis__tick[data-beat="litres-and-cubic-centimetres.1"]').click();
    await expect.poll(async () => (await state(page)).beat).toBe(1);
    await expect(page.locator('.ms-cubes[data-water="10"]')).toHaveCount(1);
    await expect(page.locator('.ms-cubes[data-moving]')).toHaveCount(0);
  });

  test('build a cuboid by keyboard alone', async ({ page }) => {
    await open(page);
    await task(page, 'unit-cubes', 'uc-build-3-2-2');
    await tray(page).locator('[data-cell="0,0"]').focus();
    for (const row of [0, 1]) {
      for (let x = 0; x < 3; x++) {
        await press(page, 'Enter', 2);
        if (x < 2) await page.keyboard.press(row ? 'ArrowLeft' : 'ArrowRight');
      }
      if (!row) await page.keyboard.press('ArrowUp');
    }
    await expect(tray(page)).toContainText('Cubes used: 12');
    await check(page);
    await expect.poll(async () => (await info(page)).done).toBe(true);
  });

  test('finish a cuboid on isometric paper by keyboard: an edge one space short is diagnosed', async ({ page }) => {
    await open(page, 'en', 'isometric-drawing');
    await task(page, 'isometric-drawing', 'id-4-1-2');
    const paper = page.locator('.ms-iso__pick');
    await paper.focus();
    // From the lowest corner up its edge, then 3 spaces along instead of 4.
    await press(page, 'ArrowUp', 2);
    await page.keyboard.press('Enter');
    await press(page, 'ArrowLeft', 3);
    await press(page, 'ArrowUp', 2);
    await page.keyboard.press('Enter');
    await expect(page.locator('.ms-iso[data-lines="1"]')).toHaveCount(1);
    await check(page);
    await expect.poll(async () => (await info(page)).feedback?.code).toBe('edge-length-wrong');
    await paper.focus();
    await page.keyboard.press('Backspace');
    await expect(page.locator('.ms-iso[data-lines="0"]')).toHaveCount(1);
    await press(page, 'ArrowRight', 3);
    await press(page, 'ArrowDown', 2);
    await page.keyboard.press('Enter');
    await press(page, 'ArrowLeft', 4);
    await press(page, 'ArrowUp', 2);
    await page.keyboard.press('Enter');
    // The far top edge, from the right-hand corner back.
    await press(page, 'ArrowRight', 5);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await press(page, 'ArrowLeft', 4);
    await press(page, 'ArrowUp', 2);
    await page.keyboard.press('Enter');
    await check(page);
    await expect.poll(async () => (await info(page)).done).toBe(true);
  });

  test('a volume written in square units is diagnosed', async ({ page }) => {
    await open(page, 'en', 'cubic-units');
    await task(page, 'cubic-units', 'cu-4-2-1');
    await tray(page).locator('[data-field="w"]').fill('8');
    await tray(page).getByRole('radio', { name: /square centimetre|cm²/ }).click();
    await check(page);
    await expect.poll(async () => (await info(page)).feedback?.code).toBe('square-units');
    await tray(page).getByRole('radio', { name: /cubic centimetre|cm³/ }).click();
    await check(page);
    await expect.poll(async () => (await info(page)).done).toBe(true);
  });

  test('practice: one check per question, then the summary', async ({ page }) => {
    await open(page, 'en', 'practice');
    const ids = await page.evaluate(() => (window.__atlas!.engine as unknown as Engine).tasks().flatMap((t) => (t.practice ? [t.id] : [])));
    expect(ids).toHaveLength(8);
    for (const id of ids) {
      await task(page, 'practice', id);
      await page.evaluate(() => (window.__atlas!.engine as unknown as Engine).solve());
      await page.waitForTimeout(100);
      await check(page);
      await expect.poll(async () => (await info(page)).done).toBe(true);
    }
    await tray(page).locator('.ms-tray__next').click();
    await expect(page.locator('.ms-summary')).toContainText('You got all 8.');
  });

  test('every check solves through the browser controller', async ({ page }) => {
    test.setTimeout(240_000);
    await open(page);
    const pool = (await page.evaluate(() => (window.__atlas!.engine as unknown as Engine).tasks())).filter((t) => !t.practice);
    expect(pool).toHaveLength(56);
    for (const t of pool) {
      await task(page, t.step, t.id);
      await page.evaluate(() => (window.__atlas!.engine as unknown as Engine).solve());
      await check(page);
      await expect.poll(async () => (await info(page)).done, { message: t.id }).toBe(true);
    }
  });

  test('Chinese cinema phone: pile cubes and join dots with a finger, no sideways scroll', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => localStorage.setItem('atlas:theme', 'cinema'));
    await open(page, 'zh', 'cuboid-volume');
    await page.evaluate(() => window.__atlas!.setLegends(false));
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'cinema');
    await task(page, 'cuboid-volume', 'cv-build-18');
    await expect(page.locator('.ms-tray-dock [data-hud-panel="task"]')).toBeVisible();
    for (const b of await page.locator('[data-hud-panel="task"] button:visible').all()) {
      const box = (await b.boundingBox())!;
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(43.5);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    for (const cell of ['0,0', '1,0', '2,0', '0,1', '1,1', '2,1']) for (let k = 0; k < 3; k++) await tray(page).locator(`[data-cell="${cell}"]`).click();
    await check(page);
    await expect.poll(async () => (await info(page)).done).toBe(true);
    await expect(tray(page).locator('[data-another]')).toHaveText('再来一道');

    await task(page, 'isometric-drawing', 'id-4-1-2');
    for (const dot of ['5,2', '1,4', '6,3', '2,5']) await page.locator(`[data-dot="${dot}"]`).click();
    await expect(page.locator('.ms-iso[data-lines="2"]')).toHaveCount(1);
    await check(page);
    await expect.poll(async () => (await info(page)).done).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});
