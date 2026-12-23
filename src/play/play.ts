/**
 * The entry page's behaviour (docs/94): swiping between the eight worlds, the object to play with in each, the
 * sticker book, and the dive into a topic. Markup and scenery come from the page (src/pages/[locale]/play).
 */
import { setSavedLocale } from '../lib/prefs';
import { hiss, setMuted, tone } from './sound';
import { Particles } from './particles';
import { readOpened, syncOpened } from './stickers';
import { ERAS, fill, FIRST_ERA, leadTopic, SAY, WORLDS, type WorldId, type Words } from './worlds';

const PREFS = { world: 'atlas:play:world', mute: 'atlas:play:mute' } as const;
/** Session marks: the page has been seen since the app started; the sticker to colour on the way back. */
const SESSION = { started: 'atlas:play:started', fresh: 'atlas:play:fresh' } as const;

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
  const wobble = () => Math.random() - 0.5;

  const track = one('.track');
  const worlds = every('.world');
  const dock = every<HTMLButtonElement>('.dock button');
  const heroes = every('.hero');
  const index = (id: WorldId) => WORLDS.findIndex((w) => w.id === id);
  const at = { space: index('space'), earth: index('earth'), wild: index('wild'), body: index('body'), machine: index('machine'), math: index('math'), sg: index('sg'), time: index('time') };

  let current = 0;
  let era = FIRST_ERA;
  let opened = readOpened();

  const say = (world: number, words: Words, vars?: Record<string, string | number>) => {
    one('.say', worlds[world]!).textContent = L(words, vars);
  };
  const title = (world: number, words: Words, vars?: Record<string, string | number>) => {
    one('h1', worlds[world]!).textContent = L(words, vars);
  };
  const touched = (world: number) => worlds[world]!.classList.add('touched');

  const particles = new Particles(one<HTMLCanvasElement>('.fx'));
  const burst: Particles['burst'] = (...args) => {
    if (!still) particles.burst(...args);
  };
  /** A point of a big object (0–1 in its box) on screen, and the box's width. */
  const spot = (world: number, x: number, y: number) => {
    const box = heroes[world]!.getBoundingClientRect();
    return { x: box.left + box.width * x, y: box.top + box.height * y, size: box.width };
  };

  /* ---------------------------------------------------------------- */
  /* Big objects                                                       */
  /* ---------------------------------------------------------------- */

  // Rocket: hold to ignite, let go to launch.
  const rocket = one('#rocket');
  let ignition = 0;
  let flight = 0;
  function launch(): void {
    if (!ignition) return;
    if (ignition < 0.45) say(at.space, SAY.longer);
    else {
      flight = 0.001;
      hiss(2.4, 420, 0.7);
      say(at.space, SAY.liftOff);
    }
    ignition = 0;
  }
  function rocketFrame(dt: number, now: number): void {
    const nozzle = spot(at.space, 0.51, 0.875);
    if (ignition) {
      const before = ignition;
      ignition = Math.min(1, ignition + dt * 1.1);
      burst(nozzle.x, nozzle.y, 1 + Math.floor(ignition * 5), { angle: Math.PI / 2, spread: 0.5, speed: 300 + ignition * 600, width: nozzle.size * 0.09, radius: nozzle.size * 0.03, seconds: 0.4, colours: ['red', 'yellow', 'white'] });
      if (Math.random() < 0.2) hiss(0.12, 300, 0.25 * ignition);
      if (before < 0.45 && ignition >= 0.45) say(at.space, SAY.letGo);
    }
    if (!flight) {
      rocket.style.transform = ignition ? `translate(${wobble() * ignition * 1.6}%, ${wobble() * ignition * 1.2}%)` : still ? '' : `translateY(${Math.sin(now * 1.6) * 1.4}%)`;
      return;
    }
    flight += dt;
    if (flight < 1.7) burst(nozzle.x, nozzle.y, 9, { angle: Math.PI / 2, spread: 0.8, speed: 700, width: nozzle.size * 0.1, radius: nozzle.size * 0.045, grow: 30, seconds: 0.9, colours: ['red', 'yellow', 'white', 'lilac'] });
    rocket.style.transform = `translateY(${flight > 1.9 ? -250 : -(flight ** 2.6) * 46}%)`;
    if (flight > 2.5) {
      flight = 0;
      rocket.style.transform = '';
      rocket.animate([{ transform: 'translateY(-190%)' }, { transform: 'translateY(4%)', offset: 0.8 }, { transform: 'none' }], { duration: still ? 1 : 900, easing: 'cubic-bezier(.2,.8,.3,1)' });
      say(at.space, SAY.relaunch);
    }
  }

  // Skull: poke it and it bites.
  const skull = one('#skull');
  const jaw = one('#jaw');
  let bite = 0;
  let bites = 0;
  function poke(): void {
    bite = 1;
    hiss(0.08, 2500, 0.5);
    tone({ from: 180, to: 60, seconds: 0.12, type: 'square', volume: 0.2 });
    const teeth = spot(at.earth, 0.25, 0.6);
    burst(teeth.x, teeth.y, 14, { speed: 320, gravity: 900, radius: 6, seconds: 0.6, colours: ['white', 'yellow'] });
    say(at.earth, [SAY.bite1, SAY.bite2, SAY.bite3][bites++ % 3]!);
  }
  function skullFrame(dt: number, now: number): void {
    bite = Math.max(0, bite - dt * 1.6);
    // 9° is the mouth as drawn; idle, it breathes a little narrower than that.
    const open = bite ? 9 * Math.abs(Math.cos(bite * 3 * Math.PI)) : 6.5 + Math.sin(now * 1.5) * 2.5;
    jaw.style.transform = `rotate(${still && !bite ? 0 : 9 - open}deg)`;
    skull.style.transform = bite ? `translateX(${wobble() * bite * 2}%) rotate(${-bite * 4}deg)` : '';
  }

  // Grasshopper: touch it and it jumps.
  const hopper = one('#hopper');
  let jump = 0;
  function hop(): void {
    if (jump) return;
    jump = 0.001;
    tone({ from: 300, to: 950, seconds: 0.28, type: 'triangle', volume: 0.3 });
    const feet = spot(at.wild, 0.6, 0.8);
    burst(feet.x, feet.y, 16, { angle: -Math.PI / 2, spread: 2.4, speed: 260, gravity: 900, seconds: 0.7, colours: ['lime', 'sun'] });
    say(at.wild, SAY.hop);
  }
  function hopperFrame(dt: number, now: number): void {
    if (jump) jump += dt * 1.15;
    if (jump >= 1) jump = 0;
    hopper.style.transform = jump
      ? `translate(${-Math.sin(jump * Math.PI) * 26}%, ${-4 * jump * (1 - jump) * 52}%) rotate(${(jump - 0.5) * 36}deg)`
      : still ? '' : `scaleY(${1 + Math.sin(now * 2.4) * 0.012})`;
  }

  // Heart: every poke speeds it up; left alone it slows down.
  const heart = one('#heart');
  const lungs = one('#lungs');
  let rate = 1;
  let phase = 0;
  function beat(): void {
    rate = Math.min(3.6, rate + 0.42);
    const middle = spot(at.body, 0.6, 0.56);
    burst(middle.x, middle.y, 10, { speed: 300, radius: 9, seconds: 0.7, colours: ['white', 'blush'] });
    say(at.body, rate > 3 ? SAY.beatFast : SAY.beat);
  }
  function heartFrame(dt: number, now: number): void {
    rate += (1 - rate) * dt * 0.22;
    const before = phase;
    phase = (phase + dt * rate * 1.05) % 1;
    if (phase < before && rate > 1.15) {
      tone({ from: 70, to: 42, seconds: 0.13, volume: 0.6 });
      tone({ from: 58, to: 38, seconds: 0.12, volume: 0.45, delay: 0.16 / rate });
    }
    const pulse = Math.exp(-(((phase - 0.08) / 0.06) ** 2)) + 0.6 * Math.exp(-(((phase - 0.3) / 0.06) ** 2));
    heart.style.transform = `scale(${1 + pulse * 0.075})`;
    lungs.style.transform = still ? '' : `scale(${1 + Math.sin(now * (1.1 + rate * 0.5)) * 0.012})`;
  }

  // Aircon: flick the fan and hot air comes out, because this is the outdoor unit.
  const fan = one('#fan');
  let spin = 0;
  let turn = 0;
  let explained = false;
  function gust(): void {
    spin = Math.min(34, spin + 6);
    hiss(0.5, 600, 0.25);
  }
  function fanFrame(dt: number): void {
    spin *= 0.62 ** dt;
    if (spin < 0.6) spin = still ? 0 : 0.6;
    turn += spin * dt;
    // The grille is drawn slightly from the side: squash, turn, unsquash.
    fan.style.transform = `scaleX(.894) rotate(${turn}rad) scaleX(1.1186)`;
    if (spin > 3 && Math.random() < spin / 22) {
      const middle = spot(at.machine, 0.34, 0.49);
      burst(middle.x, middle.y, 2, { angle: 3, spread: 0.7, speed: 260 + spin * 16, width: middle.size * 0.42, radius: middle.size * 0.018, seconds: 1.1, colours: ['coral', 'yellow', 'red'] });
    }
    if (spin > 8 && !explained) {
      explained = true;
      say(at.machine, SAY.fan);
    }
  }

  // Pizza: the headline counts what is left.
  const slices = every('.slice');
  const left = new Set(slices.keys());
  function takeSlice(k: number | undefined): void {
    if (k === undefined || !left.delete(k)) return;
    const a = k === 7 ? -0.4 : ((k + 0.5) * Math.PI) / 4;
    slices[k]!.animate(
      [{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * 55}%, ${Math.sin(a) * 55 - 20}%) rotate(${k % 2 ? 40 : -40}deg) scale(.6)`, opacity: 0 }],
      { duration: still ? 1 : 480, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' },
    );
    const n = left.size;
    tone({ from: 330 * 1.122 ** (8 - n), seconds: 0.22, type: 'triangle', volume: 0.3 });
    if (n) {
      title(at.math, SAY.slicesLeft, { n });
      say(at.math, n === 6 ? SAY.slice6 : n === 4 ? SAY.slice4 : n === 2 ? SAY.slice2 : SAY.sliceMore);
      return;
    }
    title(at.math, SAY.sliceNone);
    say(at.math, SAY.sliceNew);
    setTimeout(() => {
      slices.forEach((slice, i) => {
        left.add(i);
        slice.getAnimations().forEach((animation) => animation.cancel());
        slice.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: still ? 1 : 500, delay: i * 40, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'backwards' });
      });
      title(at.math, WORLDS[at.math]!.title);
      say(at.math, WORLDS[at.math]!.say);
    }, 1500);
  }
  function sliceUnder(event: MouseEvent): number {
    const box = heroes[at.math]!.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    // The eighth slice is drawn lifted out, a little up and to the right.
    if (x > 0.53 && y < 0.495 && (y - 0.496) / (x - 0.52) > -1) return 7;
    const a = (Math.atan2(y - 0.5, x - 0.472) + 2 * Math.PI) % (2 * Math.PI);
    return Math.min(6, Math.floor(a / (Math.PI / 4)));
  }

  // Port: day and night.
  function night(): void {
    const dark = worlds[at.sg]!.classList.toggle('night');
    tone({ from: dark ? 520 : 300, to: dark ? 200 : 700, seconds: 0.5 });
    say(at.sg, dark ? SAY.night : SAY.morning);
    if (!dark) burst(innerWidth * 0.8, innerHeight * 0.18, 24, { speed: 380, seconds: 0.9, colours: ['yellow', 'white'] });
  }

  // Time dial: one stop every four ticks; the headline turns into the date.
  const STOP = 22.5;
  const dial = one('.dial');
  const dialFace = one<SVGGElement>('#dial-face');
  const eraImage = one<HTMLImageElement>('#era');
  const topicName = (slug: string) => one(`.book [data-topic="${slug}"] span`).textContent ?? '';
  function setEra(next: number): void {
    era = (next + ERAS.length) % ERAS.length;
    const { topic, when } = ERAS[era]!;
    eraImage.src = art(`hero-${topic}`);
    title(at.time, when);
    one('.say', worlds[at.time]!).textContent = topicName(topic);
    tone({ from: 240 + era * 45, seconds: 0.12, type: 'triangle' });
    if (!still) eraImage.animate([{ transform: 'scale(.75) rotate(-8deg)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,1.6,.4,1)' });
  }
  let dialTurn = 0;
  let dialX: number | null = null;
  const turnDial = (degrees: number) => {
    dialTurn = degrees;
    dialFace.setAttribute('transform', `rotate(${dialTurn})`);
  };
  dial.addEventListener('pointerdown', (event) => {
    touched(at.time);
    dialX = event.clientX;
    dial.setPointerCapture(event.pointerId);
  });
  dial.addEventListener('pointermove', (event) => {
    if (dialX === null) return;
    turnDial(dialTurn + (event.clientX - dialX) * 0.14);
    dialX = event.clientX;
    const next = (((FIRST_ERA - Math.round(dialTurn / STOP)) % ERAS.length) + ERAS.length) % ERAS.length;
    if (next !== era) setEra(next);
  });
  const dropDial = () => {
    dialX = null;
  };
  dial.addEventListener('pointerup', dropDial);
  dial.addEventListener('pointercancel', dropDial);
  function nextEra(): void {
    setEra(era + 1);
    turnDial(dialTurn - STOP);
  }

  /** One press of each object, for a tap, a key or VoiceOver. */
  const press: Record<WorldId, () => void> = {
    space: () => {
      if (flight) return;
      ignition = 1;
      launch();
    },
    earth: poke,
    wild: hop,
    body: beat,
    machine: gust,
    math: () => takeSlice([...left][0]),
    sg: night,
    time: nextEra,
  };

  heroes.forEach((hero, i) => {
    const { id } = WORLDS[i]!;
    let last: { x: number; y: number } | null = null;
    hero.addEventListener('pointerdown', (event) => {
      touched(i);
      last = { x: event.clientX, y: event.clientY };
      if (id === 'space' && !flight) {
        ignition = 0.001;
        say(i, SAY.igniting);
        hero.setPointerCapture(event.pointerId);
      } else if (id === 'earth' || id === 'wild' || id === 'body' || id === 'machine') press[id]();
    });
    hero.addEventListener('pointermove', (event) => {
      if (id !== 'machine' || !last) return;
      spin = Math.min(34, spin + Math.hypot(event.clientX - last.x, event.clientY - last.y) * 0.06);
      last = { x: event.clientX, y: event.clientY };
    });
    const release = () => {
      last = null;
      if (id === 'space') launch();
    };
    hero.addEventListener('pointerup', release);
    hero.addEventListener('pointercancel', release);
    hero.addEventListener('click', (event) => {
      // `detail` is 0 when VoiceOver or a switch presses the button: no pointer events came first.
      if (event.detail === 0) {
        touched(i);
        press[id]();
      } else if (id === 'math') takeSlice(sliceUnder(event));
      else if (id === 'sg' || id === 'time') press[id]();
    });
    hero.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      touched(i);
      press[id]();
    });
  });

  /* ---------------------------------------------------------------- */
  /* Moving between worlds                                             */
  /* ---------------------------------------------------------------- */

  const book = one('.book');
  const dive = one('.dive');
  const isOpen = (panel: HTMLElement) => panel.classList.contains('open');

  /** The native shell colours the status bar after `data-theme`: light text over white-ink worlds. */
  const markStatusBar = () => {
    const light = !isOpen(book) && WORLDS[current]!.ink === '--play-white';
    document.documentElement.dataset.theme = light ? 'cinema' : 'paper';
  };
  function arrive(i: number): void {
    current = i;
    particles.clear();
    dock.forEach((button, k) => button.setAttribute('aria-current', String(k === i)));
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
  dock.forEach((button, i) =>
    button.addEventListener('click', () => {
      tone({ from: 420 + i * 50, seconds: 0.1, type: 'triangle', volume: 0.2 });
      goTo(i);
    }),
  );
  addEventListener('resize', () => {
    const keep = current;
    particles.fit();
    goTo(keep, true);
  });

  /* ---------------------------------------------------------------- */
  /* Sticker book                                                      */
  /* ---------------------------------------------------------------- */

  const stickers = every<HTMLButtonElement>('[data-topic]');
  const total = new Set(stickers.map((b) => b.dataset.topic)).size;
  const bookButton = one<HTMLButtonElement>('.book-button');
  function paint(except?: string): void {
    const known = new Set(stickers.map((b) => b.dataset.topic!).filter((slug) => opened.has(slug) && slug !== except));
    for (const button of stickers) {
      const slug = button.dataset.topic!;
      if (!known.has(slug) || button.classList.contains('on')) continue;
      button.classList.add('on');
      one<HTMLImageElement>('img', button).src = art(`c-${slug}`);
    }
    const n = known.size;
    bookButton.textContent = L(SAY.book, { n, all: total });
    one('.book h2').textContent = L(n === 0 ? SAY.bookTitleNone : n === total ? SAY.bookTitleAll : SAY.bookTitle, { n });
    one('.book-left').textContent = n === total ? '' : L(SAY.bookLeft, { n: total - n });
  }
  const showBook = (open: boolean) => {
    book.classList.toggle('open', open);
    book.setAttribute('aria-hidden', String(!open));
    track.inert = open;
    markStatusBar();
    (open ? one('.book-close') : bookButton).focus({ preventScroll: true });
  };
  bookButton.addEventListener('click', () => {
    tone({ from: 300, to: 600, seconds: 0.18, type: 'triangle', volume: 0.2 });
    showBook(true);
  });
  one('.book-close').addEventListener('click', () => showBook(false));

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
  every('.go').forEach((button, i) => button.addEventListener('click', () => goInside(i === at.time ? ERAS[era]!.topic : leadTopic(WORLDS[i]!), button)));
  addEventListener('pageshow', (event) => {
    if (event.persisted) location.reload(); // back from a topic with this page still in memory
  });

  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen(book)) showBook(false);
    if (isOpen(book) || isOpen(dive) || event.target instanceof HTMLElement && event.target.closest('.shelf')) return;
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

  const frames: Partial<Record<WorldId, (dt: number, now: number) => void>> = { space: rocketFrame, earth: skullFrame, wild: hopperFrame, body: heartFrame, machine: fanFrame };
  const ship = one('#port');
  if (!still) frames.sg = (_, now) => {
    ship.style.transform = `translateY(${Math.sin(now * 1.2) * 1.1}%) rotate(${Math.sin(now * 0.9) * 0.8}deg)`;
  };
  let last = performance.now();
  const frame = (time: number) => {
    const dt = Math.min(0.04, (time - last) / 1000);
    last = time;
    if (!isOpen(book) && !isOpen(dive)) frames[WORLDS[current]!.id]?.(dt, time / 1000);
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
    const sticker = worlds[current]!.querySelector<HTMLElement>(`[data-topic="${slug}"]`);
    const shelf = sticker?.parentElement;
    if (sticker && shelf) shelf.scrollLeft = sticker.offsetLeft - (shelf.clientWidth - sticker.clientWidth) / 2;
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
  root.dataset.ready = '';
}
