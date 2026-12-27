/**
 * Scenery behind the big objects: flat shapes drawn as SVG at build time (nothing here reaches the browser as
 * script). `.far` moves slower than the world when it is swiped; `.dark` shows only at night (Singapore).
 */
import type { WorldId } from './worlds';

/** Seeded, so every build draws the same stars. */
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const repeat = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('');
/** Where the words stand (beside the object, or above it on an upright iPad): busy scenery stays out of it. */
const underWords = (x: number, y: number) => (x < 620 && y > 230 && y < 800) || (x > 430 && x < 940 && y < 340);
const v = (name: string) => `var(--play-${name})`;

function wave(y: number, height: number, count: number, colour: string, phase = 0): string {
  let d = `M-200 ${y}`;
  for (let x = -200; x <= 1600; x += 20) d += `L${x} ${(y + Math.sin((x / 1800) * count * 2 * Math.PI + phase) * height).toFixed(1)}`;
  return `<path fill="${v(colour)}" d="${d}V1100H-200Z"/>`;
}

const blade = (x: number, h: number, lean: number, colour: string) =>
  `<path fill="${v(colour)}" d="M${x - 16} 1040Q${x + lean * 0.2} ${1040 - h * 0.6} ${x + lean} ${1040 - h}Q${x + lean * 0.4 + 22} ${1040 - h * 0.5} ${x + 20} 1040Z"/>`;

const gear = (x: number, y: number, r: number) =>
  `<g transform="translate(${x} ${y})" fill="${v('gear')}"><circle r="${r}"/>${repeat(12, (i) => `<rect x="${-r * 0.13}" y="${-r * 1.2}" width="${r * 0.26}" height="${r * 0.4}" rx="6" transform="rotate(${i * 30})"/>`)}</g>`;

function block(x: number, w: number, h: number, colour: string): string {
  const windows = repeat(Math.floor(h / 34) - 1, (row) =>
    repeat(Math.floor(w / 28) - 1, (col) => {
      const at = `x="${x + 20 + col * 28}" y="${796 - h + row * 34}" width="14" height="18" rx="2"`;
      const lit = random() > 0.35 ? `<rect class="dark" ${at} fill="${v('yellow')}"/>` : '';
      return `<rect ${at} fill="${v('white')}" opacity=".45"/>${lit}`;
    }),
  );
  return `<rect x="${x}" y="${780 - h}" width="${w}" height="${h + 40}" fill="${v(colour)}"/>${windows}`;
}

const SCENES: Record<WorldId, () => string> = {
  space: () =>
    `<g class="far">${repeat(90, () => `<circle cx="${random() * 1700 - 150}" cy="${random() * 760}" r="${1 + random() * 3.4}" fill="${v('white')}" opacity="${0.35 + random() * 0.6}"/>`)}
    <circle cx="190" cy="985" r="190" fill="${v('planet')}"/><path d="M18 910Q190 962 366 930M0 1000Q190 1050 380 1004" stroke="${v('planet-band')}" stroke-width="20" fill="none"/></g>
    <circle cx="960" cy="1560" r="830" fill="${v('ground')}"/>
    <g fill="${v('crater')}"><ellipse cx="720" cy="830" rx="70" ry="20"/><ellipse cx="1200" cy="850" rx="96" ry="26"/><ellipse cx="960" cy="900" rx="54" ry="15"/></g>`,
  earth: () =>
    `<g class="far"><circle cx="960" cy="420" r="350" fill="${v('gold')}"/><circle cx="960" cy="420" r="262" fill="${v('yellow')}"/></g>
    ${wave(690, 26, 3, 'strata-1')}${wave(775, 20, 4, 'strata-2', 2)}${wave(860, 24, 3, 'strata-3', 4)}${wave(950, 18, 5, 'strata-4', 1)}
    <g fill="none" stroke="${v('fossil')}" stroke-width="7" stroke-linecap="round" opacity=".75">${[[1210, 725], [1290, 925], [1010, 945]]
      .map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 0c6-8 18-2 16 9-3 16-26 16-34 2-10-20 6-42 28-40 30 3 44 36 30 60"/>`)
      .join('')}</g>`,
  wild: () =>
    `<g class="far"><circle cx="1130" cy="170" r="110" fill="${v('sun')}"/>${repeat(16, (i) => blade(-100 + i * 105, 340 + random() * 300, random() * 180 - 90, 'grass-far'))}</g>
    ${repeat(16, (i) => blade(-60 + i * 98, 190 + random() * 230, random() * 150 - 75, 'grass-near'))}${wave(850, 16, 3, 'soil')}`,
  body: () =>
    `<g class="far">${repeat(17, () => {
      const [x, y, r, turn] = [random() * 1600 - 120, random() * 980, 26 + random() * 46, random() * 70 - 35];
      return underWords(x, y) ? '' : `<g transform="translate(${x} ${y}) rotate(${turn})"><ellipse rx="${r}" ry="${r * 0.72}" fill="${v('cell')}"/><ellipse rx="${r * 0.5}" ry="${r * 0.32}" fill="${v('cell-dip')}"/></g>`;
    })}</g>${wave(840, 36, 2, 'tissue-1')}${wave(925, 28, 3, 'tissue-2', 2)}`,
  machine: () =>
    `<g class="far">${gear(1190, 230, 150)}${gear(520, 150, 80)}${gear(420, 700, 100)}</g>
    <path d="M1420 560H1240V900" fill="none" stroke="${v('yellow')}" stroke-width="42" stroke-linejoin="round"/>
    <path fill="${v('floor')}" d="M-40 780H1420V1100H-40Z"/>${repeat(12, (i) => `<path fill="${v('yellow')}" d="M${i * 130 - 60} 780h60l-22 22h-60z"/>`)}`,
  math: () =>
    `<g class="far"><circle cx="1220" cy="190" r="190" fill="${v('coral')}"/><path fill="${v('teal')}" d="M510 742 610 580 710 742Z"/><rect x="560" y="-50" width="190" height="190" fill="${v('straw')}" transform="rotate(18 650 40)"/></g>
    <path fill="${v('cloth')}" d="M-40 740H1420V1100H-40Z"/>${repeat(8, (i) => `<rect x="${i * 176 + 48}" y="740" width="88" height="36" fill="${v('white')}"/>`)}`,
  sg: () =>
    `<rect class="dark" width="1700" height="1100" x="-160" fill="${v('night')}"/>
    <g class="far"><circle class="day" cx="1190" cy="230" r="86" fill="${v('yellow')}"/>
    <g class="dark"><circle cx="1190" cy="230" r="80" fill="${v('moon')}"/>${repeat(46, () => `<circle cx="${random() * 1500 - 60}" cy="${random() * 440}" r="${1.5 + random() * 2.4}" fill="${v('white')}"/>`)}</g>
    <g class="day" fill="${v('white')}"><path transform="translate(-40 210)" d="M560 200a40 40 0 0 1 76-18 52 52 0 0 1 96 18 34 34 0 0 1 0 68H574a34 34 0 0 1-14-68z"/><path transform="translate(905 -160)" d="M80 330a30 30 0 0 1 58-14 40 40 0 0 1 72 14 26 26 0 0 1 0 52H92a26 26 0 0 1-12-52z"/></g></g>
    ${block(-30, 170, 50, 'house-1')}${block(130, 120, 70, 'house-2')}${block(240, 200, 70, 'house-3')}${block(440, 140, 200, 'house-1')}${block(590, 170, 230, 'house-2')}${block(1120, 130, 330, 'house-3')}${block(1250, 170, 240, 'house-1')}
    <rect class="dark" x="-160" y="430" width="1700" height="360" fill="${v('night')}" opacity=".34" style="--dark:.34"/>
    ${wave(775, 12, 6, 'sea-1')}${wave(840, 14, 5, 'sea-2', 2)}${wave(920, 14, 6, 'sea-3', 4)}`,
  time: () =>
    `<g class="far">${repeat(7, (i) => `<circle cx="980" cy="430" r="${620 - i * 86}" fill="${v(i % 2 ? 'ring-2' : 'ring-1')}"/>`)}
    <g fill="${v('yellow')}">${repeat(30, () => {
      const [x, y, size] = [random() * 1366, 90 + random() * 640, 0.5 + random() * 0.8];
      return underWords(x, y) ? '' : `<path transform="translate(${x} ${y}) scale(${size})" d="M0-14 4-4 14 0 4 4 0 14-4 4-14 0-4-4Z"/>`;
    })}</g></g>`,
};

export function sceneSvg(id: WorldId): string {
  seed = 7 + id.length * 31;
  return `<svg class="scene" viewBox="0 0 1366 1024" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENES[id]()}</svg>`;
}

/** The time dial: 64 ticks, a long one every eighth. */
export const dialSvg = (): string =>
  `<svg viewBox="-500 -500 1000 1000" aria-hidden="true"><g id="dial-face"><circle r="492" fill="${v('yellow')}"/><circle r="452" fill="${v('amber')}"/>${repeat(64, (i) => `<path d="M0-488V${i % 8 ? -470 : -440}" stroke="${v('tick')}" stroke-width="${i % 8 ? 5 : 12}" transform="rotate(${i * 5.625})"/>`)}<circle r="300" fill="${v('yellow')}"/></g><path d="M0-470 26-520H-26Z" fill="${v('white')}"/></svg>`;

/** Eight pizza slices as clip paths, clockwise from three o'clock; the eighth is the one the drawing already lifts out. */
export const SLICES: readonly string[] = [
  ...Array.from({ length: 6 }, (_, i) => {
    const point = (k: number) => `${(47.2 + Math.cos((k * Math.PI) / 4) * 75).toFixed(1)}% ${(50 + Math.sin((k * Math.PI) / 4) * 75).toFixed(1)}%`;
    return `polygon(47.2% 50%,${point(i)},${point(i + 0.5)},${point(i + 1)})`;
  }),
  'polygon(47.2% 50%,47.2% 0%,62% 0%,77.5% 24.6%)',
  'polygon(52% 49.6%,76% 25.8%,82% 20%,100% 20%,100% 49.6%)',
];
