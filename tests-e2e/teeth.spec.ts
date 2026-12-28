/** teeth (docs/99, draft): the cards of chapters 01, 03 and 05, and a beat link. */
import { expect, test, type Page } from '@playwright/test';
interface Reading { values: Record<string, string | number>; outputs: Record<string, string | number> }
interface Engine { sim(): Reading; setSim(values: Record<string, string | number>): boolean }
const sim = (page: Page) => page.evaluate(() => (window.__atlas!.engine as unknown as Engine).sim());
const set = (page: Page, v: Record<string, string | number>) => page.evaluate((values) => (window.__atlas!.engine as unknown as Engine).setSim(values), v);
const card = (page: Page) => page.locator('.space-try');

async function open(page: Page, chapter: string, params = '', locale = 'en') {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/${locale}/topics/teeth/?ch=${chapter}${params}`);
  await expect.poll(() => page.evaluate(() => Boolean(window.__atlas?.engine)), { timeout: 60_000 }).toBe(true);
}
const controls = (page: Page) => card(page).locator('[data-sim-control]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('data-sim-control')))].sort());

for (const locale of ['en', 'zh']) test(`teeth: the age card counts both sets (${locale})`, async ({ page }) => {
  await open(page, 'two-sets-of-teeth', '', locale);
  await expect(card(page)).toBeVisible({ timeout: 60_000 });
  expect(await controls(page)).toEqual(['age']);
  expect(await set(page, { age: 9 })).toBe(true);
  expect((await sim(page)).outputs).toMatchObject({ 'milk-count': 12, 'adult-count': 12, 'more-of': 'same' });
  expect(await set(page, { age: 21 })).toBe(true);
  expect((await sim(page)).outputs).toMatchObject({ 'milk-count': 0, 'adult-count': 32 });
});

test('teeth: the root card offers the root only, and the decay card the step only', async ({ page }) => {
  await open(page, 'how-a-tooth-lets-go');
  await expect(card(page)).toBeVisible({ timeout: 60_000 });
  expect(await controls(page)).toEqual(['root-left']);
  expect(await set(page, { 'root-left': 33 })).toBe(true);
  expect((await sim(page)).outputs.hold).toBe('wobbles');
  await open(page, 'how-decay-happens');
  await expect(card(page)).toBeVisible({ timeout: 60_000 });
  expect(await controls(page)).toEqual(['decay-step']);
  expect(await set(page, { 'decay-step': 'spot' })).toBe(true);
  expect((await sim(page)).outputs.recover).toBe('can');
  expect(await set(page, { 'decay-step': 'enamel' })).toBe(true);
  expect((await sim(page)).outputs.recover).toBe('dentist');
});

test('teeth: the brushing card changes two habits', async ({ page }) => {
  await open(page, 'brushing-and-fluoride');
  await expect(card(page)).toBeVisible({ timeout: 60_000 });
  expect(await controls(page)).toEqual(['brush', 'sugar']);
});

test('teeth: a beat link opens on its own age', async ({ page }) => {
  await open(page, 'two-sets-of-teeth', '&b=6');
  await expect.poll(() => page.evaluate(() => (window.__atlas?.engine as unknown as Partial<Engine> | undefined)?.sim?.().values.age ?? null), { timeout: 60_000 }).toBe(21);
});
