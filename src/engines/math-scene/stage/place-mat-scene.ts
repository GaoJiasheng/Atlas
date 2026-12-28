/**
 * What stands on the place-value mat (docs/96 §3.1): every block or disc of a
 * sum, of a number, or of numbers one under another, with its row and its
 * index there; and where each is drawn. The drawing (`PlaceMat`) and the test
 * that no block leaves its column read the same places. Pure.
 */
import type { BeatMove, BlocksModelSpec, PlaceKey, SumSpec, Task } from '../schema';
import type { TaskState } from '../lib/state';
import { matOf, standard, topPlace, total, tradeOf, type Counts } from '../lib/blocks';
import { DOWN, expOf, slipValue, sumPlaces, sumSpan, sumState, UP, type SumState } from '../lib/sums';
import { answerPlaces, liveSum } from '../lib/sum-tasks';
import type { Rect } from './layout';
import { layoutPlaceMat, pieceSize, slotAt, type Look, type MatRowSpec, type PlaceMatLayout, type PlaceMatSpec } from './place-mat-layout';

/** One thing on the mat, where it stands. */
export interface Piece {
  id: string;
  place: PlaceKey;
  row: number;
  index: number;
  from: 'a' | 'b' | 'new';
  away?: boolean;
  off?: boolean;
  /** Made by a trade this beat shows, or by the child's. */
  step?: number;
  gone?: { to: PlaceKey; step: number };
}

export interface Scene {
  places: PlaceKey[];
  rows: (MatRowSpec & { name?: string; number?: number; off?: boolean })[];
  pieces: Piece[];
  counts: Partial<Record<PlaceKey, string>>;
  /** The counts are the number's digits (written large). */
  digits?: boolean;
  lit: PlaceKey | null;
}

/** Below this a block (or a disc's print) is hard to count. */
export const COUNTABLE: Record<Look, number> = { blocks: 9, discs: 26 };

/** The rows as full as they are at this step (`over`: or fuller), an empty last one left out. */
function onMatNow(scene: Scene, over = false): Scene['rows'] {
  const rows = scene.rows.map((r, i) => {
    const most = over ? { ...r.most } : { ...standard(0) };
    for (const p of scene.pieces) if (p.row === i) most[p.place] = Math.max(most[p.place], p.index + 1);
    return { ...r, most };
  });
  return !over && total(rows.at(-1)!.most) === 0 ? rows.slice(0, -1) : rows;
}

/** The mat of a sum: its rows, and each block's place in them. */
export function sumScene(s: SumSpec, v: SumState, live: boolean, names: { away: string; left: string; back: string }): Scene {
  const span = sumSpan(s);
  const pieces: Piece[] = [];
  const counts: Scene['counts'] = {};
  for (const p of span.places) {
    const here = v.tokens.filter((x) => x.place === p);
    const seen = { a: 0, b: 0, all: 0, away: 0 };
    for (const x of here) {
      pieces.push({ id: x.id, place: p, row: x.row === 'b' || x.row === 'away' ? 1 : 0, index: seen[x.row]++, from: x.from, away: x.row === 'away', step: x.fresh ?? (live && x.from === 'new' ? 0 : undefined) });
    }
    v.gone
      .filter((x) => x.place === p)
      .forEach((x, i) => pieces.push({ id: `gone-${x.id}`, place: p, row: 0, index: (s.op === '−' ? seen.all : 0) + i, from: x.from, gone: { to: x.to, step: x.step } }));
    const made = here.filter((x) => x.row === 'a' && x.from === 'new').length;
    const parts = [seen.a - made, seen.b, made].filter((n) => n > 0);
    counts[p] = s.op === '+' && seen.all === 0 && parts.length > 0 ? parts.join(' + ') : String(seen.all);
  }
  const [upper, lower] = span.rows as [Counts, Counts];
  const rows: Scene['rows'] = s.op === '−' ? [{ most: upper }, { most: lower, label: true, name: names.away }] : s.back ? [{ most: upper, label: true, name: names.left }, { most: lower, label: true, name: names.back }] : [{ most: upper }, { most: lower }];
  return { places: span.places, rows, pieces, counts, lit: v.at };
}

const piecesOf = (c: Counts, places: readonly PlaceKey[], row = 0, more: Partial<Piece> = {}): Piece[] =>
  places.flatMap((p) => Array.from({ length: c[p] }, (_, i): Piece => ({ id: `${row}${p}${i}`, place: p, row, index: i, from: 'a', ...more })));

/** Blocks or discs of a number, or numbers one under another to compare. */
export function plainScene(m: BlocksModelSpec, task: Task | null, state: TaskState | null, move: BeatMove | null): Scene {
  if (m.rows) {
    const places = sumPlaces({ op: '+', a: Math.max(...m.rows), b: 0 });
    return {
      places,
      rows: m.rows.map((n, i) => ({ most: standard(n), digits: true, number: n, off: m.off === i })),
      pieces: m.rows.flatMap((n, i) => piecesOf(standard(n), places, i, { from: i === 1 ? 'b' : 'a', off: m.off === i })),
      counts: {},
      lit: m.focus ?? null,
    };
  }
  const live = task?.kind === 'regroup' && state ? task : null;
  const c = live ? state!.mat : matOf(m);
  // Breaking up from the left: each place holds at most what it starts with, or ends with, and one ten more on the way.
  const goal = live?.goal ? { ...standard(0), ...live.goal } : null;
  const start = live ? { ...standard(0), ...live.start } : c;
  const most = goal ? (Object.fromEntries(DOWN.map((p) => [p, Math.max(start[p], goal[p] + (goal[p] > start[p] ? 1 : 0), c[p])])) as unknown as Counts) : { ...c };
  // The trade a beat shows: the ten go, the one they make comes (or the other way round).
  const trade = !live && move === 'trade' && m.trade ? tradeOf(m.trade) : null;
  if (trade) most[trade.from] += trade.take;
  const top = Math.max(...DOWN.filter((p) => most[p] > 0).map(expOf), expOf(topPlace(total(c))));
  const places = UP.slice(0, top + 1).reverse();
  const counts = Object.fromEntries(places.map((p) => [p, String(c[p])]));
  const fresh = (x: Piece) => (live ? x.index >= start[x.place] : !!trade && x.place === trade.to && x.index >= c[trade.to] - trade.give);
  const pieces = piecesOf(c, places).map((x) => (fresh(x) ? { ...x, id: `${x.id}n`, from: 'new' as const, step: 0 } : x));
  if (trade) for (let i = 0; i < trade.take; i++) pieces.push({ id: `gone-${i}`, place: trade.from, row: 0, index: c[trade.from] + i, from: 'a', gone: { to: trade.to, step: 0 } });
  return { places, rows: [{ most }], pieces, counts, digits: places.every((p) => c[p] < 10), lit: m.focus ?? null };
}

/** Everything `PlaceMat` draws for a model: its blocks, the sum worked so far, and the layout they share. */
export interface MatView {
  scene: Scene;
  L: PlaceMatLayout;
  look: Look;
  /** The sum as worked, and its state (`null`: a mat without one). */
  s: SumSpec | null;
  view: SumState | null;
  /** The answer's boxes while a check is worked. */
  boxes: PlaceKey[] | null;
  slips: { code: SumSpec['slips'][number]; value: number }[];
  cells: number;
  /** Where a block stands. */
  at(p: Piece): Rect;
}

export interface MatInput {
  model: BlocksModelSpec;
  task?: Task | null;
  state?: TaskState | null;
  move?: BeatMove | null;
  done?: boolean;
  mini?: boolean;
  names: { away: string; left: string; back: string };
}

export function matView({ model: m, task = null, state = null, move = null, done = false, mini, names }: MatInput, box: Rect): MatView {
  const look: Look = m.look ?? 'blocks';
  const working = task?.kind === 'work-column' && state ? liveSum(task, state, done) : null;
  const s = working?.spec ?? m.sum ?? null;
  const view = working?.view ?? (s ? sumState(s) : null);
  const scene = s && view ? sumScene(s, view, !!working && !done, names) : plainScene(m, task, state, move);
  const boxes = working && !done && s ? answerPlaces(s) : null;
  const slips = s ? s.slips.map((code) => ({ code, value: slipValue(code, s) ?? 0 })) : [];
  const cells = s ? Math.max(sumPlaces(s).length, boxes?.length ?? 0, ...slips.map((x) => String(x.value).length)) + 1 : 0;
  // Blocks broken up further than the sum needs have room too; a place pushed together (+) fills both rows.
  const spec: PlaceMatSpec = { look, places: scene.places, rows: s?.op === '+' ? scene.rows : onMatNow(scene, true), mat: m.mat, column: s ? { cells, boxes: 1 + slips.length } : null };
  const roomy = layoutPlaceMat(spec, box, mini);
  // The mat keeps room for every step of the sum, so nothing jumps between beats. Where that makes the blocks too small to
  // count (a phone), it keeps room for what is on it now, and the row of what is taken away comes when something is.
  const tight = m.mat && s && roomy.u < COUNTABLE[look] ? layoutPlaceMat({ ...spec, rows: onMatNow(scene) }, box, mini) : null;
  const L = tight && tight.u > roomy.u ? tight : roomy;
  const at = (p: Piece): Rect => {
    const c = L.cols[p.place]!;
    const slot = slotAt(look, p.place, c.set, p.index, L.u);
    const b = pieceSize(look, p.place);
    return { x: L.mat.x + c.x + c.pad + slot.x, y: L.mat.y + L.rows[p.row]!.blocks + slot.y, w: b.w * L.u, h: b.h * L.u };
  };
  return { scene, L, look, s, view, boxes, slips, cells, at };
}
