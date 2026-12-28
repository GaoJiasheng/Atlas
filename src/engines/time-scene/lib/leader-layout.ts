/**
 * Where leader placards go (docs/08 §5), as a pure function of the measured
 * placards, their projected anchors and the free band. Placards keep to two
 * columns while those columns are near their anchors; a placard whose column
 * is far away is pulled in beside its own anchor, because a name at the end of
 * a long leader reads as naming the land under it. The pull is continuous, so
 * placards ride along during a camera flight. Where anchors crowd together and
 * a leader would run through another placard, a placard finds no room or covers
 * other event marks, some of them move to the other side of their anchors
 * (`tidySides`).
 */
export interface LeaderBox { x: number; y: number; w: number; h: number }
export interface LeaderInput { key: string; w: number; h: number; sx: number; sy: number; side: 'L' | 'R' | null; pinned?: boolean }
export interface LeaderBand { left: number; right: number; top: number; bottom: number; u: number; obstacles: readonly LeaderBox[]; /** Marks on the map without a placard: text over them is hard to read. */ marks?: readonly { x: number; y: number }[] }
type Side = 'L' | 'R';
type Point = readonly [number, number];
export interface LeaderSlot extends LeaderBox { side: Side }

/** Design px (× band.u). */
const GAP = 8;
const EDGE = 22;
const ELBOW = 14;
/** Gap between a placard's text and the start of its leader. */
export const START_GAP = 7;
const MIN_COL = 120;
const SIDE_HYSTERESIS = 40;
/** The longest horizontal run from a placard to its anchor. */
export const LEADER_REACH = 44;
/** Outermost column position (share of the stage width) when no HUD panel bounds the band. */
const COLUMN_SHARE = 0.22;
/** Keep a placard this far off an anchor that belongs to another placard. */
const ANCHOR_CLEAR = 6;
/** The leader starts level with the placard's first line, this far below its top edge. */
const FIRST_LINE = 9;

/** What a layout costs, in design px of leader length: a few px of leader are never worth a change of side. */
const COST = { hidden: 1000, pinnedHidden: 3000, throughPlacard: 220, crossedLeaders: 120, coveredMark: 45, offPreferred: 30, sideChange: 150 };
/** A mark this close to a placard is under its text. */
const MARK_CLEAR = 5;
/** Side changes tried on one crowded layout (`update()` runs on map frames). */
const MAX_MOVES = 6;

/** The leader of a placed placard: text edge, end of the short horizontal, anchor. */
export function leaderPoints(slot: LeaderSlot, sx: number, sy: number, u: number): [Point, Point, Point] {
  const out = slot.side === 'L' ? 1 : -1;
  const y = slot.y + Math.min(slot.h / 2, FIRST_LINE * u);
  const x = (slot.side === 'L' ? slot.x + slot.w : slot.x) + out * START_GAP * u;
  return [[x, y], [x + out * ELBOW * u, y], [sx, sy]];
}

const turn = (a: Point, b: Point, c: Point) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
/** Do two straight runs properly cross (touching ends do not count)? */
const crosses = (a: Point, b: Point, c: Point, d: Point) => turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0;

/** Does the straight run a–b pass through the box (Liang–Barsky)? */
export function runHits(a: Point, b: Point, box: LeaderBox): boolean {
  let from = 0;
  let to = 1;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  for (const [p, q] of [[-dx, a[0] - box.x], [dx, box.x + box.w - a[0]], [-dy, a[1] - box.y], [dy, box.y + box.h - a[1]]] as const) {
    if (p === 0) { if (q <= 0) return false; continue; }
    if (p < 0) from = Math.max(from, q / p);
    else to = Math.min(to, q / p);
    if (from >= to) return false;
  }
  return true;
}

const hits = (a: LeaderBox, b: LeaderBox) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export function placeLeaders(items: readonly LeaderInput[], band: LeaderBand, width: number, height: number): Map<string, LeaderSlot | null> {
  const out = new Map<string, LeaderSlot | null>();
  const { u } = band;
  const room = band.right - band.left;
  const gap = GAP * u;
  const elbow = ELBOW * u;
  const reach = LEADER_REACH * u;
  const clearance = elbow + START_GAP * u;
  const twoColumns = room >= 2 * MIN_COL * u + 6 * gap;
  const oneColumn = room >= MIN_COL * u + 2 * gap;
  const shown = items.filter((e) => {
    const on = oneColumn && e.sx >= 0 && e.sx <= width && e.sy >= 0 && e.sy <= height;
    if (!on) out.set(e.key, null);
    return on;
  });
  if (!shown.length) return out;

  const colW = Math.max(...shown.map((e) => e.w), MIN_COL * u);
  const baseL = band.left + colW;
  const baseR = band.right - colW;
  const middle = (band.left + band.right) / 2;
  const innerL = twoColumns ? Math.max(baseL, Math.min(width * COLUMN_SHARE, middle - 3 * gap)) : baseL;
  const innerR = twoColumns ? Math.min(baseR, Math.max(width * (1 - COLUMN_SHARE), middle + 3 * gap)) : baseR;
  const third = room / 3;
  const preferred = new Map<string, Side>();
  for (const e of shown) {
    let side: Side = 'R';
    if (twoColumns) {
      if (e.sx < band.left + third) side = 'L';
      else if (e.sx > band.right - third) side = 'R';
      else {
        const dl = Math.abs(e.sx - innerL);
        const dr = Math.abs(innerR - e.sx);
        side = dl <= dr ? 'L' : 'R';
        if (e.side && e.side !== side && Math.abs(dl - dr) < SIDE_HYSTERESIS * u) side = e.side;
      }
    }
    preferred.set(e.key, side);
  }
  const anchorsOf = (s: Side) => shown.filter((e) => preferred.get(e.key) === s).map((e) => e.sx);
  const anchorsL = anchorsOf('L');
  const anchorsR = anchorsOf('R');
  const xL = anchorsL.length ? Math.max(baseL, Math.min(innerL, Math.min(...anchorsL) - 2 * elbow)) : innerL;
  const xR = anchorsR.length ? Math.min(baseR, Math.max(innerR, Math.max(...anchorsR) + 2 * elbow)) : innerR;

  /** Left edge of the placard on `s`: the column, pulled in to within `reach` of the anchor and never on it. */
  const xFor = (e: LeaderInput, s: Side) => s === 'L'
    ? Math.min(Math.max(xL, e.sx - reach), e.sx - clearance) - e.w
    : Math.max(Math.min(xR, e.sx + reach), e.sx + clearance);
  const margin = EDGE * u;
  const restY = (e: LeaderInput) => Math.min(Math.max(e.sy - e.h * 0.35, band.top), band.bottom - e.h);
  const fits = (e: LeaderInput, s: Side) => {
    const box = { x: xFor(e, s), y: restY(e), w: e.w, h: e.h };
    return box.x >= margin && box.x + box.w <= width - margin && !band.obstacles.some((r) => hits(box, r));
  };

  const place = (sides: ReadonlyMap<string, Side>) => stackSides(shown, sides, band, xFor, restY);
  const start = new Map<string, Side>();
  for (const e of shown) {
    const first = preferred.get(e.key)!;
    const other = first === 'L' ? 'R' : 'L';
    start.set(e.key, fits(e, first) || !fits(e, other) ? first : other);
  }
  const flippable = shown.filter((e) => fits(e, start.get(e.key) === 'L' ? 'R' : 'L'));
  for (const [key, slot] of tidySides(shown, flippable, start, place, band)) out.set(key, slot);
  return out;
}

/** Two stacks, one per side, each placard level with its anchor as far as the others allow; one without room is `null`. */
function stackSides(shown: readonly LeaderInput[], sides: ReadonlyMap<string, Side>, band: LeaderBand, xFor: (e: LeaderInput, s: Side) => number, restY: (e: LeaderInput) => number): Map<string, LeaderSlot | null> {
  const out = new Map<string, LeaderSlot | null>();
  const gap = GAP * band.u;
  const cols: Record<Side, LeaderInput[]> = { L: [], R: [] };
  for (const e of shown) cols[sides.get(e.key)!].push(e);

  const slots: LeaderSlot[] = [];
  for (const side of ['L', 'R'] as const) {
    const col = cols[side].sort((a, z) => a.sy - z.sy);
    const xs = col.map((e) => xFor(e, side));
    const overlapX = (i: number, j: number) => xs[i]! < xs[j]! + col[j]!.w && xs[i]! + col[i]!.w > xs[j]!;
    const ys = col.map(restY);
    for (let i = 1; i < col.length; i++) for (let j = 0; j < i; j++) if (overlapX(i, j)) ys[i] = Math.max(ys[i]!, ys[j]! + col[j]!.h + gap);
    for (let i = col.length - 1; i >= 0; i--) {
      ys[i] = Math.min(ys[i]!, band.bottom - col[i]!.h);
      for (let j = i + 1; j < col.length; j++) if (overlapX(i, j)) ys[i] = Math.min(ys[i]!, ys[j]! - col[i]!.h - gap);
    }
    col.forEach((e, i) => slots.push({ side, x: xs[i]!, y: ys[i]!, w: e.w, h: e.h }));
  }

  // A last pass over both columns: step a placard clear of panels, the other column and other placards' anchors, else hide it.
  const ordered = [...cols.L, ...cols.R];
  const placed: LeaderBox[] = [];
  ordered.forEach((e, i) => {
    const slot = slots[i]!;
    const dots = shown.filter((o) => o.key !== e.key).map((o) => ({ x: o.sx - ANCHOR_CLEAR, y: o.sy - ANCHOR_CLEAR, w: 2 * ANCHOR_CLEAR, h: 2 * ANCHOR_CLEAR }));
    const blockers = [...band.obstacles, ...placed, ...dots];
    const at = (y: number) => ({ ...slot, y });
    const free = (y: number) => y >= band.top - 1 && y + slot.h <= band.bottom + 1 && !blockers.some((b) => hits(at(y), b));
    const tries = [slot.y, ...blockers.filter((b) => hits(slot, b)).flatMap((b) => [b.y + b.h + gap, b.y - slot.h - gap])].sort((a, z) => Math.abs(a - slot.y) - Math.abs(z - slot.y));
    const y = tries.find(free);
    if (y === undefined) { out.set(e.key, null); return; }
    const box = at(y);
    placed.push(box);
    out.set(e.key, box);
  });
  return out;
}

/** Leader length, plus what makes a layout hard to read. `crowded`: something is missing, crossed, run through or covered. */
function layoutCost(shown: readonly LeaderInput[], slots: ReadonlyMap<string, LeaderSlot | null>, start: ReadonlyMap<string, Side>, { u, marks = [] }: LeaderBand): { cost: number; crowded: boolean } {
  const near = MARK_CLEAR * u;
  let cost = 0;
  let faults = 0;
  const placed = shown.flatMap((e) => {
    const slot = slots.get(e.key);
    if (!slot) {
      cost += e.pinned ? COST.pinnedHidden : COST.hidden;
      faults++;
      return [];
    }
    const run = leaderPoints(slot, e.sx, e.sy, u);
    cost += Math.hypot(run[1][0] - run[2][0], run[1][1] - run[2][1]) / u;
    if (slot.side !== start.get(e.key)) cost += COST.offPreferred;
    if (e.side && slot.side !== e.side) cost += COST.sideChange;
    for (const m of marks) if (m.x > slot.x - near && m.x < slot.x + slot.w + near && m.y > slot.y - near && m.y < slot.y + slot.h + near) { cost += COST.coveredMark; faults++; }
    return [{ slot, run }];
  });
  placed.forEach((a, i) => placed.forEach((b, j) => {
    if (i === j) return;
    if (runHits(a.run[0], a.run[1], b.slot) || runHits(a.run[1], a.run[2], b.slot)) { cost += COST.throughPlacard; faults++; }
    if (i < j && crosses(a.run[1], a.run[2], b.run[1], b.run[2])) { cost += COST.crossedLeaders; faults++; }
  }));
  return { cost, crowded: faults > 0 };
}

/**
 * A crowded layout (a placard missing or over marks, a leader through another placard, leaders crossed) is tidied by moving one
 * placard at a time to the other side of its anchor while that makes it better; a clean one is returned as it is.
 * The sides of the last frame are tried too and leaving one costs more than a few covered marks, so placards do not
 * flicker between two layouts that are about as good while the camera moves.
 */
function tidySides(shown: readonly LeaderInput[], flippable: readonly LeaderInput[], start: ReadonlyMap<string, Side>, place: (sides: ReadonlyMap<string, Side>) => Map<string, LeaderSlot | null>, band: LeaderBand): Map<string, LeaderSlot | null> {
  const measure = (sides: ReadonlyMap<string, Side>) => {
    const slots = place(sides);
    return { sides, slots, ...layoutCost(shown, slots, start, band) };
  };
  let best = measure(start);
  if (!best.crowded) return best.slots;
  const canFlip = new Set(flippable.map((e) => e.key));
  const before = new Map(shown.map((e) => [e.key, e.side && canFlip.has(e.key) ? e.side : start.get(e.key)!]));
  if (shown.some((e) => before.get(e.key) !== start.get(e.key))) {
    const last = measure(before);
    if (last.cost < best.cost) best = last;
  }
  for (let move = 0; move < MAX_MOVES && best.crowded; move++) {
    const tries = flippable.map((e) => measure(new Map(best.sides).set(e.key, best.sides.get(e.key) === 'L' ? 'R' : 'L')));
    const next = tries.reduce((a, b) => (b.cost < a.cost ? b : a), best);
    if (next === best) break;
    best = next;
  }
  return best.slots;
}
