/** t-rex (docs/98, draft): the comparison and walking cards, the poses, and the skin that can be switched off. */
import { expect, test, type Page } from '@playwright/test';
interface Reading { values: Record<string, string | number>; outputs: Record<string, string | number> }
interface Engine { sim(): Reading; setSim(values: Record<string, string | number>): boolean }
const sim = (page: Page) => page.evaluate(() => (window.__atlas!.engine as unknown as Engine).sim());
const set = (page: Page, v: Record<string, string | number>) => page.evaluate((values) => (window.__atlas!.engine as unknown as Engine).setSim(values), v);
const card = (page: Page) => page.locator('.space-try');
const controls = (page: Page) => card(page).locator('[data-sim-control]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('data-sim-control')))].sort());
const pose = (page: Page) => page.evaluate(() => (window.__atlas?.state() as unknown as { pose?: string | null } | undefined)?.pose ?? null);

async function open(page: Page, chapter: string, params = '', locale = 'en') {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/${locale}/topics/t-rex/?ch=${chapter}${params}`);
  await expect.poll(() => page.evaluate(() => Boolean(window.__atlas?.engine)), { timeout: 60_000 }).toBe(true);
}

for (const [locale, chapter, ids] of [
  ['en', 'standing-beside-it', ['beside']],
  ['zh', 'skull-and-bite', ['bite-end', 'bite-study']],
  ['en', 'legs-and-tail', ['pace']],
  ['zh', 'growing-up', ['growth-study']],
] as const) test(`t-rex: the card of ${chapter} offers only its own controls (${locale})`, async ({ page }) => {
  await open(page, chapter, '', locale);
  await expect(card(page)).toBeVisible({ timeout: 60_000 });
  expect(await controls(page)).toEqual(ids);
});

test('t-rex: beside a child, a bus and a hatchling', async ({ page }) => {
  await open(page, 'standing-beside-it');
  await expect(card(page)).toBeVisible({ timeout: 60_000 });
  expect((await sim(page)).outputs).toMatchObject({ 'beside-size': 1.33, times: 3 });
  expect(await set(page, { beside: 'bus' })).toBe(true);
  expect((await sim(page)).outputs).toMatchObject({ 'beside-size': 12, times: 1 });
  expect(await set(page, { beside: 'elephant' })).toBe(false);
});

test('t-rex: an easy walk and the model’s limit', async ({ page }) => {
  await open(page, 'legs-and-tail');
  await expect(card(page)).toBeVisible({ timeout: 60_000 });
  expect((await sim(page)).outputs).toMatchObject({ 'walk-kmh': 4.6, 'walk-seconds': 78, 'bone-load': 'holds' });
  expect(await set(page, { pace: 'model-limit' })).toBe(true);
  expect((await sim(page)).outputs).toMatchObject({ 'walk-kmh': 27.7, 'bone-load': 'breaks' });
});

test('t-rex: the beats hold their poses', async ({ page }) => {
  test.setTimeout(180_000);
  for (const [chapter, beat, name] of [['skull-and-bite', 3, 'jaw-open'], ['legs-and-tail', 5, 'step-1'], ['sight-smell-hearing', 4, 'head-turn']] as const) {
    await open(page, chapter, `&b=${beat}`);
    await expect.poll(() => pose(page), { timeout: 60_000 }).toBe(name);
  }
});

test('t-rex: the skin is its own layer and starts only in chapter 06', async ({ page }) => {
  const layers = () => page.evaluate(() => (window.__atlas?.state() as unknown as { layers?: string[] } | undefined)?.layers ?? []);
  await open(page, 'skin-and-feathers');
  await expect.poll(layers, { timeout: 60_000 }).toContain('skin');
  await open(page, 'legs-and-tail');
  await expect.poll(layers, { timeout: 60_000 }).toContain('tail');
  expect(await layers()).not.toContain('skin');
});
