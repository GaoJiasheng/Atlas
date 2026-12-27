import { expect, test, type Page } from '@playwright/test';
import worlds from '../src/play/worlds.json' with { type: 'json' };

/** One sticker for each topic on the page. */
const MACHINES = worlds.worlds.find((w) => w.id === 'machine')!.groups.flatMap((g) => g.topics).length;
const TOPICS = new Set(worlds.worlds.flatMap((w) => w.groups.flatMap((g) => g.topics))).size;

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
  await page.locator('.tabs button').nth(['space', 'earth', 'wild', 'body', 'machine', 'math', 'sg', 'time'].indexOf(id)).click();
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
  await page.mouse.move(dial.x + dial.width / 2, dial.y + 40);
  await page.mouse.down();
  await page.mouse.move(dial.x + dial.width / 2 - 170, dial.y + 50, { steps: 10 });
  await page.mouse.up();
  await expect(world(page, 'time').locator('h1')).toHaveText('约 1760 年');
  expect(errors).toEqual([]);
});

test('a topic opened from the page has a coloured sticker on the way back', async ({ page }) => {
  await open(page, '/en/play/#machine');
  const book = page.locator('.book-button');
  const tray = page.locator('.tray');
  await expect(book).toHaveText(`Stickers 0/${TOPICS}`);
  await expect(tray.locator('.sticker')).toHaveCount(TOPICS);
  await book.click();
  await expect(tray).toHaveClass(/open/);
  await expect(tray.locator('h2')).toHaveText('Machines');
  await expect(tray.locator('.sticker:visible')).toHaveCount(MACHINES);
  await page.locator('.tabs button').nth(5).click(); // the page turns with the world behind it
  await expect(tray.locator('h2')).toHaveText('Maths');
  await expect(world(page, 'math')).toBeInViewport();
  await tray.locator('[data-topic="fractions"]').click();
  await page.waitForURL('**/en/topics/fractions/');
  await page.goto('/en/play/');
  await expect(book).toHaveText(`Stickers 1/${TOPICS}`);
  await expect(tray.locator('[data-topic="fractions"]')).toHaveClass(/on/);
  await expect(tray.locator('[data-topic="fractions"] img')).toHaveAttribute('src', '/play/c-fractions.webp');
});

test('the tray pulls up and pushes down, and a swipe on it never opens a topic', async ({ page }) => {
  await open(page);
  const tray = page.locator('.tray');
  const swipe = async (from: { x: number; y: number }, dx: number, dy: number) => {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + dx, from.y + dy, { steps: 6 });
    await page.mouse.up();
  };
  const middle = async () => {
    const box = (await page.locator('.page.current .sticker').first().boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  await swipe(await middle(), 0, -50);
  await expect(tray).toHaveClass(/open/);
  await expect.poll(async () => (await tray.boundingBox())!.y).toBe(72);
  await swipe(await middle(), -90, 0);
  await expect(tray.locator('h2')).toHaveText('草丛');
  await swipe(await middle(), 0, 80);
  await expect(tray).not.toHaveClass(/open/);
  await page.locator('.book-button').click();
  await page.mouse.click(400, 30); // the strip of world above it
  await expect(tray).not.toHaveClass(/open/);
  expect(page.url()).toContain('/zh/play/');
});

test('room to grow: 14 worlds and 40 topics in one of them keep the same layout', async ({ page }) => {
  await open(page, '/zh/play/#space');
  const before = await page.locator('.tray').boundingBox();
  await page.evaluate(() => {
    const tabs = document.querySelector('.tabs')!;
    for (let i = 0; i < 6; i++) tabs.append(tabs.children[i]!.cloneNode(true));
    const row = document.querySelector('.page.current .stickers')!;
    for (let i = 0; i < 35; i++) row.append(row.children[i % 5]!.cloneNode(true));
  });
  expect(await page.locator('.tray').boundingBox()).toEqual(before);
  await expect(page.locator('.book-button')).toBeInViewport({ ratio: 1 });
  const slides = (selector: string) => page.locator(selector).evaluate((el) => {
    el.scrollLeft = 1e5;
    const last = [...el.querySelectorAll('button')].at(-1)!.getBoundingClientRect();
    return el.scrollLeft > 0 && last.right <= el.getBoundingClientRect().right + 1;
  });
  expect(await slides('.tabs')).toBe(true);
  expect(await slides('.page.current')).toBe(true);
});

for (const size of [{ width: 1376, height: 1032 }, { width: 820, height: 1180 }, { width: 1024, height: 768 }, { width: 1194, height: 834 }, { width: 507, height: 1024 }]) {
  test(`fits ${size.width} × ${size.height}: nothing covers button or object, targets are at least 44 px`, async ({ page }) => {
    await page.setViewportSize(size);
    for (const [locale, id] of [['en', 'body'], ['zh', 'time']]) {
      await open(page, `/${locale}/play/#${id}`);
      const problems = await page.evaluate(() => {
        const out: string[] = [];
        const tray = document.querySelector('.tray')!.getBoundingClientRect();
        document.querySelectorAll<HTMLElement>('.world').forEach((w) => {
          const id = w.dataset.world!;
          const go = w.querySelector('.go')!.getBoundingClientRect();
          const hero = w.querySelector('.hero')!.getBoundingClientRect();
          const h1 = w.querySelector('h1')!;
          if (go.bottom > tray.top || hero.bottom > tray.top + 1) out.push(`${id}: behind the tray`);
          if (go.right > hero.left && go.bottom > hero.top + 1) out.push(`${id}: button over the object`);
          if (h1.scrollWidth > h1.clientWidth + 1) out.push(`${id}: title too wide`);
        });
        // A row that goes on past the edge has to look like it.
        const page = document.querySelector('.page.current')!;
        const edge = page.getBoundingClientRect().right;
        const cards = [...page.querySelectorAll('.sticker')].map((s) => s.getBoundingClientRect());
        const cut = cards.find((r) => r.right > edge + 1);
        if (cut && (edge - cut.left < cut.width * 0.2 || edge - cut.left > cut.width * 0.8)) out.push(`last sticker in sight shows ${edge - cut.left} of ${cut.width}`);
        document.querySelectorAll<HTMLElement>('.top button, .top a, .bar button, .go, .page.current .sticker').forEach((b) => {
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
