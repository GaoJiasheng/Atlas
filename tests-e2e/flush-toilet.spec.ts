/** flush-toilet (docs/100, draft): the three try-it cards, the levels on both sides of the bend while they move, and links to beats. */
import { expect, test, type Page } from '@playwright/test';
interface Reading { values: Record<string, string | number>; outputs: Record<string, string | number> }
interface Engine { sim(): Reading; setSim(values: Record<string, string | number>): boolean; fill(id: string): { level: number } | null }
const sim = (page: Page) => page.evaluate(() => (window.__atlas!.engine as unknown as Engine).sim());
/** Before the scene is up the engine has no readings yet. */
const smell = (page: Page) => page.evaluate(() => (window.__atlas?.engine as unknown as Partial<Engine> | undefined)?.sim?.().outputs.smell ?? null);
const set = (page: Page, v: Record<string, string | number>) => page.evaluate((values) => (window.__atlas!.engine as unknown as Engine).setSim(values), v);
const card = (page: Page) => page.locator('.space-try');

async function open(page: Page, chapter: string, params = '', locale = 'en') {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(`/${locale}/topics/flush-toilet/?ch=${chapter}${params}`);
  await expect.poll(() => page.evaluate(() => Boolean(window.__atlas?.engine)), { timeout: 60_000 }).toBe(true);
}

for (const [chapter, controls] of [['inside-the-cistern', ['flush', 'moment']], ['water-in-the-bend', ['moment', 'trap']], ['under-the-street', ['halves']]] as const)
  for (const locale of ['en', 'zh']) test(`flush-toilet: the card in ${chapter} offers its own controls only (${locale})`, async ({ page }) => {
    await open(page, chapter, '', locale);
    await expect(card(page)).toBeVisible({ timeout: 60_000 });
    const ids = await card(page).locator('[data-sim-control]').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('data-sim-control')))]);
    expect(ids.sort()).toEqual([...controls]);
  });

test('flush-toilet: a full flush sends 4.0 L away, a half flush 3.0 L', async ({ page }) => {
  await open(page, 'inside-the-cistern');
  await expect(card(page)).toBeVisible({ timeout: 60_000 });
  expect(await set(page, { flush: 'full', moment: 'valve-shut' })).toBe(true);
  expect((await sim(page)).outputs).toMatchObject({ 'cistern-l': 2, 'fill-valve-state': 'open', 'flush-valve-state': 'shut' });
  expect(await set(page, { flush: 'half' })).toBe(true);
  expect((await sim(page)).outputs['cistern-l']).toBe(3);
  for (const [flush, ml] of [['full', 4000], ['half', 3000]] as const) {
    expect(await set(page, { flush, moment: 'full-again' })).toBe(true);
    expect((await sim(page)).outputs).toMatchObject({ 'gone-ml': ml, 'cistern-l': 6, 'fill-valve-state': 'shut' });
  }
});

test('flush-toilet: both sides of the bend keep level while the water moves', async ({ page }) => {
  test.setTimeout(180_000);
  await open(page, 'water-in-the-bend');
  await expect(card(page)).toBeVisible({ timeout: 60_000 });
  await expect.poll(() => page.evaluate(() => Boolean((window.__atlas!.engine as unknown as Engine).fill('trap-water'))), { timeout: 60_000 }).toBe(true);
  // The two liquids differ in shape, so their heights are read from the scene, frame by frame.
  const heights = () => page.evaluate(() => { const e = window.__atlas!.engine as unknown as Engine; return [e.fill('bowl-water')!.level, e.fill('trap-water')!.level] as const; });
  const start = await heights();
  const most = await page.evaluate(async ([bowl, bend]) => {
    const e = window.__atlas!.engine as unknown as Engine;
    e.setSim({ moment: 'pouring' });
    let apart = 0;
    for (const end = performance.now() + 3000; performance.now() < end; ) {
      await new Promise((r) => setTimeout(r, 15));
      apart = Math.max(apart, Math.abs(e.fill('bowl-water')!.level - bowl - (e.fill('trap-water')!.level - bend)));
    }
    return apart;
  }, start);
  expect(most).toBeLessThan(0.006);
  await expect.poll(async () => (await heights())[0] - start[0], { timeout: 30_000 }).toBeGreaterThan(0.034);
  await expect.poll(async () => { const now = await heights(); return Math.abs(now[0] - start[0] - (now[1] - start[1])); }, { timeout: 30_000 }).toBeLessThan(0.001);
});

test('flush-toilet: a low bend lets air through until the next flush', async ({ page }) => {
  await open(page, 'water-in-the-bend', '&b=3');
  await expect.poll(() => smell(page), { timeout: 60_000 }).toBe('through');
  expect((await sim(page)).outputs['seal-mm']).toBe(0);
  await open(page, 'water-in-the-bend', '&b=4');
  await expect.poll(() => smell(page), { timeout: 60_000 }).toBe('held');
  expect((await sim(page)).outputs['seal-mm']).toBe(50);
});
