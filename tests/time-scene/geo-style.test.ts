/**
 * The GeoStage style (stages/geo/style.ts): the world map is unchanged by the
 * regional plate; a plate draws no world land, no 1:10m overlay, its own land
 * (coast stroked, cut edges not), rivers above the land and the paper sheet over
 * everything outside the plate.
 */
import { describe, expect, it } from 'vitest';
import type { FeatureCollection } from 'geojson';
import { createExpression, validateStyleMin } from '@maplibre/maplibre-gl-style-spec';
import { BASE_LAYER_IDS } from '../../src/theme/map-style';
import { buildGeoStyle, DASH_SEQUENCE, graticule, GROUPS, HI, LAYER, LOCAL, REGION, riverFilter, SRC } from '../../src/engines/time-scene/stages/geo/style';
import type { ThemeTokens } from '../../src/theme/theme';

const tokens = { land: '#e1dbcc', water: '#dde2df', paper: '#e9e4d8', ink: '#2a2824', line: 'rgba(0,0,0,.6)', rivers: '#86a3a8' } as ThemeTokens;
const base = { tokens, landUrl: '/geo/land-50m.json', graticule: graticule() };

describe('GeoStage style', () => {
  it.each([
    ['paper', tokens],
    ['cinema', { ...tokens, paper: '#1f2124', ink: '#e7e5df' }],
  ])('%s: cases movements below both coloured layers with the same opacity and width + 2 px', (_theme, themeTokens) => {
    const style = buildGeoStyle({ ...base, tokens: themeTokens });
    expect(validateStyleMin({ version: 8, sources: style.sources, layers: style.layers }).map((issue) => issue.message)).toEqual([]);
    const movements = style.layers.filter((l) => 'source' in l && l.source === SRC.movements);
    expect(movements.map((l) => l.id)).toEqual([LAYER.moveCasing, LAYER.moveTrail, LAYER.moveLine]);
    expect(GROUPS.movements).toEqual(movements.map((l) => l.id));
    const [casing, trail, line] = movements;
    if (casing?.type !== 'line' || trail?.type !== 'line' || line?.type !== 'line') throw new Error('Movement layers must be lines');
    expect(casing.paint!['line-color']).toBe(themeTokens.paper);
    expect(casing.paint!['line-opacity']).toEqual(line.paint!['line-opacity']);
    expect(casing.layout).toEqual({ 'line-cap': 'round', 'line-join': 'round' });
    expect(line.paint!['line-color']).toEqual(['get', 'color']);
    expect(trail.paint!['line-color']).toEqual(['get', 'color']);
    expect(line.paint!['line-dasharray']).toEqual(DASH_SEQUENCE[0]);
    const casingWidth = createExpression(casing.paint!['line-width'], 'line-width');
    const lineWidth = createExpression(line.paint!['line-width'], 'line-width');
    const opacity = createExpression(casing.paint!['line-opacity'], 'line-opacity');
    if (casingWidth.result !== 'success' || lineWidth.result !== 'success' || opacity.result !== 'success') throw new Error('Invalid casing expressions');
    for (const zoom of [1, 10, 11.5, 13, 15]) {
      for (const width of [1, 1.8, 3]) for (const persist of [false, true]) for (const approx of [false, true]) {
        // Active, completed, lingering, fading and fully transparent routes share `op`.
        for (const op of [1, 0.9, 0.4, 0.1, 0]) {
          const feature = { type: 2 as const, properties: { width, persist, approx, op } };
          expect(casingWidth.value.evaluate({ zoom }, feature)).toBeCloseTo(lineWidth.value.evaluate({ zoom }, feature) + 2);
          expect(opacity.value.evaluate({ zoom }, feature)).toBe(op);
        }
      }
    }
  });

  it('scales only completed persist routes and keeps their solid trail at 90% opacity', () => {
    const style = buildGeoStyle(base);
    expect(validateStyleMin({ version: 8, sources: style.sources, layers: style.layers }).map((issue) => issue.message)).toEqual([]);
    const line = style.layers.find((l) => l.id === LAYER.moveLine)!;
    const trail = style.layers.find((l) => l.id === LAYER.moveTrail)!;
    if (line.type !== 'line' || trail.type !== 'line') throw new Error('Movement layers must be lines');
    const width = createExpression(line.paint!['line-width'], 'line-width');
    const opacity = createExpression(trail.paint!['line-opacity'], 'line-opacity');
    if (width.result !== 'success' || opacity.result !== 'success') throw new Error('Invalid movement expressions');
    for (const zoom of [1, 10, 11.5, 13, 15]) {
      // Historical marches, shipping routes and lingering movements keep their strength-based width.
      for (const original of [1, 1.8, 3]) {
        const feature = { type: 2 as const, properties: { width: original, persist: false, op: 0.4 } };
        expect(width.value.evaluate({ zoom }, feature)).toBe(original);
        expect(opacity.value.evaluate({ zoom }, feature)).toBeCloseTo(0.12);
      }
      const feature = { type: 2 as const, properties: { width: 1, persist: true, op: 0.9 } };
      expect(width.value.evaluate({ zoom }, feature)).toBe(zoom <= 10 ? 1 : zoom >= 13 ? 2.5 : 1.75);
      expect(opacity.value.evaluate({ zoom }, feature)).toBe(0.9);
    }
    // A schematic route (movement `certainty: approximate`, docs/73 E-SR2) keeps only the stepped dash: no solid trail.
    for (const op of [1, 0.4]) expect(opacity.value.evaluate({ zoom: 4 }, { type: 2 as const, properties: { width: 1, persist: false, approx: true, op } })).toBe(0);
  });

  it('world map: land-50m, the Southeast Asia overlay, data layers; no plate sources', () => {
    const style = buildGeoStyle(base);
    expect((style.sources.land as { data: unknown }).data).toBe('/geo/land-50m.json');
    expect(style.sources[HI.src]).toBeDefined();
    expect(style.sources[REGION.rivers]).toBeUndefined();
    expect(style.sources[REGION.frame]).toBeUndefined();
    const ids = style.layers.map((l) => l.id);
    expect(ids.slice(0, 3)).toEqual([BASE_LAYER_IDS.background, BASE_LAYER_IDS.land, BASE_LAYER_IDS.landEdge]);
    expect(ids.slice(3, 6)).toEqual([HI.mask, HI.fill, HI.edge]);
    expect(ids).not.toContain(REGION.frameFill);
    expect(ids).not.toContain(LOCAL.fill);
    expect(style.layers.find((l) => l.id === BASE_LAYER_IDS.land)).not.toHaveProperty('filter');
    expect(ids.at(-1)).toBe(LAYER.siteHit);
  });

  it('control frontiers: solid and dashed (approximate) layers, both in the control group', () => {
    const style = buildGeoStyle(base);
    const line = style.layers.find((l) => l.id === LAYER.prevLine)!;
    const dash = style.layers.find((l) => l.id === LAYER.prevDash)!;
    expect(line).toMatchObject({ filter: ['!=', ['get', 'dash'], true] });
    expect(dash).toMatchObject({ filter: ['==', ['get', 'dash'], true], paint: { 'line-dasharray': [3, 2] } });
    expect(GROUPS.control).toEqual(expect.arrayContaining([LAYER.prevDash, LAYER.nextDash]));
  });

  it('island land (basemap.local) as before, plus today’s coastline (dashed ink, empty for undated land)', () => {
    const style = buildGeoStyle({ ...base, local: 'land-sg' });
    const ids = style.layers.map((l) => l.id);
    expect(ids.slice(3, 10)).toEqual([HI.mask, HI.fill, HI.edge, LOCAL.mask, LOCAL.fill, LOCAL.edge, LOCAL.today]);
    for (const id of [LOCAL.fill, LOCAL.edge]) expect(style.layers.find((l) => l.id === id)).toMatchObject({ filter: ['==', ['get', 'kind'], 'land'] });
    expect(style.layers.find((l) => l.id === LOCAL.today)).toMatchObject({
      type: 'line',
      source: LOCAL.src,
      // Drawn from 9.4 − MAX_ZOOM_OUT (an island topic's fade can move that low), transparent until the fade at 9.4.
      minzoom: 9.4 - 1.5,
      filter: ['==', ['get', 'kind'], 'coast-today'],
      paint: { 'line-color': '#2a2824', 'line-width': 0.8, 'line-dasharray': [2, 2], 'line-opacity': ['interpolate', ['linear'], ['zoom'], 9.4, 0, 9.6, 0.35] },
    });
  });

  it('an island topic moves the local land fade with the HUD framing shift (localMin)', () => {
    const style = buildGeoStyle({ ...base, local: 'land-sg', localMin: 8.1 });
    const fade = (top: number) => ['interpolate', ['linear'], ['zoom'], 8.1, 0, expect.closeTo(8.3, 6), top];
    expect(style.layers.find((l) => l.id === LOCAL.mask)).toMatchObject({ minzoom: 7.9, paint: { 'fill-opacity': fade(1) } });
    expect(style.layers.find((l) => l.id === LOCAL.fill)).toMatchObject({ paint: { 'fill-opacity': fade(1) } });
    expect(style.layers.find((l) => l.id === LOCAL.edge)).toMatchObject({ paint: { 'line-opacity': fade(1) } });
    expect(style.layers.find((l) => l.id === LOCAL.today)).toMatchObject({ paint: { 'line-opacity': fade(0.35) } });
  });

  it('regional plate: no world land, its land filled and its coast stroked, rivers, the sheet on top', () => {
    const style = buildGeoStyle({ ...base, local: 'ignored', region: { bounds: [100, 20, 125, 44] } });
    expect((style.sources.land as { data: FeatureCollection }).data).toEqual({ type: 'FeatureCollection', features: [] });
    expect(JSON.stringify(style)).not.toContain('land-50m');
    expect(style.sources[HI.src]).toBeUndefined();
    expect(style.sources[LOCAL.src]).toBeUndefined();
    expect(style.layers.find((l) => l.id === BASE_LAYER_IDS.land)).toMatchObject({ filter: ['==', ['get', 'kind'], 'land'] });
    expect(style.layers.find((l) => l.id === BASE_LAYER_IDS.landEdge)).toMatchObject({ filter: ['==', ['get', 'kind'], 'coast'] });
    const ids = style.layers.map((l) => l.id);
    expect(ids.slice(3, 5)).toEqual([REGION.riverLine, REGION.riverRec]);
    expect(ids.slice(-2)).toEqual([REGION.frameFill, REGION.frameEdge]);
    expect(style.layers.find((l) => l.id === REGION.frameFill)).toMatchObject({ paint: { 'fill-color': '#e9e4d8' } });
    expect(style.layers.find((l) => l.id === REGION.riverRec)).toMatchObject({ paint: { 'line-dasharray': [4, 2.5] } });
    expect(Object.keys(style.sources)).toEqual(expect.arrayContaining([SRC.prev, SRC.next, SRC.graticule]));
  });

  it('river filters pick the courses that exist now', () => {
    expect(riverFilter(['a', 'b'], true)).toEqual(['all', ['==', ['get', 'rec'], true], ['in', ['get', 'id'], ['literal', ['a', 'b']]]]);
  });
});
