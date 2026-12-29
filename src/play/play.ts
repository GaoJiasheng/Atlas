/**
 * The entry page's behaviour (docs/94): swiping between the worlds, the sticker tray that belongs to the one on
 * show, and the dive into a topic. Markup and scenery come from the page (src/pages/[locale]/play); what each big
 * object does is in toys.ts. Nothing here counts on how many worlds or topics there are.
 */
import { setSavedLocale } from '../lib/prefs';
import { layPage, rowGap } from './page';
import { Particles } from './particles';
import { setMuted, tone } from './sound';
import { readOpened, syncOpened } from './stickers';
import { TOYS, type Toy } from './toys';
import { ERAS, fill, leadTopic, SAY, WORLDS, type Words } from './worlds';

const PREFS = { world: 'atlas:play:world', mute: 'atlas:play:mute' } as const;
/** Session marks: the page has been seen since the app started; the sticker to colour on the way back. */
const SESSION = { started: 'atlas:play:started', fresh: 'atlas:play:fresh' } as const;
/** A topic opened from here plays itself again (docs/101), also the one whose full page was open last. */
const EXPLORED = 'atlas:explore';

const get = (store: Storage, key: string): string | null => {
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
};
const put = (store: Storage, key: string, value: string | null): void => {
  try {
    if (value === null) store.removeItem(key);
    else store.setItem(key, value);
  } catch {
    /* storage unavailable: the page works, it just forgets */
  }
};

export function initPlay(root: HTMLElement): void {
  const one = <T extends Element = HTMLElement>(selector: string, from: ParentNode = root): T => from.querySelector<T>(selector)!;
  const every = <T extends Element = HTMLElement>(selector: string, from: ParentNode = root): T[] => [...from.querySelectorAll<T>(selector)];

  const locale = root.dataset.locale === 'zh' ? 'zh' : 'en';
  const topicBase = root.dataset.topics!;
  const artBase = root.dataset.art!;
  const L = (words: Words, vars: Record<string, string | number> = {}) => fill(words[locale], vars);
  const art = (name: string) => `${artBase}${name}.webp`;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const track = one('.track');
  const worlds = every('.world');
  const tray = one('.tray');
  const tabs = every<HTMLButtonElement>('.tabs button');
  const pages = every('.page');
  let current = 0;
  let opened = readOpened();
  const topicName = (slug: string) => one(`[data-topic="${slug}"] span`).textContent ?? '';

  const particles = new Particles(one<HTMLCanvasElement>('.fx'));
  const burst: Particles['burst'] = (...args) => {
    if (!still) particles.burst(...args);
  };

  /* ---------------------------------------------------------------- */
  /* Big objects (toys.ts)                                             */
  /* ---------------------------------------------------------------- */

  const toys = WORLDS.map((data, i): Toy => {
    const world = worlds[i]!;
    const hero = one('.hero', world);
    const touched = () => world.classList.add('touched');
    const toy = TOYS[data.id]({
      world,
      hero,
      one: (selector) => one(selector, world),
      every: (selector) => every(selector, world),
      title: (words = data.title, vars) => {
        one('h1', world).textContent = L(words, vars);
      },
      say: (words = data.say, vars) => {
        one('.say', world).textContent = typeof words === 'string' ? words : L(words, vars);
      },
      burst,
      spot: (x, y) => {
        const box = hero.getBoundingClientRect();
        return { x: box.left + box.width * x, y: box.top + box.height * y, size: box.width };
      },
      touched,
      topicName,
      art,
      still,
    });
    let held = false;
    hero.addEventListener('pointerdown', (event) => {
      touched();
      held = true;
      toy.down?.(event);
    });
    hero.addEventListener('pointermove', (event) => {
      if (held) toy.move?.(event);
    });
    const release = () => {
      held = false;
      toy.up?.();
    };
    hero.addEventListener('pointerup', release);
    hero.addEventListener('pointercancel', release);
    hero.addEventListener('click', (event) => {
      // `detail` is 0 when VoiceOver or a switch presses the button: no pointer events came first.
      if (event.detail) return toy.tap?.(event);
      touched();
      toy.press();
    });
    hero.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      touched();
      toy.press();
    });
    return toy;
  });

  /* ---------------------------------------------------------------- */
  /* Moving between worlds                                             */
  /* ---------------------------------------------------------------- */

  const dive = one('.dive');
  const isOpen = (panel: HTMLElement) => panel.classList.contains('open');

  /** The native shell colours the status bar after `data-theme`: light text over white-ink worlds. */
  const markStatusBar = () => {
    const light = WORLDS[current]!.ink === '--play-white';
    document.documentElement.dataset.theme = light ? 'cinema' : 'paper';
  };
  function arrive(i: number): void {
    current = i;
    particles.clear();
    tabs.forEach((button, k) => button.setAttribute('aria-current', String(k === i)));
    pages.forEach((page, k) => page.classList.toggle('current', k === i));
    // With more worlds than fit, the row of tabs follows the one on show.
    const tab = tabs[i]!;
    const row = tab.parentElement!;
    row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.clientWidth) / 2, behavior: still || !root.dataset.ready ? 'instant' : 'smooth' });
    showCount();
    lay();
    put(localStorage, PREFS.world, WORLDS[i]!.id);
    markStatusBar();
  }
  const far = worlds.map((world) => one<SVGGElement>('.far', world));
  track.addEventListener(
    'scroll',
    () => {
      const position = track.scrollLeft / innerWidth;
      if (!still) far.forEach((layer, i) => {
        if (Math.abs(i - position) < 1.05) layer.style.transform = `translateX(${(i - position) * -160}px)`;
      });
      const nearest = Math.max(0, Math.min(worlds.length - 1, Math.round(position)));
      if (nearest !== current) arrive(nearest);
    },
    { passive: true },
  );
  const goTo = (i: number, instant = false) => {
    const to = Math.max(0, Math.min(worlds.length - 1, i));
    track.scrollTo({ left: to * innerWidth, behavior: instant || still || Math.abs(to - current) > 2 ? 'instant' : 'smooth' });
  };
  tabs.forEach((button, i) =>
    button.addEventListener('click', () => {
      tone({ from: 420 + (i % 12) * 50, seconds: 0.1, type: 'triangle', volume: 0.2 });
      goTo(i);
    }),
  );
  addEventListener('resize', () => {
    const keep = current;
    particles.fit();
    goTo(keep, true);
    lay();
  });

  /* ---------------------------------------------------------------- */
  /* Sticker tray: one row of the world on show; pulled up, its page of  */
  /* the sticker book                                                    */
  /* ---------------------------------------------------------------- */

  const stickers = every<HTMLButtonElement>('[data-topic]');
  const total = stickers.length;
  const bookButton = one<HTMLButtonElement>('.book-button');
  const coloured = (from: ParentNode) => from.querySelectorAll('.sticker.on').length;
  function showCount(): void {
    const n = coloured(tray);
    one('.count', bookButton).textContent = L(SAY.count, { n, all: total });
    one('h2', tray).textContent = L(WORLDS[current]!.name);
    one('.head .count', tray).textContent = L(SAY.count, { n: coloured(pages[current]!), all: WORLDS[current]!.topics.length });
    one('.left', tray).textContent = L(n === 0 ? SAY.bookNone : n === total ? SAY.bookAll : SAY.bookLeft, { n: total - n });
  }
  function paint(except?: string): void {
    for (const button of stickers) {
      const slug = button.dataset.topic!;
      if (!opened.has(slug) || slug === except || button.classList.contains('on')) continue;
      button.classList.add('on');
      one<HTMLImageElement>('img', button).src = art(`c-${slug}`);
    }
    showCount();
  }
  /** Fit the page on show, however many stickers it has: card size and columns when open, the gaps of the row when not. */
  function lay(): void {
    const page = pages[current]!;
    const { paddingLeft, paddingRight } = getComputedStyle(page);
    if (!isOpen(tray)) {
      page.style.removeProperty('--gap');
      if (page.scrollWidth > page.clientWidth) page.style.setProperty('--gap', `${rowGap(page.clientWidth - parseFloat(paddingLeft), one('.sticker', page).offsetWidth)}px`);
      return;
    }
    // The tray may still be growing: its height comes from where it will end.
    const height = innerHeight - one('.top').offsetHeight - 8 - (tray.offsetHeight - one('.pages', tray).offsetHeight);
    const { card, columns } = layPage(WORLDS[current]!.groups.map((g) => g.topics.length), page.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight), height);
    page.style.setProperty('--card', `${card}px`);
    page.style.setProperty('--cols', String(columns));
  }
  const showBook = (open: boolean) => {
    if (open === isOpen(tray)) return;
    tray.classList.toggle('open', open);
    bookButton.setAttribute('aria-expanded', String(open));
    track.inert = open;
    pages.forEach((page) => {
      page.style.removeProperty('--card');
      page.scrollTo(0, 0);
    });
    lay();
    tone({ from: open ? 300 : 600, to: open ? 600 : 300, seconds: 0.18, type: 'triangle', volume: 0.2 });
    if (!still) every('.sticker', pages[current]!).forEach((sticker, i) => sticker.animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: Math.min(i, 20) * 18, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'backwards' }));
  };
  bookButton.addEventListener('click', () => showBook(!isOpen(tray)));
  one('.close', tray).addEventListener('click', () => {
    showBook(false);
    bookButton.focus({ preventScroll: true });
  });
  // The strip of world above the open tray puts it away.
  root.addEventListener('click', (event) => {
    if (event.target === root) showBook(false);
  });
  // Pull the tray up or push it down; on an open page, swipe on to the next world.
  let pull: { x: number; y: number; top: boolean } | null = null;
  let pulled = false;
  tray.addEventListener('pointerdown', (event) => {
    pull = { x: event.clientX, y: event.clientY, top: pages[current]!.scrollTop <= 0 };
    pulled = false;
  });
  tray.addEventListener('pointermove', (event) => {
    if (!pull || pulled) return;
    const [dx, dy] = [event.clientX - pull.x, event.clientY - pull.y];
    const upright = Math.abs(dy) > Math.abs(dx) * 1.5;
    if (!isOpen(tray)) pulled = upright && dy < -36;
    else pulled = upright ? pull.top && dy > 60 : Math.abs(dx) > 70;
    if (!pulled) return;
    if (!isOpen(tray)) showBook(true);
    else if (upright) showBook(false);
    else goTo(current - Math.sign(dx));
  });
  for (const type of ['pointerup', 'pointercancel']) tray.addEventListener(type, () => (pull = null));
  tray.addEventListener(
    'click',
    (event) => {
      if (!pulled || event.detail === 0) return;
      pulled = false;
      event.stopPropagation(); // that was a swipe, not a tap on the sticker under it
    },
    true,
  );

  /* ---------------------------------------------------------------- */
  /* Into a topic                                                      */
  /* ---------------------------------------------------------------- */

  function goInside(slug: string, from: HTMLElement): void {
    if (isOpen(dive)) return;
    const world = WORLDS.find((w) => w.topics.includes(slug))!;
    const big = slug === leadTopic(world) || ERAS.some((e) => e.topic === slug);
    const box = from.getBoundingClientRect();
    dive.style.setProperty('--x', `${box.left + box.width / 2}px`);
    dive.style.setProperty('--y', `${box.top + box.height / 2}px`);
    dive.style.setProperty('--ground', `var(--world-${world.id})`);
    dive.style.setProperty('--ink', `var(${world.ink})`);
    one<HTMLImageElement>('img', dive).src = art(`${big ? 'hero' : 'c'}-${slug}`);
    one('p', dive).textContent = topicName(slug);
    void dive.offsetWidth; // start the circle from the new spot
    dive.classList.add('open');
    tone({ from: 260, to: 1100, seconds: 0.45, type: 'triangle' });
    if (!opened.has(slug)) put(sessionStorage, SESSION.fresh, slug);
    const remembered = syncOpened(slug);
    setTimeout(() => void remembered.finally(() => location.assign(`${topicBase}${slug}/`)), still ? 0 : 750);
  }
  stickers.forEach((button) => button.addEventListener('click', () => goInside(button.dataset.topic!, button)));
  every('.go').forEach((button, i) => button.addEventListener('click', () => goInside(toys[i]!.topic?.() ?? leadTopic(WORLDS[i]!), button)));
  addEventListener('pageshow', (event) => {
    if (event.persisted) location.reload(); // back from a topic with this page still in memory
  });

  addEventListener('keydown', (event) => {
    if (event.key === 'Escape') showBook(false);
    if (isOpen(dive)) return;
    if (event.key === 'ArrowRight') goTo(current + 1);
    if (event.key === 'ArrowLeft') goTo(current - 1);
  });

  /* ---------------------------------------------------------------- */
  /* Language and sound                                                */
  /* ---------------------------------------------------------------- */

  one('.lang').addEventListener('click', () => setSavedLocale(locale === 'zh' ? 'en' : 'zh'));
  const soundButton = one('.sound');
  let mute = get(localStorage, PREFS.mute) === '1';
  const showSound = () => {
    setMuted(mute);
    soundButton.setAttribute('aria-pressed', String(!mute));
  };
  soundButton.addEventListener('click', () => {
    mute = !mute;
    put(localStorage, PREFS.mute, mute ? '1' : null);
    showSound();
    tone({ from: 600, to: 900, seconds: 0.12, type: 'triangle', volume: 0.2 });
  });
  showSound();

  /* ---------------------------------------------------------------- */
  /* Start                                                             */
  /* ---------------------------------------------------------------- */

  let last = performance.now();
  const frame = (time: number) => {
    const dt = Math.min(0.04, (time - last) / 1000);
    last = time;
    if (!isOpen(tray) && !isOpen(dive)) toys[current]!.frame?.(dt, time / 1000);
    particles.draw(dt);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  const wanted = location.hash.slice(1) || get(localStorage, PREFS.world) || 'earth';
  const first = Math.max(0, WORLDS.findIndex((w) => w.id === wanted));
  goTo(first, true);
  arrive(first);

  // Back from a topic opened for the first time: its sticker takes on colour while the child watches.
  const fresh = get(sessionStorage, SESSION.fresh);
  put(sessionStorage, SESSION.fresh, null);
  paint(fresh ?? undefined);
  const colourIn = (slug: string) => {
    const page = pages[current]!;
    const sticker = page.querySelector<HTMLElement>(`[data-topic="${slug}"]`);
    if (sticker) page.scrollLeft = sticker.offsetLeft - (page.clientWidth - sticker.clientWidth) / 2;
    setTimeout(() => {
      paint();
      if (!sticker) return;
      const box = sticker.getBoundingClientRect();
      burst(box.left + box.width / 2, box.top + box.width / 2, 26, { speed: 320, gravity: 500, seconds: 0.8, colours: ['yellow', 'white', 'coral', 'lime'] });
      tone({ from: 520, to: 1040, seconds: 0.25, type: 'triangle' });
      if (!still) sticker.animate([{ transform: 'none' }, { transform: 'scale(1.35) rotate(-6deg)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.3,1.5,.5,1)' });
    }, 600);
  };
  void syncOpened().then((all) => {
    opened = all;
    if (fresh) colourIn(fresh);
    else paint();
  });

  const wash = one('.wash');
  if (get(sessionStorage, SESSION.started) || still) wash.remove();
  else {
    requestAnimationFrame(() => wash.classList.add('off'));
    setTimeout(() => wash.remove(), 1900);
  }
  put(sessionStorage, SESSION.started, '1');
  put(sessionStorage, EXPLORED, null);
  root.dataset.ready = '';
}
