import { expect, test, type Page } from '@playwright/test';

/** The iPad app's entry page (docs/94). It is in every build but only the app opens it. */
test.use({ viewport: { width: 1366, height: 1024 }, serviceWorkers: 'block' });

const errorsOf = (page: Page) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  return errors;
};
const open = async (page: Page, path = '/zh/play/') => {
  await page.goto(path);
  await expect(page.locator('#play[data-ready]')).toBeAttached();
  await expect(page.locator('.wash')).toHaveCount(0);
};
const world = (page: Page, id: string) => page.locator(`[data-world="${id}"]`);
const go = async (page: Page, id: string) => {
  await page.locator('.dock button').nth(['space', 'earth', 'wild', 'body', 'machine', 'math', 'sg', 'time'].indexOf(id)).click();
  await expect(world(page, id)).toBeInViewport({ ratio: 0.99 });
};

test('every world answers a touch, without scrolling down', async ({ page }) => {
  const errors = errorsOf(page);
  await open(page);
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);
  const say = (id: string) => world(page, id).locator('.say');
  const hero = (id: string) => world(page, id).locator('.hero');

  await go(page, 'space');
  const box = (await hero('space').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(say('space')).toHaveText('松手！');
  await page.mouse.up();
  await expect(say('space')).toHaveText('升空！');
  await expect(say('space')).toHaveText('再发射一次？');

  await go(page, 'earth');
  await hero('earth').click();
  await expect(say('earth')).toHaveText('咔嚓！再来一次？');
  await go(page, 'wild');
  await hero('wild').click();
  await expect(say('wild')).toContainText('后腿');
  await go(page, 'body');
  await hero('body').click();
  await expect(say('body')).toContainText('扑通');
  await go(page, 'machine');
  for (let i = 0; i < 3; i++) await hero('machine').click();
  await expect(say('machine')).toHaveText('屋里的热，被它搬到屋外了');
  await go(page, 'math');
  const pizza = (await hero('math').boundingBox())!;
  await hero('math').click({ position: { x: pizza.width * 0.72, y: pizza.height * 0.62 } });
  await expect(world(page, 'math').locator('h1')).toHaveText('还剩 7/8');
  await hero('math').click({ position: { x: pizza.width * 0.6, y: pizza.height * 0.75 } });
  await expect(say('math')).toHaveText('6/8 也可以写成 3/4');
  await go(page, 'sg');
  await hero('sg').click();
  await expect(world(page, 'sg')).toHaveClass(/night/);
  await go(page, 'time');
  const dial = (await page.locator('.dial').boundingBox())!;
  await page.mouse.move(dial.x + dial.width / 2, dial.y + 20);
  await page.mouse.down();
  await page.mouse.move(dial.x + dial.width / 2 - 170, dial.y + 30, { steps: 10 });
  await page.mouse.up();
  await expect(world(page, 'time').locator('h1')).toHaveText('约 1760 年');
  expect(errors).toEqual([]);
});

test('a topic opened from the page has a coloured sticker on the way back', async ({ page }) => {
  await open(page, '/en/play/#machine');
  await expect(page.locator('.book-button')).toHaveText('Stickers 0/79');
  await page.locator('.book-button').click();
  const grid = page.locator('.grid');
  await expect(grid.locator('.sticker')).toHaveCount(79);
  expect(await grid.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true);
  await grid.locator('[data-topic="fractions"]').click();
  await page.waitForURL('**/en/topics/fractions/');
  await page.goto('/en/play/');
  await expect(page.locator('.book-button')).toHaveText('Stickers 1/79');
  await expect(page.locator('.grid [data-topic="fractions"]')).toHaveClass(/on/);
  await expect(page.locator('.grid [data-topic="fractions"] img')).toHaveAttribute('src', '/play/c-fractions.webp');
});

for (const size of [{ width: 820, height: 1180 }, { width: 1024, height: 768 }, { width: 1194, height: 834 }, { width: 507, height: 1024 }]) {
  test(`fits ${size.width} × ${size.height}: nothing covers the button, targets are at least 44 px`, async ({ page }) => {
    await page.setViewportSize(size);
    for (const locale of ['en', 'zh']) {
      await open(page, `/${locale}/play/`);
      const problems = await page.evaluate(() => {
        const out: string[] = [];
        document.querySelectorAll<HTMLElement>('.world').forEach((w) => {
          const id = w.dataset.world!;
          const go = w.querySelector('.go')!.getBoundingClientRect();
          const shelf = w.querySelector('.shelf')!.getBoundingClientRect();
          const h1 = w.querySelector('h1')!;
          if (go.bottom > shelf.top) out.push(`${id}: button under the shelf`);
          if (h1.scrollWidth > h1.clientWidth + 1) out.push(`${id}: title too wide`);
        });
        document.querySelectorAll<HTMLElement>('.top button, .top a, .dock button, .go').forEach((b) => {
          const r = b.getBoundingClientRect();
          if (r.width < 44 || r.height < 44) out.push(`${b.className || b.ariaLabel}: ${r.width} × ${r.height}`);
        });
        return out;
      });
      expect(problems, locale).toEqual([]);
    }
  });
}

test('the website’s own pages do not lead here', async ({ page, request }) => {
  await page.goto('/zh/');
  await expect(page.locator('.home')).toBeVisible();
  expect(page.url()).toMatch(/\/zh\/$/);
  await expect(page.locator('a[href*="/play/"]')).toHaveCount(0);
  expect(await (await request.get('/sw.js')).text()).not.toContain('play/index.html');
});
