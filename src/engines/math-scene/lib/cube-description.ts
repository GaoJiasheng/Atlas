/**
 * Words and lines about cubes and tanks (docs/81 §3.5): what a screen reader
 * hears, the number sentence under a check, the answer written out, the mono
 * labels of the child's moves ("your attempts"). On a check nothing gives the
 * answer first. Pure.
 */
import type { Locale } from '../../core/types';
import { t } from '../../../i18n';
import type { CubesSpec, InputSpec, Task } from '../schema';
import { cellsOf, cuboidOf, layerCount, volumeOf, waterDepth, type Cell } from './cubes';
import { pileCells, volContextOf } from './cube-tasks';
import { lengthsOf } from './diagnose/volume';
import { formatDecimal } from './decimal';
import { answerValues, readWritten } from './forms';
import { inputSpecOf, type TaskState } from './state';
import { decimalOf, isFracValue, isUnit, PAIR, qtyToken, unitText, type Unit } from './value';

/** A number without a trailing `.0`. */
export const num = (n: number): string => String(Math.round(n * 1000) / 1000);

/** One edge's length, with the drawing's unit when it has one. */
export const lengthText = (n: number, unit: CubesSpec['unit']): string => (unit ? `${num(n)} ${unit}` : num(n));

/** The cubic unit of a drawing (`null`: plain cubes). */
export const cubicOf = (s: CubesSpec): Unit | null => (s.unit === 'cm' ? 'cm3' : s.unit === 'm' ? 'm3' : null);

/** The cubes in each layer, from the ground: `6, 4`. */
function layersText(cells: readonly Cell[]): string {
  const out: number[] = [];
  for (const c of cells) out[c[2]] = (out[c[2]] ?? 0) + 1;
  return out.join(', ');
}

/** What a drawing shows. */
export function describeCubes(s: CubesSpec, locale: Locale): string {
  const L = (n: number) => lengthText(n, s.unit);
  if (s.flat) return t(locale, 'math.cube.flatDesc', { a: L(s.flat[0]), b: L(s.flat[1]) });
  if (s.tank) {
    const [l, b, h] = s.tank.size;
    const w = waterDepth(s);
    return `${t(locale, 'math.cube.tankDesc', { l: L(l), b: L(b), h: L(h) })}${w ? ` ${t(locale, 'math.cube.waterDesc', { w: L(w) })}` : ''}`;
  }
  const cells = cellsOf(s);
  if (!cells) return '';
  if (s.paper && s.size) return `${t(locale, 'math.cube.paperDesc', { l: s.size[0], b: s.size[1], h: s.size[2] })}${s.hidden === 'solid' ? ` ${t(locale, 'math.cube.hiddenDesc')}` : ''}`;
  const box = cuboidOf(cells);
  if (!box) return t(locale, 'math.cube.pileDesc', { n: layerCount(s), layers: layersText(cells) });
  return t(locale, 'math.cube.cuboidDesc', { l: L(box[0]), b: L(box[1]), h: L(box[2]) });
}

/** The mono caption of a cube task's state ("your attempts", the undo log). */
export function cubeActionLabel(task: Task, s: TaskState): string {
  if (task.kind === 'build-cubes') return `CUBES ${s.cheights.reduce((a, b) => a + b, 0)}`;
  return task.kind === 'draw-iso' ? `LINES ${s.isegs.length}` : '';
}

/** What the child wrote, as a token (`null` while a box is empty). */
export function volumeWritten(spec: InputSpec, input: Readonly<Record<string, string>>): string | null {
  if (spec.form === 'compound') {
    const w = readWritten(spec, input)?.[0];
    if (!w || w.kind !== 'cmp') return null;
    const { big, small } = PAIR[w.pair];
    return w.small ? `{u:${w.big} ${big} ${w.small} ${small}}` : `{u:${w.big} ${big}}`;
  }
  const raw = spec.form === 'decimal' ? input.x : input.w;
  if (!raw) return null;
  const unit = spec.form === 'measure' ? input.u : spec.unit;
  return isUnit(unit) ? `{u:${raw} ${unit}}` : raw;
}

/** The right answer as a token. */
export function answerToken(spec: InputSpec): string {
  const a = answerValues(spec)[0];
  if (!a) return '';
  if (!isFracValue(a) && (a.kind === 'cmp' || a.kind === 'meas')) return qtyToken(a);
  const d = decimalOf(a);
  const text = d ? formatDecimal(d) : '';
  return isUnit(spec.unit) ? `{u:${text} ${spec.unit}}` : text;
}

/** The answer written out ("The answer:" after Show me). */
export function volumeAnswerText(spec: InputSpec): string {
  const ans = answerToken(spec);
  return spec.vol?.from ? `{u:${spec.vol.from}} = ${ans}` : ans;
}

/** How the answer is worked out: `8 × 5 × 3 = {u:120 cm3}`, `40 × 20 × 15 = {u:12000 cm3} = {u:12 l}`. */
function workedLine(task: Task, spec: InputSpec): string {
  const ans = answerToken(spec);
  const ctx = volContextOf(task, spec);
  if (!ctx || ctx.ask === 'convert') return volumeAnswerText(spec);
  const box = ctx.ask === 'count' && ctx.cells ? cuboidOf(ctx.cells) : null;
  const sides = box ?? (ctx.ask === 'count' && ctx.cells ? null : lengthsOf(ctx));
  if (!sides) return ans;
  const product = sides.map(num).join(' × ');
  // Litres, or ℓ and ml: through cm³.
  const litres = spec.unit === 'l' || spec.unit === 'ml' || spec.form === 'compound';
  return litres ? `${product} = {u:${num(volumeOf([sides[0], sides[1], sides[2]]))} cm3} = ${ans}` : `${product} = ${ans}`;
}

/** The line under a volume check: what the child has built or written; the sum worked out once it is done. */
export function volumeLines(task: Task, state: TaskState, locale: Locale, done: boolean): string[] {
  if (task.kind === 'build-cubes') {
    const cells = pileCells(task, state.cheights);
    const box = cuboidOf(cells);
    if (done && box) return [`${box.join(' × ')} = ${cells.length}`];
    return [t(locale, 'math.cube.used', { n: cells.length })];
  }
  const spec = inputSpecOf(task);
  if (!spec) return [];
  if (done) return [workedLine(task, spec)];
  const mine = volumeWritten(spec, state.input);
  if (spec.vol?.from) return [`{u:${spec.vol.from}} = ${mine ?? `? ${isUnit(spec.unit) ? unitText(spec.unit, 'en') : ''}`.trim()}`];
  return mine ? [mine] : [];
}
