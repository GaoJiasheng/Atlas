/**
 * The PLATE block's rows by model kind (docs/19 §3.0 G4): the array (groups ·
 * each · total), the whole-number line (jumps · size · end) and the blocks
 * (hundreds · tens · ones · trades); the fraction models and the grid keep
 * theirs (`PlateBlock.modelRows`, the grid rows in View). On a check the
 * rows are the child's work and the givens, never the answer before it is
 * done; the clock (time · hand · notation) and the timeline (from · to ·
 * jumped) the same way: a clock to read shows `?` until it is read.
 */
import type { Model, Task } from '../schema';
import type { TaskState } from '../lib/state';
import { looseOf } from '../lib/state';
import { factOf, layoutsOf, parseArrayCut, thingCount } from '../lib/array';
import { matOf, standard, total, tradeOf } from '../lib/blocks';
import { sumPlaces, sumState } from '../lib/sums';
import { isPlaceMat, liveSum } from '../lib/sum-tasks';
import type { PlateRow } from './PlateBlock';
import { storyFacts } from './cards/ModelCard';
import { digitAt, formatDecimal, withPlaces, type Decimal } from '../lib/decimal';
import { gridsOf, shadedTh, wholesOf } from '../lib/dgrid';
import { levelsFor, levelsOf } from '../lib/dline';
import { piecesOf, moneyText, totalCents } from '../lib/money';
import { placedValue, shadedValue, shiftResult } from '../lib/decimal-tasks';
import { clockShown, faceTime, facesOf } from '../lib/clock';
import { hopEnd, hopStart, rangeOf } from '../lib/timeline';
import { clockText, DEFAULT_NOTATION, durationText, naturalUnits, sep12, sep24, type ClockMode, type Notation } from '../lib/value';
import type { ClockFaceSpec, PanThing } from '../schema';
import { beamTilt, panMass, partsOf, readingOf, scaleOf, tiltOf, unitOf, weightText } from '../lib/instrument';
import { isInstrument } from '../lib/measure-kind';
import { instrumentOf, setValue } from '../lib/measure-tasks';
import { instrumentText, stepText } from '../lib/measure-working';
import { isNetModel, taskNetSpec } from '../lib/net-tasks';
import { foldOf, netItems } from '../lib/net-view';
import { autoIso } from '../lib/project';
import { faceIds, solidClass } from '../lib/solid';
import { asksName } from './cards/SolidCard';
import { angleItems, armsOf, kindOf } from '../lib/angle';
import { angleSpecOf, drawnSegment, drawnSize, isAngleModel, laidRow } from '../lib/angle-tasks';
import { cardAngle } from '../lib/angle-description';
import { cubeCount, layerCount } from '../lib/cubes';
import { cubeItems, isCubesModel } from '../lib/volume-kind';

const dash = '—';

const D = (d: Decimal) => formatDecimal(withPlaces(d, 0));

/**
 * Rows for the decimal models (docs/29 §3.9, X5): the grid (MODEL · WHOLES ·
 * TENTHS · HUNDREDTHS · THOUSANDTHS · SHADED), the chart (NUMBER · TRADES ·
 * SHIFT), the line (RANGE · STEP · ZOOM · MARK), money (COINS · TOTAL). On a
 * check they are the child's work (shaded, placed, moved) and the givens —
 * a picture to read keeps its value to itself.
 */
export function decimalPlateRows(m: Model, task: Task | null, state: TaskState | null, done: boolean): PlateRow[] | null {
  const reading = !!task && !done && (task.kind === 'input' || task.kind === 'choose');
  if (m.kind === 'decimal-grid') {
    const g = gridsOf(m)[0]!;
    const shaded: Decimal | null = task?.kind === 'shade-decimal' && state ? shadedValue(task, state) : reading || m.pair ? null : { units: shadedTh(g) * 1000, dp: 0 };
    const digit = (place: number) => (shaded ? String(digitAt(shaded, place)) : dash);
    return [
      { key: 'math.plate.model', value: g.level === 10 ? 'TENTHS' : g.level === 1000 ? 'THOUSAND GRID' : 'HUNDRED GRID' },
      { key: 'math.plate.wholes', value: String(task?.kind === 'shade-decimal' ? Math.max(task.wholes ?? 1, Math.ceil(Math.round(task.target.units / 1000) / 1000)) : wholesOf(g)) },
      { key: 'math.plate.tenths', value: digit(-1) },
      { key: 'math.plate.hundredths', value: g.level === 10 ? dash : digit(-2) },
      { key: 'math.plate.thousandths', value: g.level === 1000 ? digit(-3) : dash },
      { key: 'math.plate.shaded', value: shaded ? D(shaded) : dash, on: true },
    ];
  }
  if (m.kind === 'place-value') {
    const chart = task && state && (task.kind === 'share' || task.kind === 'regroup');
    const number = task?.kind === 'shift-digits' ? D(task.value) : task?.kind === 'align-add' ? `${D(task.a)} ${task.op} ${D(task.b)}` : chart && typeof task.value !== 'number' ? D(task.value) : reading ? dash : m.value ? D(m.value) : m.rows ? m.rows.map(D).join(' · ') : dash;
    const shift = task?.kind === 'shift-digits' && state ? (state.shift ? `${state.shift > 0 ? '×' : '÷'}${10 ** Math.abs(state.shift)}${shiftResult(task, state) ? ` → ${D(shiftResult(task, state)!)}` : ''}` : dash) : m.shift ? `${m.shift.dir === 'left' ? '×' : '÷'}${10 ** m.shift.by}` : dash;
    return [
      { key: 'math.plate.model', value: 'PLACE VALUE' },
      { key: 'math.plate.number', value: number },
      { key: 'math.plate.trades', value: chart && state ? String(state.trades) : m.trade ? m.trade.replace('>', ' → ') : dash },
      { key: 'math.plate.shift', value: shift, on: true },
    ];
  }
  if (m.kind === 'numberline' && m.scale === 'decimal') {
    const levels = task?.kind === 'place' && state ? levelsFor(m, state.zoomPath) : levelsOf(m).filter((l) => l !== null);
    const deepest = levels.at(-1);
    const mark = task?.kind === 'place' && state ? placedValue(task, state) : reading ? null : (m.marks?.at(-1) ?? null);
    return [
      { key: 'math.plate.model', value: 'NUMBER LINE' },
      { key: 'math.plate.range', value: `${formatDecimal(m.from)}–${formatDecimal(m.to)}` },
      { key: 'math.plate.step', value: deepest ? D(deepest.step) : dash },
      { key: 'math.plate.zoom', value: levels.length > 1 ? `×${10 ** (levels.length - 1)}` : dash },
      { key: 'math.plate.mark', value: mark ? D(mark) : dash, on: true },
    ];
  }
  if (m.kind === 'money') {
    const pieces = m.pair ? m.pair.flatMap((g) => piecesOf({ amount: g.amount })) : piecesOf(m);
    return [
      { key: 'math.plate.model', value: 'MONEY' },
      { key: 'math.plate.coins', value: String(pieces.length) },
      { key: 'math.plate.total', value: reading ? dash : m.pair ? m.pair.map((g) => `$${formatDecimal(withPlaces(g.amount, 2))}`).join(' · ') : moneyText(totalCents(pieces)), on: true },
    ];
  }
  return null;
}

/** Rows for an array, a whole-number line or the blocks (`null`: another model). */
export function valuePlateRows(m: Model, task: Task | null, state: TaskState | null, done: boolean, notation: Notation = DEFAULT_NOTATION): PlateRow[] | null {
  if (m.kind === 'amounts') {
    const facts = storyFacts(m, task, done, 'en');
    // Units still to be counted are not counted here.
    const units = m.bars.reduce((n, b) => n + (b.units ?? 0), 0);
    return [
      { key: 'math.plate.model', value: m.pair ? 'TWO MODELS' : m.type === 'comparison' ? 'COMPARISON' : m.type === 'loose' ? 'TWO AMOUNTS' : 'PART–WHOLE' },
      { key: 'math.plate.bars', value: String(m.bars.length) },
      { key: 'math.plate.units', value: units === 0 ? dash : m.bars.some((b) => b.count === 'ask') || (task && !done) ? '?' : String(units) },
      { key: 'math.plate.toFind', value: facts ? UP(facts.find) : dash, on: true },
    ];
  }
  if (m.kind === 'clock') return clockRows(m, task, state, done, notation);
  if (m.kind === 'timeline') return timelineRows(m, task, state, notation);
  if (m.kind === 'array') {
    const rows = (groups: string, each: string, total: string): PlateRow[] => [
      { key: 'math.plate.model', value: 'ARRAY' },
      { key: 'math.plate.groups', value: groups },
      { key: 'math.plate.each', value: each },
      { key: 'math.plate.total', value: total, on: true },
    ];
    if (task && state) {
      if (task.kind === 'group') {
        const g = state.groups.filter((n) => n > 0);
        const equal = g.length > 0 && g.every((n) => n === g[0]);
        return rows(String(state.groups.length), equal ? String(g[0]) : dash, `${task.total}${looseOf(task, state) ? ` · ${looseOf(task, state)} LEFT` : ''}`);
      }
      if (task.kind === 'arrange') return rows(state.arr ? String(state.arr[0]) : dash, state.arr ? String(state.arr[1]) : dash, done && state.arr ? String(state.arr[0] * state.arr[1]) : dash);
      if (task.kind === 'split-array') {
        const c = parseArrayCut(state.cut);
        return rows(String(task.rows), String(task.cols), done ? String(task.rows * task.cols) : c ? `${c.axis === 'rows' ? 'R' : 'C'}${c.at} | ${dash}` : dash);
      }
      return rows(dash, dash, dash);
    }
    const first = layoutsOf(m)[0]!;
    const f = factOf(first);
    return f ? rows(first.cover?.rows ? '?' : String(f.groups), first.cover?.cols ? '?' : String(f.each), String(f.total)) : rows(dash, dash, String(thingCount(first)));
  }
  if (m.kind === 'numberline' && m.scale === 'whole') {
    const rows = (jumps: string, size: string, end: string): PlateRow[] => [
      { key: 'math.plate.model', value: 'LINE' },
      { key: 'math.plate.jumps', value: jumps },
      { key: 'math.plate.size', value: size },
      { key: 'math.plate.lands', value: end, on: true },
    ];
    if (task && state && task.kind === 'skip-count') return rows(String(state.landings.length), String(task.size), done ? String(task.size * task.count) : (state.landings.at(-1)?.toString() ?? dash));
    if (task) return rows(dash, dash, dash);
    if (!m.jumps) return rows(dash, dash, dash);
    return rows(String(m.jumps.count), String(m.jumps.size), String((m.jumps.from ?? m.from) + m.jumps.size * m.jumps.count));
  }
  if (m.kind === 'blocks' && isPlaceMat(m, task)) {
    const sum = task && state ? liveSum(task, state, done) : m.sum ? { spec: m.sum, view: sumState(m.sum) } : null;
    const n = m.rows ? m.rows[0]! : sum ? sum.spec.a : null;
    const c = sum ? sum.view.mat : task?.kind === 'regroup' && state ? state.mat : n !== null ? standard(n) : matOf(m);
    // A number to read off the mat is not read out here.
    const asked = !!task && !done && task.kind !== 'regroup' && task.kind !== 'work-column';
    const show = (v: number) => (asked ? '?' : String(v));
    const trades = sum ? sum.spec.trades.length : task?.kind === 'regroup' && state ? state.trades : m.trade ? 1 : 0;
    return [
      { key: 'math.plate.model', value: m.look === 'discs' ? 'DISCS' : m.mat ? 'BLOCKS' : 'COLUMN' },
      ...(c.Th > 0 || (sum ? sumPlaces(sum.spec).length > 3 : total(c) >= 1000) ? [{ key: 'math.plate.thousands' as const, value: show(c.Th) }] : []),
      { key: 'math.plate.hundreds', value: show(c.H) },
      { key: 'math.plate.tens', value: show(c.T) },
      { key: 'math.plate.ones', value: show(c.O) },
      { key: 'math.plate.trades', value: String(trades), on: true },
    ];
  }
  if (m.kind === 'blocks') {
    const c = task && state && (task.kind === 'regroup' || task.kind === 'share') ? state.mat : m.copies && !m.combined && !m.left ? standard(m.value ?? 0) : matOf(m);
    const trades = task && state ? String(state.trades) : m.trade ? `${tradeOf(m.trade).take} ${tradeOf(m.trade).from} → ${tradeOf(m.trade).give} ${tradeOf(m.trade).to}` : dash;
    return [
      { key: 'math.plate.model', value: 'BLOCKS' },
      { key: 'math.plate.hundreds', value: String(c.H) },
      { key: 'math.plate.tens', value: String(c.T) },
      { key: 'math.plate.ones', value: String(c.O) },
      { key: 'math.plate.trades', value: trades, on: true },
    ];
  }
  return null;
}

const UP = (s: string) => s.toLocaleUpperCase('en');

/** How a face is read: 12-hour time with its plate, 24-hour time with its inner ring, else the face's own reading. */
const modeOf = (f: ClockFaceSpec): ClockMode => (f.ampm === 'show' ? '12' : f.inner24 ? '24' : 'face');

/** The notation a reading is written in: `H.MM`, `H.MM AM`, `HH:MM`. */
function notationText(mode: ClockMode | 'duration', n: Notation): string {
  if (mode === 'duration') return 'MIN · S';
  if (mode === '24') return `HH${sep24(n)}MM`;
  return `H${sep12(n)}MM${mode === '12' ? (n.clock12 === 'h.mm a.m.' ? ' A.M.' : ' AM') : ''}`;
}

function clockRows(m: Extract<Model, { kind: 'clock' }>, task: Task | null, state: TaskState | null, done: boolean, notation: Notation): PlateRow[] {
  const f = facesOf(m)[0]!;
  const rows = (time: string, hand: string, how: string): PlateRow[] => [
    { key: 'math.plate.model', value: 'CLOCK' },
    { key: 'math.plate.time', value: time, on: true },
    { key: 'math.plate.hand', value: hand },
    { key: 'math.plate.notation', value: how },
  ];
  const text = (t: number, mode: ClockMode) => UP(clockText(t, mode, notation, 'en', true));
  const hands = f.face === 'stopwatch' ? 'S · MIN' : f.lit === 'both' ? 'HOUR · MINUTE' : f.lit ? UP(f.lit) : f.second ? 'H · M · S' : 'H · M';
  if (task && state) {
    if (task.kind === 'set-clock') {
      const mode: ClockMode = task.ampm ? '12' : 'face';
      return rows(text(clockShown(task, state.clock), mode), 'H · M', notationText(mode, notation));
    }
    // A clock to read: its time is the answer.
    const mode: ClockMode | 'duration' = task.kind === 'read-clock' ? (task.form === 'time24' ? '24' : task.form === 'time12' ? '12' : task.form === 'duration' ? 'duration' : 'face') : modeOf(f);
    const time = f.face === 'stopwatch' ? durationText(faceTime(f), ['m', 's'], 'en', true) : text(faceTime(f), mode === 'duration' ? 'face' : mode);
    return rows(done ? UP(time) : '?', hands, notationText(mode, notation));
  }
  if (f.face === 'stopwatch') return rows(UP(durationText(faceTime(f), ['m', 's'], 'en', true)), hands, notationText('duration', notation));
  return rows(text(f.time, modeOf(f)), hands, notationText(modeOf(f), notation));
}

function timelineRows(m: Extract<Model, { kind: 'timeline' }>, task: Task | null, state: TaskState | null, notation: Notation): PlateRow[] {
  const r = rangeOf(m);
  const at = (t: number) => (r.duration ? durationText(t, naturalUnits(t), 'en', true) : UP(clockText(t, m.labels === '24h' ? '24' : '12', notation, 'en', true)));
  const span = (d: number) => (d > 0 ? durationText(d, naturalUnits(d), 'en', true) : dash);
  const rows = (from: string, to: string, jumped: string): PlateRow[] => [
    { key: 'math.plate.model', value: 'TIMELINE' },
    { key: 'math.plate.from', value: from },
    { key: 'math.plate.to', value: to },
    { key: 'math.plate.jumped', value: jumped, on: true },
  ];
  if (task && state && task.kind === 'duration') {
    const s = hopStart(task);
    const end = hopEnd(task, state.hops);
    const moved = state.hops.reduce((a, h) => a + Math.abs(h), 0);
    return rows(s ? at(s.at) : dash, end !== null && state.hops.length ? at(end) : dash, span(moved));
  }
  if (task) return rows(dash, dash, dash);
  const jumps = m.jumps ?? [];
  const from = jumps[0]?.[0] ?? m.marks?.[0]?.at ?? r.from;
  const to = jumps.at(-1)?.[1] ?? (m.marks && m.marks.length > 1 ? m.marks.at(-1)!.at : r.to);
  return rows(at(from), at(to), span(jumps.reduce((a, [x, y]) => a + Math.abs(y - x), 0)));
}

/** The plate's name of an instrument: RULER, TAPE, HEIGHT CHART, METRE RULER, PATH, SCALE, MEASURING CUP, BALANCE. */
function instrumentName(m: Extract<Model, { kind: 'instrument' }>): string {
  const s = partsOf(m)[0]!;
  if (s.type === 'dial') return 'SCALE';
  if (s.type === 'jug') return 'MEASURING CUP';
  if (s.type === 'balance') return 'BALANCE';
  if (s.look === 'height-chart') return 'HEIGHT CHART';
  if (s.look === 'metre-rule') return 'METRE RULER';
  if (s.look === 'path') return 'PATH';
  return s.type === 'ruler' ? 'RULER' : 'TAPE';
}

const grams = (g: number) => weightText(g).toLocaleUpperCase('en');

/**
 * Rows for an instrument (docs/32 §3.7): MODEL · UNIT · NUMBERS EVERY · SMALL PART and where it reads (START · END on a ruler or a
 * tape, NEEDLE on a dial, LEVEL on a jug); a balance LEFT · RIGHT · BEAM. On a check the reading is `?` until done, the small
 * part `—` until the parts are counted; a set-scale shows the child's own value.
 */
/**
 * Rows for a net (docs/39 §3.7): MODEL NET · SOLID · FACES · FOLD · VIEW (TOP, ISO, ISO ↻90 …); completing a net adds
 * PLACED `3 / 5`; a check that asks the name keeps SOLID `?`. `fold` and `turn` are the slider's and the turns' when moved.
 */
export function netPlateRows(m: Model, task: Task | null, state: TaskState | null, done: boolean, fold: number | null, turn: number | null): PlateRow[] | null {
  if (!isNetModel(m)) return null;
  const spec = (task && taskNetSpec(task)) ?? netItems(m)[0];
  const rows: PlateRow[] = [{ key: 'math.plate.model', value: 'NET' }];
  if (!spec) return rows;
  if (m.set && !task) {
    rows.push({ key: 'math.plate.solids', value: String(netItems(m).length), on: true });
    return rows;
  }
  const f = fold ?? foldOf(spec);
  const tr = turn ?? spec.turn;
  const asked = !!task && asksName(task) && !done;
  rows.push({ key: 'math.plate.solid', value: asked ? '?' : solidClass(spec.solid).toLocaleUpperCase('en') });
  rows.push({ key: 'math.plate.faces', value: task?.kind === 'input' && !done ? '?' : String(faceIds(spec.solid).length - (spec.open ? 1 : 0)) });
  if (spec.solid.type !== 'sphere') rows.push({ key: 'math.plate.folding', value: `${Math.round(f * 100)} %`, on: !task });
  const iso = spec.solid.type === 'sphere' || spec.view === 'iso' || (spec.view === 'auto' && autoIso(f) >= 0.5);
  const q = ((tr % 4) + 4) % 4;
  rows.push({ key: 'math.plate.view', value: `${iso ? 'ISO' : 'TOP'}${q ? ` ↻${q * 90}` : ''}` });
  if (task?.kind === 'complete-net' && state) rows.push({ key: 'math.plate.placed', value: `${state.nplaced.length} / ${task.add}`, on: true });
  return rows;
}

export function measurePlateRows(m: Model, task: Task | null, state: TaskState | null, done: boolean): PlateRow[] | null {
  if (!isInstrument(m)) return null;
  const s = (task && instrumentOf(task)) ?? partsOf(m)[0]!;
  const rows: PlateRow[] = [{ key: 'math.plate.model', value: instrumentName(m) }];
  const T = (text: string) => text.toLocaleUpperCase('en');
  if (s.type === 'balance') {
    const right: PanThing[] = task?.kind === 'set-scale' && state ? state.mweights.map((w) => ({ weight: w })) : (s.right ?? []);
    const left = (s.left ?? []).map((x) => (x.item ? T(x.item.replace('-', ' ')) : grams(x.weight!))).join(' + ') || dash;
    const tilt = task?.kind === 'set-scale' && state ? tiltOf(panMass(s.left ?? []), panMass(right)) : beamTilt(s, right);
    rows.push({ key: 'math.plate.left', value: left }, { key: 'math.plate.right', value: right.map((x) => (x.weight !== undefined ? grams(x.weight) : T(x.item!))).join(' + ') || dash }, { key: 'math.plate.beam', value: tilt === 0 ? 'LEVEL' : tilt < 0 ? 'LEFT DOWN' : 'RIGHT DOWN', on: true });
    return rows;
  }
  const sc = scaleOf(s);
  if (!sc) return rows;
  const counting = task?.kind === 'count-intervals' && task.ask === 'part';
  // What the child reads off the instrument stays `?` until done (quantities compared or ordered are given in the task).
  const reading = !!task && !done && (task.kind === 'read-scale' || task.kind === 'input' || task.kind === 'choose');
  const U = (x: string) => (x === 'l' ? 'ℓ' : T(x));
  rows.push({ key: 'math.plate.unit', value: s.sub ? `${U(s.sub.unit)} · ${U(unitOf(s))}` : U(unitOf(s)) });
  rows.push({ key: 'math.plate.every', value: T(stepText(s, sc.major, 'en')) });
  rows.push({ key: 'math.plate.part', value: counting && !done ? dash : T(stepText(s, sc.minor, 'en')) });
  const text = (v: number) => T(instrumentText(s, v, 'en'));
  if (task?.kind === 'set-scale' && state) {
    const key = s.type === 'dial' ? 'math.plate.needle' : s.type === 'jug' ? 'math.plate.level' : task.mode === 'arrow' ? 'math.plate.arrow' : 'math.plate.end';
    rows.push({ key, value: state.mset === null ? dash : text(setValue(task, state)), on: true });
    return rows;
  }
  const r = readingOf(s);
  if (s.type === 'dial' || s.type === 'jug') {
    rows.push({ key: s.type === 'dial' ? 'math.plate.needle' : 'math.plate.level', value: reading ? '?' : r ? text(r.value) : dash, on: true });
    return rows;
  }
  if (r?.a !== undefined && r.b !== undefined) {
    rows.push({ key: 'math.plate.start', value: text(r.a) }, { key: 'math.plate.end', value: reading ? '?' : text(r.value + r.a), on: true });
    return rows;
  }
  rows.push({ key: s.head ? 'math.plate.end' : 'math.plate.arrow', value: reading ? '?' : r ? text(r.value) : dash, on: true });
  return rows;
}

/**
 * Rows for an angle (docs/76 §3.3): MODEL ANGLE · ARMS · TURN · SCALE (the row being read, INNER / OUTER; `—` without a
 * protractor or degrees). A step without degrees writes the turn as SMALLER / RIGHT / GREATER; a check keeps the size `?`
 * until it is done (drawing an angle shows the child's arm, measuring the row the protractor is laid on).
 */
export function anglePlateRows(m: Model, task: Task | null, state: TaskState | null, done: boolean, degrees: boolean): PlateRow[] | null {
  if (!isAngleModel(m)) return null;
  const spec = (task && angleSpecOf(task)) ?? angleItems(m)[0]!;
  const rows: PlateRow[] = [{ key: 'math.plate.model', value: spec.paper ? 'DOT PAPER' : 'ANGLE' }];
  const KIND = { smaller: 'SMALLER', right: 'RIGHT', greater: 'GREATER', straight: 'STRAIGHT', full: 'FULL TURN' } as const;
  const size = (v: number) => (degrees ? `${Math.round(v)}°` : KIND[kindOf(v)]);
  if (spec.paper) {
    rows.push({ key: 'math.plate.arms', value: String(spec.paper.segments.length) });
    if (task?.kind === 'draw-segment' && state) {
      const seg = drawnSegment(task, state);
      rows.push({ key: 'math.plate.line', value: seg ? `(${seg[0].join(',')})–(${seg[1].join(',')})` : dash, on: true });
    }
    return rows;
  }
  rows.push({ key: 'math.plate.arms', value: String(spec.polygon ? spec.polygon.points.length : armsOf(spec).length) });
  let turn = dash;
  if (task?.kind === 'draw-angle' && state) {
    const x = drawnSize(task, state);
    turn = x === null ? dash : `${Math.round(x)}°`;
  } else if (task && !done) turn = '?';
  else {
    const lit = m.pair || m.set ? null : cardAngle(spec);
    if (lit?.size) turn = lit.unknown && !done ? '?' : size(lit.size);
  }
  rows.push({ key: 'math.plate.turn', value: turn, on: true });
  const row = task?.kind === 'measure-angle' && state ? laidRow(task, state) : task?.kind === 'draw-angle' && state?.aprot ? (task.open === 'ccw' ? 'inner' : 'outer') : spec.protractor?.row;
  rows.push({ key: 'math.plate.scale', value: degrees && row ? row.toLocaleUpperCase('en') : dash });
  return rows;
}

/**
 * Rows for unit cubes and tanks (docs/81 §3.5): MODEL CUBES (TANK, DOT PAPER) · VIEW ISO · LAYERS · CUBES, or the UNIT
 * when the edges have one. A check to count keeps the count `?` until it is done; a solid being built shows the child's.
 */
export function cubePlateRows(m: Model, task: Task | null, state: TaskState | null, done: boolean): PlateRow[] | null {
  if (!isCubesModel(m)) return null;
  const s = cubeItems(m)[0]!;
  const several = !!m.pair || !!m.set;
  const rows: PlateRow[] = [
    { key: 'math.plate.model', value: s.tank ? 'TANK' : s.paper || task?.kind === 'draw-iso' ? 'DOT PAPER' : 'CUBES' },
    { key: 'math.plate.view', value: 'ISO' },
  ];
  if (task?.kind === 'build-cubes' && state) {
    rows.push({ key: 'math.plate.layers', value: String(Math.max(0, ...state.cheights)) });
    rows.push({ key: 'math.plate.cubes', value: String(state.cheights.reduce((a, b) => a + b, 0)), on: true });
    return rows;
  }
  if (task?.kind === 'draw-iso' && state) {
    rows.push({ key: 'math.plate.line', value: String(state.isegs.length), on: true });
    return rows;
  }
  if (s.tank || s.unit) {
    rows.push({ key: 'math.plate.unit', value: s.unit === 'm' ? 'm³' : 'cm³', on: true });
    return rows;
  }
  const open = !!task && !done;
  rows.push({ key: 'math.plate.layers', value: several ? dash : open ? '?' : String(layerCount(s)) });
  rows.push({ key: 'math.plate.cubes', value: several ? dash : open ? '?' : String(cubeCount(s) ?? dash), on: true });
  return rows;
}
