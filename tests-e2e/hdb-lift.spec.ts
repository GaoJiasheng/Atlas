/** hdb-lift (docs/82, draft): the chapter 03 try-it card, the resting places of the car and the safety gear test. */
import { expect, test, type Page } from '@playwright/test';
interface Reading { values: Record<string, string | number>; outputs: Record<string, string | number> }
interface Engine { sim(): Reading; setSim(values: Record<string, string | number>): boolean }
const sim = (page: Page) => page.evaluate(() => (window.__atlas!.engine as unknown as Engine).sim());
const set = (page: Page, v: Record<string, string | number>) => page.evaluate((values) => (window.__atlas!.engine as unknown as Engine).setSim(values), v);
const card = (page: Page) => page.locator('.space-try');

async function open(page: Page, chapter: string, params = '', locale = 'en') {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/${locale}/topics/hdb-lift/?ch=${chapter}${params}`);
  await expect.poll(() => page.evaluate(() => Boolean(window.__atlas?.engine)), { timeout: 60_000 }).toBe(true);
}

for (const locale of ['en', 'zh']) test(`hdb-lift: the card offers load, counterweight and direction only (${locale})`, async ({ page }) => {
  await open(page, 'the-counterweight', '', locale);
  await expect(card(page)).toBeVisible({ timeout: 60_000 });
  const ids = await card(page).locator('[data-sim-control]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('data-sim-control')))]);
  expect(ids.sort()).toEqual(['counterweight', 'direction', 'load']);
});

test('hdb-lift: a full car with and without the counterweight, and an empty one', async ({ page }) => {
  await open(page, 'the-counterweight');
  await expect(card(page)).toBeVisible({ timeout: 60_000 });
  expect(await set(page, { load: 1000, counterweight: 'with', direction: 'up' })).toBe(true);
  expect((await sim(page)).outputs).toMatchObject({ 'motor-kw': 11.8, 'trip-wh': 58, role: 'lifts' });
  expect(await set(page, { counterweight: 'without' })).toBe(true);
  expect((await sim(page)).outputs['motor-kw']).toBe(45);
  expect(await set(page, { counterweight: 'with', load: 0 })).toBe(true);
  expect((await sim(page)).outputs).toMatchObject({ 'motor-kw': 0, 'back-wh': 30, role: 'holds-back' });
  expect(await set(page, { load: 100 })).toBe(false);
});

test('hdb-lift: the doors beat runs the doors, and the safety test beat holds its pose', async ({ page }) => {
  await open(page, 'doors-and-locks', '&b=2');
  await expect.poll(() => page.evaluate(() => (window.__atlas?.engine as unknown as Partial<Engine> | undefined)?.sim?.().values.car ?? null), { timeout: 60_000 }).toBe('doors');
  await expect(card(page)).toHaveCount(0);
  await open(page, 'stopping-safely', '&b=3');
  await expect.poll(() => page.evaluate(() => (window.__atlas!.state() as unknown as { pose?: string | null }).pose ?? null), { timeout: 60_000 }).toBe('safety-test');
});

test('hdb-lift: on a trip the car label rides with the car, and the sheave label stays', async ({ page }) => {
  test.setTimeout(240_000);
  await open(page, 'ropes-and-sheave', '&b=1');
  const at = (id: string) => page.evaluate((p) => (window.__atlas?.engine as unknown as { anchor(id: string): { y: number } | null } | undefined)?.anchor?.(p)?.y ?? null, id);
  await expect.poll(() => at('car-cabin'), { timeout: 60_000 }).not.toBeNull();
  const seen = { car: [] as number[], sheave: [] as number[] };
  const range = (v: number[]) => Math.max(...v) - Math.min(...v);
  // The camera settles first (the sheave stands still on the page), then the car has to leave it behind.
  await expect.poll(async () => {
    seen.sheave = [...seen.sheave.slice(-2), (await at('traction-sheave'))!];
    return seen.sheave.length === 3 && range(seen.sheave) < 0.5;
  }, { timeout: 60_000 }).toBe(true);
  await expect.poll(async () => {
    seen.car.push((await at('car-cabin'))!);
    seen.sheave.push((await at('traction-sheave'))!);
    return range(seen.car);
  }, { timeout: 90_000 }).toBeGreaterThan(80);
  expect(range(seen.sheave)).toBeLessThan(3);
});
