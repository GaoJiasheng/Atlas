/**
 * The object to play with in each world (docs/94). A toy knows only its own stage; swiping, the sticker tray and
 * the way into a topic are play.ts's business. A new world adds one function here and its name to `TOYS`.
 */
import type { Particles } from './particles';
import { hiss, tone } from './sound';
import { ERAS, FIRST_ERA, SAY, type WorldId, type Words } from './worlds';

/** What a toy may use of the page. */
export interface Stage {
  world: HTMLElement;
  hero: HTMLElement;
  one<T extends Element = HTMLElement>(selector: string): T;
  every<T extends Element = HTMLElement>(selector: string): T[];
  /** The headline (without words: back to the world's own) and the line under it. */
  title(words?: Words, vars?: Record<string, string | number>): void;
  say(words?: Words | string, vars?: Record<string, string | number>): void;
  burst: Particles['burst'];
  /** A point of the big object (0–1 in its box) on screen, and the box's width. */
  spot(x: number, y: number): { x: number; y: number; size: number };
  /** The child has found the toy: the "touch here" ring goes. */
  touched(): void;
  topicName(slug: string): string;
  art(name: string): string;
  /** The reader asked for less motion. */
  still: boolean;
}

export interface Toy {
  /** One press, for a key, a switch or VoiceOver. */
  press(): void;
  /** Finger on the object, moving on it, and gone. */
  down?(event: PointerEvent): void;
  move?(event: PointerEvent): void;
  up?(): void;
  tap?(event: MouseEvent): void;
  frame?(dt: number, now: number): void;
  /** The topic "Go inside" opens, where it is not the world's first. */
  topic?(): string;
}

const wobble = () => Math.random() - 0.5;

/** Rocket: hold to ignite, let go to launch. */
function rocketToy({ hero, one, say, burst, spot, still }: Stage): Toy {
  const rocket = one('#rocket');
  let ignition = 0;
  let flight = 0;
  const launch = () => {
    if (!ignition) return;
    if (ignition < 0.45) say(SAY.longer);
    else {
      flight = 0.001;
      hiss(2.4, 420, 0.7);
      say(SAY.liftOff);
    }
    ignition = 0;
  };
  return {
    press: () => {
      if (flight) return;
      ignition = 1;
      launch();
    },
    down: (event) => {
      if (flight) return;
      ignition = 0.001;
      say(SAY.igniting);
      hero.setPointerCapture(event.pointerId);
    },
    up: launch,
    frame: (dt, now) => {
      const nozzle = spot(0.51, 0.875);
      if (ignition) {
        const before = ignition;
        ignition = Math.min(1, ignition + dt * 1.1);
        burst(nozzle.x, nozzle.y, 1 + Math.floor(ignition * 5), { angle: Math.PI / 2, spread: 0.5, speed: 300 + ignition * 600, width: nozzle.size * 0.09, radius: nozzle.size * 0.03, seconds: 0.4, colours: ['red', 'yellow', 'white'] });
        if (Math.random() < 0.2) hiss(0.12, 300, 0.25 * ignition);
        if (before < 0.45 && ignition >= 0.45) say(SAY.letGo);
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
        say(SAY.relaunch);
      }
    },
  };
}

/** Skull: poke it and it bites. */
function skullToy({ one, say, burst, spot, still }: Stage): Toy {
  const skull = one('#skull');
  const jaw = one('#jaw');
  let bite = 0;
  let bites = 0;
  const poke = () => {
    bite = 1;
    hiss(0.08, 2500, 0.5);
    tone({ from: 180, to: 60, seconds: 0.12, type: 'square', volume: 0.2 });
    const teeth = spot(0.25, 0.6);
    burst(teeth.x, teeth.y, 14, { speed: 320, gravity: 900, radius: 6, seconds: 0.6, colours: ['white', 'yellow'] });
    say([SAY.bite1, SAY.bite2, SAY.bite3][bites++ % 3]!);
  };
  return {
    press: poke,
    down: poke,
    frame: (dt, now) => {
      bite = Math.max(0, bite - dt * 1.6);
      // 9° is the mouth as drawn; idle, it breathes a little narrower than that.
      const open = bite ? 9 * Math.abs(Math.cos(bite * 3 * Math.PI)) : 6.5 + Math.sin(now * 1.5) * 2.5;
      jaw.style.transform = `rotate(${still && !bite ? 0 : 9 - open}deg)`;
      skull.style.transform = bite ? `translateX(${wobble() * bite * 2}%) rotate(${-bite * 4}deg)` : '';
    },
  };
}

/** Grasshopper: touch it and it jumps. */
function hopperToy({ one, say, burst, spot, still }: Stage): Toy {
  const hopper = one('#hopper');
  let jump = 0;
  const hop = () => {
    if (jump) return;
    jump = 0.001;
    tone({ from: 300, to: 950, seconds: 0.28, type: 'triangle', volume: 0.3 });
    const feet = spot(0.6, 0.8);
    burst(feet.x, feet.y, 16, { angle: -Math.PI / 2, spread: 2.4, speed: 260, gravity: 900, seconds: 0.7, colours: ['lime', 'sun'] });
    say(SAY.hop);
  };
  return {
    press: hop,
    down: hop,
    frame: (dt, now) => {
      if (jump) jump += dt * 1.15;
      if (jump >= 1) jump = 0;
      hopper.style.transform = jump
        ? `translate(${-Math.sin(jump * Math.PI) * 26}%, ${-4 * jump * (1 - jump) * 52}%) rotate(${(jump - 0.5) * 36}deg)`
        : still ? '' : `scaleY(${1 + Math.sin(now * 2.4) * 0.012})`;
    },
  };
}

/** Heart: every poke speeds it up; left alone it slows down. */
function heartToy({ one, say, burst, spot, still }: Stage): Toy {
  const heart = one('#heart');
  const lungs = one('#lungs');
  let rate = 1;
  let phase = 0;
  const beat = () => {
    rate = Math.min(3.6, rate + 0.42);
    const middle = spot(0.6, 0.56);
    burst(middle.x, middle.y, 10, { speed: 300, radius: 9, seconds: 0.7, colours: ['white', 'blush'] });
    say(rate > 3 ? SAY.beatFast : SAY.beat);
  };
  return {
    press: beat,
    down: beat,
    frame: (dt, now) => {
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
    },
  };
}

/** Aircon: flick the fan and hot air comes out, because this is the outdoor unit. */
function fanToy({ one, say, burst, spot, still }: Stage): Toy {
  const fan = one('#fan');
  let spin = 0;
  let turn = 0;
  let explained = false;
  let last = { x: 0, y: 0 };
  const gust = () => {
    spin = Math.min(34, spin + 6);
    hiss(0.5, 600, 0.25);
  };
  return {
    press: gust,
    down: (event) => {
      last = { x: event.clientX, y: event.clientY };
      gust();
    },
    move: (event) => {
      spin = Math.min(34, spin + Math.hypot(event.clientX - last.x, event.clientY - last.y) * 0.06);
      last = { x: event.clientX, y: event.clientY };
    },
    frame: (dt) => {
      spin *= 0.62 ** dt;
      if (spin < 0.6) spin = still ? 0 : 0.6;
      turn += spin * dt;
      // The grille is drawn slightly from the side: squash, turn, unsquash.
      fan.style.transform = `scaleX(.894) rotate(${turn}rad) scaleX(1.1186)`;
      if (spin > 3 && Math.random() < spin / 22) {
        const middle = spot(0.34, 0.49);
        burst(middle.x, middle.y, 2, { angle: 3, spread: 0.7, speed: 260 + spin * 16, width: middle.size * 0.42, radius: middle.size * 0.018, seconds: 1.1, colours: ['coral', 'yellow', 'red'] });
      }
      if (spin > 8 && !explained) {
        explained = true;
        say(SAY.fan);
      }
    },
  };
}

/** Pizza: the headline counts what is left. */
function pizzaToy({ hero, every, title, say, still }: Stage): Toy {
  const slices = every('.slice');
  const left = new Set(slices.keys());
  const take = (k: number | undefined) => {
    if (k === undefined || !left.delete(k)) return;
    const a = k === 7 ? -0.4 : ((k + 0.5) * Math.PI) / 4;
    slices[k]!.animate(
      [{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * 55}%, ${Math.sin(a) * 55 - 20}%) rotate(${k % 2 ? 40 : -40}deg) scale(.6)`, opacity: 0 }],
      { duration: still ? 1 : 480, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' },
    );
    const n = left.size;
    tone({ from: 330 * 1.122 ** (8 - n), seconds: 0.22, type: 'triangle', volume: 0.3 });
    if (n) {
      title(SAY.slicesLeft, { n });
      say(n === 6 ? SAY.slice6 : n === 4 ? SAY.slice4 : n === 2 ? SAY.slice2 : SAY.sliceMore);
      return;
    }
    title(SAY.sliceNone);
    say(SAY.sliceNew);
    setTimeout(() => {
      slices.forEach((slice, i) => {
        left.add(i);
        slice.getAnimations().forEach((animation) => animation.cancel());
        slice.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: still ? 1 : 500, delay: i * 40, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'backwards' });
      });
      title();
      say();
    }, 1500);
  };
  const under = (event: MouseEvent): number => {
    const box = hero.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    // The eighth slice is drawn lifted out, a little up and to the right.
    if (x > 0.53 && y < 0.495 && (y - 0.496) / (x - 0.52) > -1) return 7;
    const a = (Math.atan2(y - 0.5, x - 0.472) + 2 * Math.PI) % (2 * Math.PI);
    return Math.min(6, Math.floor(a / (Math.PI / 4)));
  };
  return { press: () => take([...left][0]), tap: (event) => take(under(event)) };
}

/** Port: day and night. */
function portToy({ world, one, say, burst, spot, still }: Stage): Toy {
  const ship = one('#port');
  const flip = () => {
    const dark = world.classList.toggle('night');
    tone({ from: dark ? 520 : 300, to: dark ? 200 : 700, seconds: 0.5 });
    say(dark ? SAY.night : SAY.morning);
    if (dark) return;
    const sky = spot(0.7, 0.1);
    burst(sky.x, sky.y, 24, { speed: 380, seconds: 0.9, colours: ['yellow', 'white'] });
  };
  return {
    press: flip,
    tap: flip,
    ...(!still && {
      frame: (_: number, now: number) => {
        ship.style.transform = `translateY(${Math.sin(now * 1.2) * 1.1}%) rotate(${Math.sin(now * 0.9) * 0.8}deg)`;
      },
    }),
  };
}

/** Time dial: one stop every four ticks; the headline turns into the date. */
function dialToy({ one, title, say, touched, topicName, art, still }: Stage): Toy {
  const STOP = 22.5;
  const dial = one('.dial');
  const face = one<SVGGElement>('#dial-face');
  const image = one<HTMLImageElement>('#era');
  let era = FIRST_ERA;
  let turned = 0;
  let from: number | null = null;
  const setEra = (next: number) => {
    era = (next + ERAS.length) % ERAS.length;
    const { topic, when } = ERAS[era]!;
    image.src = art(`hero-${topic}`);
    title(when);
    say(topicName(topic));
    tone({ from: 240 + era * 45, seconds: 0.12, type: 'triangle' });
    if (!still) image.animate([{ transform: 'scale(.75) rotate(-8deg)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,1.6,.4,1)' });
  };
  const turn = (degrees: number) => {
    turned = degrees;
    face.setAttribute('transform', `rotate(${turned})`);
  };
  dial.addEventListener('pointerdown', (event) => {
    touched();
    from = event.clientX;
    dial.setPointerCapture(event.pointerId);
  });
  dial.addEventListener('pointermove', (event) => {
    if (from === null) return;
    turn(turned + (event.clientX - from) * 0.14);
    from = event.clientX;
    const next = (((FIRST_ERA - Math.round(turned / STOP)) % ERAS.length) + ERAS.length) % ERAS.length;
    if (next !== era) setEra(next);
  });
  const drop = () => {
    from = null;
  };
  dial.addEventListener('pointerup', drop);
  dial.addEventListener('pointercancel', drop);
  const next = () => {
    setEra(era + 1);
    turn(turned - STOP);
  };
  return { press: next, tap: next, topic: () => ERAS[era]!.topic };
}

export const TOYS: Record<WorldId, (stage: Stage) => Toy> = {
  space: rocketToy,
  earth: skullToy,
  wild: hopperToy,
  body: heartToy,
  machine: fanToy,
  math: pizzaToy,
  sg: portToy,
  time: dialToy,
};
