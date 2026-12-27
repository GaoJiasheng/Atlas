/**
 * Dated GPU layers: numeric `f` / `u` share dated.ts's `[from, to)` windows.
 * Index once at load; counts and boundary signatures need only binary searches,
 * even for tens of thousands of features. The map retains its static source.
 */
import type { DatedLayerDef } from '../../../content/schema/topic';
import type { FeatureCollection } from 'geojson';
import type { ExpressionSpecification } from 'maplibre-gl';
import { numericDatedWindow } from './dated';
import { decodeLocalLand } from './localLand';

export interface DatedLayerIndex {
  starts: number[];
  ends: number[];
  /** A point stops being new at the earlier of `f + 1` and `u`. */
  recentEnds: number[];
  total: number;
  mode?: 'reference' | 'dated';
  recent?: boolean;
  /** With `sum`: running totals of the summed property over `starts` and over `ends` (`total(n)` = the first n entries). */
  sums?: { starts: number[]; ends: number[] };
}

export interface DatedLayerLoaded {
  id: string;
  index: DatedLayerIndex;
  catalogue?: import('./catalogue').CatalogueLayer;
}

/** Decode the named TopoJSON object (the same static object convention as local land). */
export const decodeDatedLayer = decodeLocalLand;

/** Index numeric dates independently of input order; no feature work is needed during scrubbing. */
export function indexDatedLayer(collection: FeatureCollection, def?: Pick<DatedLayerDef, 'temporal' | 'recent' | 'sum'>): DatedLayerIndex {
  const starts: number[] = [];
  const ends: number[] = [];
  const recentEnds: number[] = [];
  for (const feature of collection.features) {
    if (def?.temporal?.mode === 'reference') continue;
    const p = feature.properties as { f: number; u?: number };
    const window = numericDatedWindow(p.f, p.u);
    starts.push(window.from);
    ends.push(window.to);
    recentEnds.push(Math.min(window.to, window.from + 1));
  }
  const ascending = (a: number, b: number) => a - b;
  starts.sort(ascending);
  ends.sort(ascending);
  recentEnds.sort(ascending);
  return { starts, ends, recentEnds, total: collection.features.length, mode: def?.temporal?.mode ?? 'dated', recent: def?.recent !== false, ...sumIndex(collection, def?.sum?.prop) };
}

/** Running totals of `prop` in date order, so a sum at any date is two look-ups (same order as `starts` / `ends`). */
function sumIndex(collection: FeatureCollection, prop: string | undefined): Pick<DatedLayerIndex, 'sums'> {
  if (prop === undefined) return {};
  const rows = collection.features.map(({ properties }) => {
    const { from, to } = numericDatedWindow(properties!.f as number, properties!.u as number | undefined);
    return { from, to, v: properties![prop] as number };
  });
  const running = (sorted: typeof rows) => {
    let total = 0;
    return sorted.map((row) => (total += row.v));
  };
  return { sums: { starts: running([...rows].sort((a, b) => a.from - b.from)), ends: running([...rows].sort((a, b) => a.to - b.to)) } };
}

/** Number of sorted values at or before `t` (upper bound, including equal dates). */
function upperBound(values: readonly number[], t: number): number {
  let lo = 0;
  let hi = values.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (values[mid]! <= t) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Counts and change signatures, including replacement at equal count and the `(t−1, t]` point window. */
export function datedLayerState(index: DatedLayerIndex, t: number) {
  if (index.mode === 'reference') return { visible: index.total, recent: 0, signature: 'reference', recentSignature: 'reference' };
  const started = upperBound(index.starts, t);
  const ended = upperBound(index.ends, t);
  const recentEnded = upperBound(index.recentEnds, t);
  return {
    visible: started - ended,
    recent: index.recent === false ? 0 : started - recentEnded,
    signature: `${started}:${ended}`,
    recentSignature: `${started}:${recentEnded}`,
  };
}

/** The summed property (`sum`) of the areas visible at `t`. */
export function datedLayerSum(index: DatedLayerIndex, t: number): number {
  const total = (values: readonly number[], n: number) => (n === 0 ? 0 : values[n - 1]!);
  return index.sums ? total(index.sums.starts, upperBound(index.starts, t)) - total(index.sums.ends, upperBound(index.ends, t)) : 0;
}

/** Index of the last date at or before `t` in ascending `dates`; -1 before the first (PLATE `readouts`). */
export const lastAtOrBefore = (dates: readonly number[], t: number): number => upperBound(dates, t) - 1;

/** Numeric GPU filter: no list of 10,000 ids, and `u` is exclusive. */
export function datedLayerFilter(t: number, recent = false): ExpressionSpecification {
  const visible: ExpressionSpecification = ['all', ['<=', ['get', 'f'], t], ['>', ['coalesce', ['get', 'u'], 1e9], t]];
  return recent ? ['all', visible, ['>', ['get', 'f'], t - 1]] : visible;
}

/** Bound preparation batches so a large lazy source yields between geometry/index chunks. */
export async function prepareDatedLayer(topo: Parameters<typeof decodeLocalLand>[0], name: string, def: Pick<DatedLayerDef, 'temporal' | 'recent' | 'sum'>, yieldWork: () => Promise<void> = () => new Promise((resolve) => setTimeout(resolve, 0))): Promise<{ collection: FeatureCollection; index: DatedLayerIndex } | null> {
  const object = topo.objects[name];
  if (!object) return null;
  const geometries = object.type === 'GeometryCollection' ? object.geometries : [object];
  const collection: FeatureCollection = { type: 'FeatureCollection', features: [] };
  const index: DatedLayerIndex = { starts: [], ends: [], recentEnds: [], total: 0, mode: def.temporal?.mode ?? 'dated', recent: def.recent !== false };
  for (let start = 0; start < geometries.length; start += 250) {
    if (start) await yieldWork();
    const batch = decodeLocalLand({ ...topo, objects: { [name]: { type: 'GeometryCollection', geometries: geometries.slice(start, start + 250) } } }, name)!;
    collection.features.push(...batch.features);
    const partial = indexDatedLayer(batch, { ...def, sum: undefined });
    index.starts.push(...partial.starts);
    index.ends.push(...partial.ends);
    index.recentEnds.push(...partial.recentEnds);
    index.total += partial.total;
  }
  for (const values of [index.starts, index.ends, index.recentEnds]) values.sort((a, b) => a - b);
  return { collection, index: { ...index, ...sumIndex(collection, def.sum?.prop) } };
}

/** The KEY swatch of a dated layer: a fill, a point, a solid line or (schematic lines) a dashed one. */
export function datedLayerLegendKind(def: DatedLayerDef): 'fill' | 'point' | 'line' | 'line-dashed' {
  if (def.kind === 'area') return 'fill';
  if (def.kind === 'point') return 'point';
  return def.certainty === 'approximate' ? 'line-dashed' : 'line';
}
