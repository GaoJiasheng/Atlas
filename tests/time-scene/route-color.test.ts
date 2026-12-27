/** Routes stay readable on their paper casing whatever the holder's colour (lib/route-color.ts), in both themes. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ROUTE_CONTRAST, routeColor } from '../../src/engines/time-scene/lib/route-color';

const css = readFileSync(new URL('../../src/theme/tokens.css', import.meta.url), 'utf8');
/** The paper values come first in tokens.css, the dark plate's second. */
const token = (name: string, theme: 0 | 1) => [...css.matchAll(new RegExp(`--${name}: (#[0-9a-f]{6});`, 'g'))][theme]![1]!;
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);

describe('route colour', () => {
  it.each([['paper', 0], ['cinema', 1]] as const)('%s: every holder and side reads at 3:1 on the paper', (_name, theme) => {
    const [paper, ink] = [token('paper', theme), token('ink', theme)];
    for (const name of [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `holder-${n}`).concat('hot', 'cold', 'neutral')) {
      const color = token(name, theme);
      const drawn = routeColor(color, paper, ink);
      expect(contrast(drawn, paper), name).toBeGreaterThanOrEqual(ROUTE_CONTRAST);
      if (contrast(color, paper) >= ROUTE_CONTRAST) expect(drawn, name).toBe(color);
    }
  });
  it('leaves what it cannot read alone, and ends at the ink when nothing else reads', () => {
    expect(routeColor('var(--hot)', '#ffffff', '#000000')).toBe('var(--hot)');
    expect(routeColor('#fff', '#ffffff', '#eeeeee')).toBe('#eeeeee');
  });
});
