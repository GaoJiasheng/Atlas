/**
 * Where everything on the place-value mat goes (docs/96 §3.1): the columns
 * (THOUSANDS … ONES) wide enough for the most blocks or discs each will hold
 * while the sum is worked, one or two rows of them, and the written column
 * (with the columns of the slips) beside the mat or under it — whichever
 * draws the blocks and the digits largest. Blocks are counted at a glance:
 * ones in rows of five, tens with a gap after every fifth, more than two
 * hundreds in a fanned stack that leaves an edge of each in sight. Pure.
 */
import type { PlaceKey } from '../schema';
import type { Counts } from '../lib/blocks';
import type { Rect } from './layout';

export type Look = 'blocks' | 'discs';

/** A thousand block's face is 10 × 10; its thickness goes up and to the right by this many units. */
export const DEPTH = 1.6;
/** How far each hundred (or thousand) of a stack is set off from the one before, in units. */
const FAN = 2.2;
const FAN_DOWN = 0.5;

const gapOf = (look: Look, u: number) => (look === 'discs' ? Math.max(2, Math.round(u * 0.14)) : Math.max(1.5, Math.round(u * 0.3)));

/** How the blocks of one place are set out: so many to a line; `fan`: a stack, each set off from the last. */
export interface Setting {
  per: number;
  fan: boolean;
}

/** The size of one block or disc, in units. */
export function pieceSize(look: Look, p: PlaceKey): { w: number; h: number } {
  if (look === 'discs' || p === 'O') return { w: 1, h: 1 };
  if (p === 'T') return { w: 1, h: 10 };
  return p === 'H' ? { w: 10, h: 10 } : { w: 10 + DEPTH, h: 10 + DEPTH };
}

/** Where block `i` of a place sits in its row (top-left corner). */
export function slotAt(look: Look, p: PlaceKey, set: Setting, i: number, u: number): { x: number; y: number } {
  const g = gapOf(look, u);
  const b = pieceSize(look, p);
  const c = i % set.per;
  const line = Math.floor(i / set.per);
  if (set.fan) return { x: c * FAN * u, y: c * FAN_DOWN * u + line * (b.h * u + FAN_DOWN * u * (set.per - 1) + g) };
  const five = look === 'blocks' && p === 'T' ? Math.floor(c / 5) * g * 2 : 0;
  return { x: c * (b.w * u + g) + five, y: line * (b.h * u + g) };
}

/** The room `n` blocks take, laid out `set`. */
export function roomFor(look: Look, p: PlaceKey, set: Setting, n: number, u: number): { w: number; h: number } {
  if (n === 0) return { w: 0, h: 0 };
  const b = pieceSize(look, p);
  let w = 0;
  let h = 0;
  for (let i = 0; i < n; i++) {
    const at = slotAt(look, p, set, i, u);
    w = Math.max(w, at.x + b.w * u);
    h = Math.max(h, at.y + b.h * u);
  }
  return { w, h };
}

/** The settings a place may take for the most it holds in one row. */
function settingsFor(look: Look, p: PlaceKey, most: number, per: number): Setting {
  if (look === 'discs') return { per, fan: false };
  if (p === 'O') return { per: 5, fan: false };
  // No more to a line than the fullest row has: both rows pushed together then fill two lines, inside their column.
  if (p === 'T') return { per: Math.min(per === 5 ? 10 : 20, Math.max(most, 5)), fan: false };
  return { per: Math.max(1, most), fan: most > 2 };
}

export interface MatRowSpec {
  most: Counts;
  /** A line of small type above the row (Taken away). */
  label?: boolean;
  /** The row's number written in the columns, above its blocks. */
  digits?: boolean;
}

export interface PlaceMatSpec {
  look: Look;
  places: readonly PlaceKey[];
  rows: readonly MatRowSpec[];
  /** The mat is drawn. */
  mat: boolean;
  /** The written column(s): cells across (the sign's included) and how many stand together. */
  column?: { cells: number; boxes: number } | null;
}

export interface PlaceMatLayout {
  /** The unit cube's side, or a disc's across. */
  u: number;
  /** The width of a digit's cell in the column (0: no column). */
  cell: number;
  compact: boolean;
  /** How much larger than its smallest the lettering of the mat is drawn (1 on a phone). */
  type: number;
  mat: Rect;
  headH: number;
  countH: number;
  cols: Partial<Record<PlaceKey, { x: number; w: number; pad: number; set: Setting }>>;
  /** Each row: the line of its label or digits, and its blocks under it. */
  rows: { top: number; blocks: number; h: number }[];
  /** The columns' frames, the worked one first. */
  columns: Rect[];
  fits: boolean;
}

/** The column's rows in cells: the small digits, two numbers, the answer. */
export const ROW_H = 1.35;
export const MARK_H = 0.8;
export const COLUMN_H = MARK_H + 3 * ROW_H + 0.1;
/** The line above the columns of the slips. */
export const SLIP_HEAD = 20;
export const LABEL_H = 18;
export const DIGITS_H = 32;

const MAX = { blocks: 40, discs: 76 } as const;
const MIN = { blocks: 3, discs: 9 } as const;
const MAX_CELL = 84;
const MIN_CELL = 18;

interface Mat {
  w: number;
  h: number;
  cols: PlaceMatLayout['cols'];
  rows: PlaceMatLayout['rows'];
  headH: number;
  countH: number;
}

function matAt(s: PlaceMatSpec, u: number, per: number, compact: boolean, type: number): Mat {
  const headH = Math.round((compact ? 22 : 38) * type);
  const countH = Math.round(28 * type);
  const pad = compact ? Math.max(5, Math.round(u * 0.5)) : Math.max(10, Math.round(s.look === 'discs' ? u * 0.4 : u * 0.9));
  const cols: Mat['cols'] = {};
  let x = 0;
  for (const p of s.places) {
    const most = Math.max(...s.rows.map((r) => r.most[p]));
    const set = settingsFor(s.look, p, most, per);
    // Ones and discs keep the width of a full line, so a column does not look different for two and for five.
    const line = s.look === 'discs' || p === 'O' ? Math.max(most, set.per) : p === 'T' ? Math.max(most, 5) : most;
    const need = roomFor(s.look, p, set, line, u).w;
    const w = Math.round(Math.max(need + 2 * pad, (compact ? (p === 'Th' ? 56 : 44) : 84) * type));
    cols[p] = { x, w, pad: Math.round((w - need) / 2), set };
    x += w;
  }
  let y = headH;
  const rows = s.rows.map((r, i) => {
    const top = y + (i > 0 ? 8 : 0);
    const blocks = top + Math.round(((r.label ? LABEL_H : 0) + (r.digits ? DIGITS_H : 0)) * type) + 6;
    const h = Math.max(u, ...s.places.map((p) => roomFor(s.look, p, cols[p]!.set, r.most[p], u).h));
    y = blocks + h + 6;
    return { top, blocks, h };
  });
  return { w: x, h: y + countH, cols, rows, headH, countH };
}

/** The columns' group: beside each other, or one under another; the worked one first, the slips under their line of type. */
function groupAt(c: { cells: number; boxes: number }, cell: number, stacked: boolean, type: number): { w: number; h: number; at: (i: number) => { x: number; y: number }; box: { w: number; h: number } } {
  const box = { w: c.cells * cell + 14, h: COLUMN_H * cell + 10 };
  const gap = Math.round(Math.min(24, cell * 0.6));
  const slips = c.boxes - 1;
  const head = Math.round(SLIP_HEAD * type);
  if (slips === 0) return { w: box.w, h: box.h, box, at: () => ({ x: 0, y: 0 }) };
  // Stacked: the slips side by side under the worked column.
  if (stacked) {
    const row = slips * box.w + (slips - 1) * gap;
    const w = Math.max(box.w, row);
    return { w, h: 2 * box.h + gap + head, box, at: (i) => (i === 0 ? { x: (w - box.w) / 2, y: 0 } : { x: (w - row) / 2 + (i - 1) * (box.w + gap), y: box.h + gap + head }) };
  }
  return { w: c.boxes * box.w + (c.boxes - 1) * gap, h: box.h + head, box, at: (i) => ({ x: i * (box.w + gap), y: head }) };
}

/** Column names and counts read from arm's length on a tablet, larger still on a big stage. */
function typeFor(box: Rect): number {
  const room = Math.min(box.w, box.h * 1.5);
  return room < 400 ? 1 : Math.min(1.8, 1.3 + ((room - 400) / 600) * 0.5);
}

/** The largest drawing that fits `box`. */
export function layoutPlaceMat(s: PlaceMatSpec, box: Rect, mini = false): PlaceMatLayout {
  const type = mini ? 1 : typeFor(box);
  const maxU = mini ? Math.round(MAX[s.look] * 0.6) : MAX[s.look];
  const worth = s.look === 'discs' ? 1.1 : 3.2;
  let best: { score: number; mat: Mat | null; u: number; compact: boolean; cell: number; stacked: boolean; beside: boolean } | null = null;
  const consider = (score: number, rest: Omit<NonNullable<typeof best>, 'score'>) => {
    if (!best || score > best.score) best = { ...rest, score };
  };
  // The same mats are tried against every size of the written column: each is set out once.
  const tried = new Map<number, Mat>();
  const matOnce = (u: number, per: number, compact: boolean): Mat => {
    const key = u * 100 + per * 2 + (compact ? 1 : 0);
    const mat = tried.get(key) ?? matAt(s, u, per, compact, type);
    tried.set(key, mat);
    return mat;
  };
  /** The largest mat in w × h, over the ways to set it out. */
  const largest = (w: number, h: number): { mat: Mat; u: number; compact: boolean; score: number } | null => {
    let top: { mat: Mat; u: number; compact: boolean; score: number } | null = null;
    for (const compact of [false, true])
      for (const per of s.look === 'discs' ? [5, 4, 3, 2] : [20, 5]) {
        for (let u = maxU; u >= MIN[s.look]; u--) {
          // Rows of five, tens in one line, and the full names over the columns, are worth a slightly smaller block.
          const score = u * worth * (compact ? 0.9 : 1) * (s.look === 'discs' ? (per < 5 ? 0.62 + per * 0.05 : 1) : per === 5 ? 0.88 : 1);
          if (top && score <= top.score) break;
          const mat = matOnce(u, per, compact);
          if (mat.w > w || mat.h > h) continue;
          top = { mat, u, compact, score };
          break;
        }
      }
    return top;
  };
  if (!s.column) {
    const m = largest(box.w, box.h);
    if (m) consider(m.score, { ...m, cell: 0, stacked: false, beside: true });
  } else {
    const maxCell = mini ? 26 : s.mat ? MAX_CELL : 90;
    for (const stacked of s.column.boxes > 1 ? [false, true] : [false])
      for (let cell = maxCell; cell >= MIN_CELL; cell -= 1) {
        const g = groupAt(s.column, cell, stacked, type);
        if (g.w > box.w || g.h > box.h) continue;
        if (!s.mat) {
          consider(cell, { mat: null, u: 0, compact: false, cell, stacked, beside: true });
          break;
        }
        for (const beside of [true, false]) {
          const m = beside ? largest(box.w - g.w - 28, box.h) : largest(box.w, box.h - g.h - 14);
          if (m) consider(Math.min(m.score, cell) + 0.02 * (m.score + cell), { ...m, cell, stacked, beside });
        }
      }
  }
  const fits = best !== null;
  const b = best ?? { score: 0, mat: s.mat ? matAt(s, MIN[s.look], 5, true, type) : null, u: MIN[s.look], compact: true, cell: s.column ? MIN_CELL : 0, stacked: false, beside: false };
  const g = s.column && b.cell ? groupAt(s.column, b.cell, b.stacked, type) : null;
  const mw = b.mat?.w ?? 0;
  const mh = b.mat?.h ?? 0;
  const gap = b.mat && g ? (b.beside ? 28 : 14) : 0;
  const w = b.beside ? mw + gap + (g?.w ?? 0) : Math.max(mw, g?.w ?? 0);
  const h = b.beside ? Math.max(mh, g?.h ?? 0) : mh + gap + (g?.h ?? 0);
  const x0 = Math.round(box.x + (box.w - w) / 2);
  const y0 = Math.round(box.y + Math.max(0, (box.h - h) / 2));
  const mat: Rect = { x: b.beside ? x0 : Math.round(x0 + (w - mw) / 2), y: b.beside ? Math.round(y0 + (h - mh) / 2) : y0, w: mw, h: mh };
  const gx = b.beside ? x0 + mw + gap : x0 + (w - (g?.w ?? 0)) / 2;
  const gy = b.beside ? y0 + (h - (g?.h ?? 0)) / 2 : y0 + mh + gap;
  const columns = g && s.column ? Array.from({ length: s.column.boxes }, (_, i) => ({ x: Math.round(gx + g.at(i).x), y: Math.round(gy + g.at(i).y), w: g.box.w, h: g.box.h })) : [];
  return { u: b.u, cell: b.cell, compact: b.compact, type, mat, headH: b.mat?.headH ?? 0, countH: b.mat?.countH ?? 0, cols: b.mat?.cols ?? {}, rows: b.mat?.rows ?? [], columns, fits };
}
