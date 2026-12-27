/** Route colours (pure): a movement keeps its holder's hue and stays readable on the paper casing under it, over land of the same colour. */

/** Least contrast of a route against its casing (WCAG 1.4.11, graphical objects). */
export const ROUTE_CONTRAST = 3;
const STEP = 0.05;

type Rgb = [number, number, number];

function parseHex(color: string): Rgb | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return null;
  const hex = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join('') : m[1]!;
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
}

const toHex = (c: Rgb) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

function luminance(c: Rgb): number {
  const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** `color` pulled towards the ink just until it reads at 3:1 on the paper; a colour that already does, or is not a hex value, is returned unchanged. */
export function routeColor(color: string, paper: string, ink: string): string {
  const [c, p, k] = [parseHex(color), parseHex(paper), parseHex(ink)];
  if (!c || !p || !k || contrast(c, p) >= ROUTE_CONTRAST) return color;
  for (let share = STEP; share < 1; share += STEP) {
    const mixed = c.map((v, i) => v + (k[i]! - v) * share) as Rgb;
    if (contrast(mixed, p) >= ROUTE_CONTRAST) return toHex(mixed);
  }
  return ink;
}
