import { readdirSync, readFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { DIAGRAM_MIN, hudLayoutIssues, hudTest as test, textIssues, touchIssues } from './hud-layout';

/** Topic pages on an iPad (docs/95): one top bar, menus, the portrait fold, and the world's colour in the app only. */
const ENGINES = [
  { slug: 'aircon', world: 'machine' },
  { slug: 'ww2', world: 'time' },
  { slug: 'average', world: 'math' },
] as const;
const LAND = { width: 1180, height: 820 };
const PORT = { width: 820, height: 1180 };
const PORT13 = { width: 1024, height: 1366 };
const MINI = { width: 744, height: 1133 };

test.use({ hasTouch: true, isMobile: true, viewport: LAND, serviceWorkers: 'block' });

const ready = async (page: Page, path: string) => {
  await page.goto(path);
  await page.waitForFunction(() => window.__atlas);
  await page.evaluate(() => window.__atlas!.ready);
};
const state = (page: Page) => page.evaluate(() => window.__atlas!.state());
const open = (page: Page, slug: string, locale = 'en') => ready(page, `/${locale}/topics/${slug}/`);
const view = (page: Page) => page.locator('.atlas-topbar .atlas-dd--touch').first();
const more = (page: Page) => page.locator('.atlas-topbar .atlas-dd--touch').last();

/**
 * The app's page in a browser: the built HTML as it is, with the one test for the app (`capacitor:`) answered yes.
 * Everything after that test (the mark on <html>, the stylesheet from this build) is the shipped code.
 */
const GUARD = "location.protocol === 'capacitor:'";
const asApp = (page: Page) =>
  page.route('**/topics/**', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    const html = await response.text();
    expect(html).toContain(GUARD);
    await route.fulfill({ response, body: html.replaceAll(GUARD, 'true') });
  });

for (const { slug } of ENGINES)
  for (const viewport of [LAND, PORT, PORT13, MINI])
    test(`${slug} ${viewport.width}×${viewport.height}: one 60 px bar, 44 px controls, 12 px text`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await open(page, slug);
      if (viewport !== LAND) await expect(page.locator('.atlas-scene')).toHaveAttribute('data-left', 'collapsed');
      expect((await page.locator('.atlas-topbar').boundingBox())!.height).toBeLessThanOrEqual(61);
      await expect(page.locator('.atlas-topbar__title')).toBeVisible();
      await expect(page.locator('.atlas-topbar :is(.atlas-chips, small, kbd)').filter({ visible: true })).toHaveCount(0);
      await expect(page.locator(':is(.atlas-perf, .space-perf, .atlas-ctl__key)').filter({ visible: true })).toHaveCount(0);
      expect(await touchIssues(page)).toEqual([]);
      expect(await hudLayoutIssues(page)).toEqual([]);
    });

/** One topic for each kind of card with a drawing, the widest names first. */
const CARDS = ['how-planes-fly', 'aircon', 'flush-toilet', 'teeth', 'saturn-v', 'circuits', 'energy-conversion', 'living-things', 'frog-and-chicken', 'sun-earth-moon', 'coral-reef', 'ww2', 'americas-states', 'dinosaur-earth', 'average', 't-rex', 'place-value', 'bar-model-problems'];
for (const slug of CARDS)
  test(`${slug}: the open card’s text keeps to its boxes and stays readable`, async ({ page }) => {
    test.setTimeout(90_000);
    for (const [viewport, locale] of [[LAND, 'en'], [PORT, 'zh'], [PORT13, 'en']] as const) {
      await page.setViewportSize(viewport);
      await open(page, slug, locale);
      const card = page.locator('#atlas-card');
      await page.evaluate(() => window.__atlas!.setCard(true));
      await expect(card).toBeVisible();
      const where = `${slug} ${viewport.width}×${viewport.height} ${locale}`;
      await expect.poll(async () => (await textIssues(page)).texts, where).toBeGreaterThan(3); // The drawing loads on its own.
      await expect.poll(async () => (await textIssues(page)).issues, where).toEqual([]);
      const { min } = await textIssues(page);
      if (min !== null) expect(min, where).toBeGreaterThanOrEqual(DIAGRAM_MIN);
    }
  });

test('the camera menu lists every view, marks the one in use and closes on Escape or a tap outside', async ({ page }) => {
  await open(page, 'aircon');
  const button = view(page).getByRole('button');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.tap();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  const items = view(page).getByRole('menuitemradio');
  expect(await items.count()).toBe(await page.locator('.hud-group--view [data-preset]').count());
  for (const box of await items.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))) expect(box).toBeGreaterThanOrEqual(44);
  const id = (await items.nth(2).getAttribute('data-dd-item'))!;
  await items.nth(2).tap();
  await expect(items).toHaveCount(0);
  await expect.poll(async () => (await state(page)).preset).toBe(id);
  await button.tap();
  await expect(view(page).locator(`[data-dd-item="${id}"]`)).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');
  await expect(items).toHaveCount(0);
  await button.tap();
  await expect(items.first()).toBeVisible();
  await page.touchscreen.tap(420, 500);
  await expect(items).toHaveCount(0);
});

test('More holds stage only, help, the look and the language', async ({ page }) => {
  await open(page, 'aircon');
  const button = more(page).getByRole('button', { expanded: false });
  await button.tap();
  await expect(more(page).getByRole('menuitemcheckbox')).toHaveAttribute('aria-checked', 'false');
  await more(page).getByRole('menuitemcheckbox').tap();
  await expect.poll(async () => (await state(page)).stageOnly).toBe(true);
  await page.keyboard.press('z');
  await expect.poll(async () => (await state(page)).stageOnly).toBe(false);

  await button.tap();
  await more(page).locator('[data-dd-item="guide"]').tap();
  await expect(page.locator('.atlas-guide')).toBeVisible();
  await expect(page.locator('.atlas-guide kbd').first()).toBeVisible();
  await page.locator('.atlas-guide__head button').tap();

  await button.tap();
  await more(page).locator('[data-dd-item="cinema"]').tap();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'cinema');
  await button.tap();
  await expect(more(page).locator('[data-dd-item="cinema"]')).toHaveAttribute('aria-checked', 'true');
  await more(page).locator('[data-dd-item="zh"]').tap();
  await expect(page).toHaveURL(/\/zh\/topics\/aircon\//);
});

for (const viewport of [PORT, PORT13, MINI])
  test(`portrait ${viewport.width}: the card and the panels start folded; the reader’s own choice stays`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await open(page, 'aircon');
    expect(await state(page)).toMatchObject({ card: false, legends: false });
    await page.locator('.atlas-card__tab').tap();
    await expect(page.locator('#atlas-card')).toBeVisible();
    await page.reload();
    await page.waitForFunction(() => window.__atlas);
    await expect(page.locator('#atlas-card')).toBeVisible();
    expect(await state(page)).toMatchObject({ card: true, legends: false });
  });

test('the fractions background chapter offers four pictures and draws the one picked', async ({ page }) => {
  await open(page, 'fractions', 'zh');
  const items = view(page).getByRole('menuitemradio');
  const drawing = page.locator('.ms-svg');
  let before = await drawing.innerHTML();
  await view(page).getByRole('button').tap();
  await expect(items).toHaveCount(4);
  for (const i of [1, 2, 3]) {
    if (i > 1) await view(page).getByRole('button').tap();
    await items.nth(i).tap();
    await expect.poll(() => drawing.innerHTML()).not.toBe(before);
    before = await drawing.innerHTML();
  }
});

test('portrait starts with the left column folded; the reader’s own choice stays', async ({ page }) => {
  await page.setViewportSize(PORT);
  await open(page, 'ww2');
  const scene = page.locator('.atlas-scene');
  await expect(scene).toHaveAttribute('data-left', 'collapsed');
  await page.locator('.atlas-left-tab').tap();
  await expect(scene).toHaveAttribute('data-left', 'open');
  await page.reload();
  await page.waitForFunction(() => window.__atlas);
  await expect(scene).toHaveAttribute('data-left', 'open');
});

for (const { slug } of ENGINES)
  test(`${slug}: every chapter is a tap away with the dock folded`, async ({ page }) => {
    await open(page, slug);
    const fold = page.locator('.atlas-axis__fold');
    if (await fold.count()) {
      if ((await fold.getAttribute('aria-expanded')) === 'true') await fold.tap();
      await expect(fold).toHaveAttribute('aria-expanded', 'false');
      expect((await fold.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await fold.tap();
    }
    const chapters = page.locator('.atlas-axis__btn, .ts-seg__btn');
    const n = await chapters.count();
    expect(n).toBeGreaterThan(3);
    for (const i of [n - 1, 1]) {
      const chapter = chapters.nth(i);
      const id = (await chapter.getAttribute('data-chapter')) ?? (await chapter.getAttribute('data-segment'));
      // On its label: the beats above (timeline) or below (axis) are their own targets.
      const label = (await chapter.locator('.atlas-axis__no, .ts-seg__no').boundingBox())!;
      await page.touchscreen.tap(label.x + label.width / 2, label.y + label.height / 2);
      await expect.poll(async () => (await state(page)).chapter).toBe(id);
    }
  });

for (const { slug, world } of ENGINES)
  test(`in the app ${slug} wears the ${world} world`, async ({ page }) => {
    await asApp(page);
    await page.addInitScript(() => {
      // The first frame that has a body must already have the colour (no flash).
      const look = () => {
        if (!document.body) return requestAnimationFrame(look);
        (window as unknown as { firstBar: string }).firstBar = getComputedStyle(document.documentElement).getPropertyValue('--bar').trim();
      };
      requestAnimationFrame(look);
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await open(page, slug, 'zh');
    await expect(page.locator('html')).toHaveAttribute('data-world', world);
    expect(await page.evaluate(() => (window as unknown as { firstBar: string }).firstBar)).not.toBe('');
    const paint = await page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement('i'));
      const of = (token: string) => ((probe.style.color = `var(${token})`), getComputedStyle(probe).color);
      const css = (selector: string) => getComputedStyle(document.querySelector(selector)!);
      return {
        want: { bar: of('--bar'), ink: of('--bar-ink'), here: of('--here'), signal: of('--signal') },
        bar: css('.atlas-topbar').backgroundColor,
        next: css('.atlas-panel__next').backgroundColor,
        nextInk: css('.atlas-panel__next').color,
        here: css('[data-state="current"] :is(.atlas-axis__no, .ts-seg__no)').color,
      };
    });
    expect(paint.bar).toBe(paint.want.bar);
    expect(paint.next).toBe(paint.want.bar);
    expect(paint.nextInk).toBe(paint.want.ink);
    expect(paint.here).toBe(paint.want.here);
    expect(paint.want.here).not.toBe(paint.want.signal);
    expect(await touchIssues(page)).toEqual([]);
    expect(errors).toEqual([]);
    await page.locator('.atlas-brand').tap();
    await expect(page).toHaveURL(/\/zh\/play\//);
  });

test('the website stays as it is: no world, no app colours, no request for them', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (r) => asked.push(new URL(r.url()).pathname));
  for (const { slug } of ENGINES) {
    await open(page, slug);
    await expect(page.locator('html')).not.toHaveAttribute('data-world');
    expect(
      await page.evaluate(() => {
        const cs = getComputedStyle(document.documentElement);
        return [cs.getPropertyValue('--world-space'), cs.getPropertyValue('--bar'), cs.getPropertyValue('--here') === cs.getPropertyValue('--signal')];
      }),
    ).toEqual(['', '', true]);
  }
  expect(asked.filter((path) => path.includes('/play/'))).toEqual([]);
});

test('a topic in no world keeps the plain look in the app too', () => {
  const { worlds } = JSON.parse(readFileSync(new URL('../src/play/worlds.json', import.meta.url), 'utf8')) as { worlds: { groups: { topics: string[] }[] }[] };
  const placed = new Set(worlds.flatMap((w) => w.groups.flatMap((g) => g.topics)));
  const root = new URL('../dist/en/topics/', import.meta.url);
  const pages = readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory());
  const loose = pages.filter((d) => !placed.has(d.name));
  expect(loose.length).toBeGreaterThan(0);
  for (const { name } of pages) expect(readFileSync(new URL(`${name}/index.html`, root), 'utf8').includes('dataset.world'), name).toBe(placed.has(name));
});
