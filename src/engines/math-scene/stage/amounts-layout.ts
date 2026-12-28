/**
 * Where a bar model of whole amounts is drawn (docs/97 §3.1): every bar as
 * long as its number, one scale for the whole drawing (and for two drawings
 * side by side). Names stand on the left, above the bars where that would
 * leave too little; a bar cut into parts or units has its own amount on a
 * brace above it, the two bars of a comparison their total on a brace at the
 * right; the difference is a dashed box in the shorter bar's row, from its
 * end to the longer one's. A number too wide for its piece stands beside or
 * under it. Pure.
 */
import type { AmountPicture, AmountShow } from '../schema';
import type { Rect } from './layout';
import { barValue, comparedOf } from '../lib/amounts';

export type SegTone = 'cold' | 'hot' | 'plain';
export interface Seg {
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
  tone: SegTone;
  /** The piece the longer bar has past the shorter one. */
  extra?: boolean;
}
/** A number, a `?`, or (while a drawing is filled in) the place for a card. */
export interface Mark {
  id: string;
  show: AmountShow;
  v: number;
  /** Centre. */
  x: number;
  y: number;
  size: number;
  /** The place to tap: at least 44 × 44. */
  slot: Rect;
  /** A brace or the box of the difference: its words after the number (`? bags`). */
  words?: string;
}
export interface Name {
  key: string;
  text: string;
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
  /** A name to place (`label-model` with names). */
  slot?: Rect;
}
export interface Brace {
  key: string;
  d: string;
}
export interface Picture {
  segs: Seg[];
  marks: Mark[];
  names: Name[];
  /** How large the names are written. */
  nameSize: number;
  braces: Brace[];
  /** Dashed boxes: the difference, a slip's bar, a bar's units ringed. */
  boxes: { key: string; rect: Rect; kind: 'difference' | 'ghost' | 'ring' }[];
  /** Dots between the first and the last of a number of units not known. */
  dots: { x: number; y: number }[];
  /** The line down from the end of the shorter bar. */
  edge: { x: number; y1: number; y2: number } | null;
  size: { w: number; h: number };
  /** Where the drawing ends, once its bars have come to rest. */
  foot: number;
}
export interface LayoutOptions {
  /** A card's small picture. */
  mini?: boolean;
  /** Places to tap (44 px). */
  slots?: boolean;
  /** The names are places too. */
  nameSlots?: boolean;
  /** Pixels for one thing (two drawings share it). */
  scale?: number;
  text(label: { en: string; zh: string }): string;
}

export const TOUCH = 44;
const WIDEST = 1100;

/** About how wide a text is drawn (the HUD's letters 0.58 em, a Chinese character 1 em). */
export const textWidth = (s: string, size: number): number => [...s].reduce((n, c) => n + (c.charCodeAt(0) > 0x2e80 ? 1 : 0.6), 0) * size;

const down = (x1: number, x2: number, y: number, h: number) => {
  const m = (x1 + x2) / 2;
  const r = Math.min(h / 2, (x2 - x1) / 4);
  return `M${x1} ${y + h}q0 ${-r} ${r} ${-r}H${m - r}q${r} 0 ${r} ${-(h - r)}q0 ${h - r} ${r} ${h - r}H${x2 - r}q${r} 0 ${r} ${r}`;
};
const up = (x1: number, x2: number, y: number, h: number) => {
  const m = (x1 + x2) / 2;
  const r = Math.min(h / 2, (x2 - x1) / 4);
  return `M${x1} ${y}q0 ${r} ${r} ${r}H${m - r}q${r} 0 ${r} ${h - r}q0 ${-(h - r)} ${r} ${-(h - r)}H${x2 - r}q${r} 0 ${r} ${-r}`;
};
const right = (x: number, y1: number, y2: number, w: number) => {
  const m = (y1 + y2) / 2;
  const r = Math.min(w / 2, (y2 - y1) / 4);
  return `M${x} ${y1}q${r} 0 ${r} ${r}V${m - r}q0 ${r} ${w - r} ${r}q${-(w - r)} 0 ${-(w - r)} ${r}V${y2 - r}q0 ${r} ${-r} ${r}`;
};

/** The longest thing drawn. */
export const longestOf = (p: AmountPicture): number => Math.max(...(p.type === 'loose' ? [p.bars.reduce((n, b) => n + barValue(p, b), 0)] : p.bars.map((b) => barValue(p, b))), p.ghost?.v ?? 0);

interface Frame {
  size: number;
  nameSize: number;
  /** Names on the left. */
  side: boolean;
  left: number;
  rightRoom: number;
  brace: number;
  w: number;
}

function frameOf(p: AmountPicture, box: Rect, o: LayoutOptions): Frame {
  // Numbers and names read from arm's length where the stage is large.
  const big = box.w >= 600 && box.h >= 380;
  const size = o.mini ? (box.w < 200 ? 13 : 15) : box.w < 480 ? 17 : big ? 26 : 21;
  const nameSize = o.mini ? (box.w < 400 ? 12 : 14) : box.w < 480 ? 13 : big ? 18 : 15;
  const names = [...p.bars.flatMap((b) => (b.label ? [o.text(b.label)] : [])), ...(p.ghost?.label ? [o.text(p.ghost.label)] : [])];
  const widest = Math.max(0, ...names.map((n) => textWidth(n, nameSize)));
  // On the left where there is width for them, and on a small stage where names above the bars would cost too much height.
  const low = box.w >= 230 && box.h < 280 && Math.max(widest + 16, o.nameSlots ? 104 : 0) <= box.w * 0.36;
  const side = names.length > 0 && p.type !== 'loose' && ((!o.mini && box.w >= 520) || low);
  const left = side ? Math.min(170, Math.max(widest + 16, o.nameSlots ? 104 : 0)) : 0;
  const cmp = comparedOf(p);
  const totalW = p.total ? 14 + (o.slots ? TOUCH + 12 : textWidth(p.total === 'ask' ? '?' : '0000', size) + 12) : 0;
  let rightRoom = totalW;
  let w = Math.min(WIDEST, box.w - left - rightRoom);
  // A difference narrower than its number has it beside its box.
  if (cmp && p.difference) {
    const need = o.slots ? TOUCH + 4 : textWidth(p.difference === 'ask' ? '?' : String(cmp.diff), size) + 10;
    if ((cmp.diff / longestOf(p)) * w < need) {
      rightRoom += need + 4;
      w = Math.min(WIDEST, box.w - left - rightRoom);
    }
  }
  return { size, nameSize, side, left, rightRoom, brace: o.slots ? TOUCH + 12 : size + (o.mini ? 16 : 22), w: Math.max(60, w) };
}

/** The scale a drawing would take on its own in this box. */
export const ownScale = (p: AmountPicture, box: Rect, o: LayoutOptions): number => frameOf(p, box, o).w / longestOf(p);

export function layoutAmounts(p: AmountPicture, box: Rect, o: LayoutOptions): Picture {
  const f = frameOf(p, box, o);
  const scale = Math.min(o.scale ?? Infinity, f.w / longestOf(p) - (p.type === 'loose' ? 28 / longestOf(p) : 0));
  const cmp = comparedOf(p);
  const { size, nameSize } = f;
  const out: Picture = { segs: [], marks: [], names: [], nameSize: f.nameSize, braces: [], boxes: [], dots: [], edge: null, size: { w: 0, h: 0 }, foot: 0 };
  const nameH = o.nameSlots ? TOUCH + 6 : nameSize + 8;
  const small = o.mini ? 6 : 10;

  /* ---- what each row needs above and below its bar ---- */
  const rows = (p.type === 'loose' ? [p.bars] : p.bars.map((b) => [b])).map((bars) => {
    const b = bars[0]!;
    // A bar cut up, or the longer one with its difference marked, has its amount on a brace above.
    const cut = !!b.parts || (b.units ?? 1) > 1 || (b.units === 1 && !!p.each?.show && !!b.show) || (cmp?.long.id === b.id && !!(p.difference || p.same));
    const over = p.type !== 'loose' && cut && !!b.show;
    const named = (b.parts ?? []).some((x) => x.label);
    const partW = (x: { v: number }) => x.v * scale;
    const fits = (b.parts ?? []).every((x) => !x.label || textWidth(o.text(x.label), nameSize) <= partW(x) - 2);
    const under = named ? (fits ? nameSize + 8 : (nameSize + 5) * b.parts!.length + 4) : b.count ? f.brace : 0;
    const name = !f.side && bars.some((x) => x.label) ? nameH : 0;
    return { bars, cut, over, named, fits, under, name, above: name + (over ? f.brace : 0) };
  });
  const gap = o.mini ? 10 : f.side && box.h >= 280 ? 22 : 14;
  const ghostRow = p.ghost ? gap + (!f.side && p.ghost.label ? nameSize + 8 : 0) : 0;
  const fixed = rows.reduce((n, r) => n + r.above + r.under, 0) + gap * (rows.length - 1) + ghostRow;
  const least = o.slots ? TOUCH : o.mini ? 18 : 28;
  const most = o.mini ? 34 : box.w >= 600 && box.h >= 380 ? 96 : 68;
  const count = rows.length + (p.ghost ? 1 : 0);
  const barH = Math.max(least, Math.min(most, (box.h - fixed) / count));
  const total = fixed + count * barH;
  const drawnW = f.left + longestOf(p) * scale + f.rightRoom + (p.type === 'loose' ? 28 : 0);
  const x0 = box.x + Math.max(0, (box.w - drawnW) / 2) + f.left;
  let y = box.y + Math.max(0, (box.h - total) / 2);

  const slotAt = (x: number, cy: number, w = TOUCH, h = TOUCH): Rect => ({ x: x - Math.max(TOUCH, w) / 2, y: cy - Math.max(TOUCH, h) / 2, w: Math.max(TOUCH, w), h: Math.max(TOUCH, h) });
  const mark = (id: string, show: AmountShow, v: number, x: number, cy: number, piece = TOUCH, words?: string) =>
    out.marks.push({ id, show, v, x, y: cy, size: Math.max(12, Math.min(size, piece > 0 ? (piece - 4) / (0.6 * String(v).length) : size)), slot: slotAt(x, cy, Math.min(piece, 96)), ...(words ? { words } : {}) });
  const free = (id: string, show: AmountShow, v: number, x: number, cy: number, words?: string) => out.marks.push({ id, show, v, x, y: cy, size, slot: slotAt(x, cy, 56), ...(words ? { words } : {}) });
  const bars = new Map<string, Rect>();

  rows.forEach((r, i) => {
    if (i > 0) y += gap;
    let x = x0;
    const top = y + r.above;
    r.bars.forEach((b, k) => {
      const v = barValue(p, b);
      const w = v * scale;
      const n = p.type === 'loose' ? k : i;
      const tone: SegTone = n === 0 ? 'cold' : 'hot';
      const at: Rect = { x, y: top, w, h: barH };
      bars.set(b.id, at);
      if (b.label || o.nameSlots) {
        const text = b.label ? o.text(b.label) : '';
        if (f.side) out.names.push({ key: b.id, text, x: x - 12, y: top + barH / 2 + nameSize * 0.35, anchor: 'end', ...(o.nameSlots ? { slot: { x: x - 8 - 92, y: top + barH / 2 - TOUCH / 2, w: 92, h: TOUCH } } : {}) });
        else out.names.push({ key: b.id, text, x, y: y + nameH - (o.nameSlots ? 22 : 8), anchor: 'start', ...(o.nameSlots ? { slot: { x, y, w: 104, h: TOUCH } } : {}) });
      }
      const cy = top + barH / 2;
      if (b.parts) {
        let px = x;
        b.parts.forEach((part, j) => {
          const pw = part.v * scale;
          out.segs.push({ key: part.id, x: px, y: top, w: pw, h: barH, tone: j === 0 ? 'cold' : j === 1 ? 'hot' : 'plain' });
          if (part.show) mark(part.id, part.show, part.v, px + pw / 2, cy, pw);
          if (part.label) {
            const text = o.text(part.label);
            const tw = textWidth(text, nameSize);
            if (r.fits) out.names.push({ key: part.id, text, x: px + pw / 2, y: top + barH + nameSize + 4, anchor: 'middle' });
            else out.names.push({ key: part.id, text, x: Math.max(x, Math.min(px, x + w - tw)), y: top + barH + (nameSize + 5) * (j + 1), anchor: 'start' });
          }
          px += pw;
        });
      } else if (b.units) {
        const unknown = b.count === 'ask';
        const each = w / b.units;
        for (let j = 0; j < b.units; j++) {
          if (unknown && j > 0 && j < b.units - 1) continue;
          out.segs.push({ key: `${b.id}.${j}`, x: x + j * each, y: top, w: each, h: barH, tone });
        }
        if (unknown && b.units > 2) for (let j = 0; j < 3; j++) out.dots.push({ x: x + each + ((w - 2 * each) * (j + 1)) / 4, y: cy });
        // A `?` stands for one unit, in the bar with fewest; a number known in every unit it fits.
        const fewest = Math.min(...p.bars.map((z) => z.units ?? Infinity));
        const show = p.each?.show;
        if (show && !(b.units === 1 && b.show)) {
          const all = show !== 'ask' && !o.slots && !unknown;
          if (all || (b.units === fewest && b === p.bars.find((z) => z.units === fewest)) ) for (let j = 0; j < (all ? b.units : 1); j++) mark(all && j > 0 ? `each.${b.id}.${j}` : b.units === fewest ? 'each' : `each.${b.id}`, show, p.each!.v, x + (j + 0.5) * each, cy, each);
        }
        if (b.count) {
          out.braces.push({ key: `${b.id}.count`, d: up(x, x + w, top + barH + 4, small) });
          free('count', b.count, b.units, x + w / 2, top + barH + 6 + small + (f.brace - small - 6) / 2, p.groups ? o.text(p.groups) : undefined);
        }
      } else out.segs.push({ key: b.id, x, y: top, w, h: barH, tone });
      if (b.show && r.over) {
        out.braces.push({ key: b.id, d: down(x, x + w, top - 4 - small, small) });
        free(b.id, b.show, v, x + w / 2, top - 4 - small - (f.brace - small - 4) / 2);
      } else if (b.show) {
        const need = o.slots ? TOUCH : textWidth(String(v), Math.min(size, 14)) + 6;
        if (w >= need) mark(b.id, b.show, v, x + w / 2, cy, w);
        else free(b.id, b.show, v, x + w + (o.slots ? TOUCH / 2 + 2 : textWidth(String(v), size) / 2 + 8), cy);
      }
      if (p.ring === b.id) out.boxes.push({ key: 'ring', kind: 'ring', rect: { x: x - 6, y: top - 6, w: w + 12, h: barH + 12 } });
      x += w + 28;
    });
    y = top + barH + r.under;
  });

  if (cmp && (p.difference || p.same)) {
    const [L, S] = [bars.get(cmp.long.id)!, bars.get(cmp.short.id)!];
    const end = S.x + S.w;
    const extra = L.w - S.w;
    out.edge = { x: end, y1: Math.min(L.y, S.y) - 4, y2: Math.max(L.y + L.h, S.y + S.h) + 4 };
    if (!cmp.long.units) out.segs.push({ key: 'extra', x: end, y: L.y, w: extra, h: L.h, tone: p.bars[0] === cmp.long ? 'cold' : 'hot', extra: true });
    if (p.same) mark('same', p.same, barValue(p, cmp.short), L.x + S.w / 2, L.y + L.h / 2, S.w);
    if (p.difference) {
      out.boxes.push({ key: 'difference', kind: 'difference', rect: { x: end, y: S.y, w: extra, h: S.h } });
      const need = o.slots ? TOUCH : textWidth(p.difference === 'ask' ? '?' : String(cmp.diff), size) + 6;
      if (extra >= need) mark('difference', p.difference, cmp.diff, end + extra / 2, S.y + S.h / 2, extra);
      else free('difference', p.difference, cmp.diff, end + extra + need / 2 + 3, S.y + S.h / 2);
    }
  }
  if (cmp && p.total) {
    const all = [...bars.values()];
    const [y1, y2] = [Math.min(...all.map((b) => b.y)), Math.max(...all.map((b) => b.y + b.h))];
    const x = x0 + longestOf(p) * scale + f.rightRoom - (o.slots ? TOUCH + 12 : textWidth(p.total === 'ask' ? '?' : '0000', size) + 12) - 10;
    out.braces.push({ key: 'total', d: right(x, y1, y2, small) });
    free('total', p.total, barValue(p, cmp.long) + barValue(p, cmp.short), x + small + 6 + (o.slots ? TOUCH / 2 : textWidth(p.total === 'ask' ? '?' : '0000', size) / 2), (y1 + y2) / 2);
  }
  if (p.ghost) {
    const nameAbove = !f.side && p.ghost.label;
    const top = y + ghostRow;
    const w = p.ghost.v * scale;
    out.boxes.push({ key: 'ghost', kind: 'ghost', rect: { x: x0, y: top, w, h: barH } });
    out.marks.push({ id: 'ghost', show: 'known', v: p.ghost.v, x: x0 + w / 2, y: top + barH / 2, size, slot: slotAt(x0 + w / 2, top + barH / 2) });
    if (p.ghost.label) out.names.push(nameAbove ? { key: 'ghost', text: o.text(p.ghost.label), x: x0, y: top - 6, anchor: 'start' } : { key: 'ghost', text: o.text(p.ghost.label), x: x0 - 12, y: top + barH / 2 + nameSize * 0.35, anchor: 'end' });
  }
  out.size = { w: drawnW, h: total };
  out.foot = box.y + Math.max(0, (box.h - total) / 2) + total;
  return out;
}
