/**
 * The top-right card by the model on show (docs/19 §3.0 G3): FRACTION for
 * the fraction models, AREA · PERIMETER for the grid, PRODUCT for the array
 * and the whole-number line, PLACE VALUE for the blocks, TIME for the clock
 * and the timeline (and for any check written as a time or a duration),
 * DECIMAL for the hundred grid, the decimal chart and line, money and any
 * check on decimals (docs/29 X4), MEASURE for an instrument and any check
 * on quantities in units (docs/32 §3.7). The
 * registry is by model kind, so a new model names its card here. Every card
 * keeps the rule: on a check it never says the answer first.
 */
import type { Locale } from '../../../core/types';
import type { UiKey } from '../../../../i18n';
import type { Beat, GridModelSpec, Model, Task } from '../../schema';
import type { TaskState } from '../../lib/state';
import { inputSpecOf } from '../../lib/state';
import { isTimeForm } from '../../lib/forms';
import type { Frac } from '../../lib/fraction';
import { FractionCard } from './FractionCard';
import { AreaCard } from './AreaCard';
import { ProductCard } from './ProductCard';
import { PlaceValueCard } from './PlaceValueCard';
import { TimeCard, type TimeShown } from './TimeCard';
import { DecimalCard } from './DecimalCard';
import { isDecimalTask } from '../../lib/decimal-tasks';
import { MeasureCard } from './MeasureCard';
import { isMeasureTask } from '../../lib/measure-kind';
import { SolidCard } from './SolidCard';
import { isNetTask } from '../../lib/net-tasks';
import { AngleCard } from './AngleCard';
import { isAngleTask } from '../../lib/angle-tasks';
import { VolumeCard } from './VolumeCard';
import { ModelCard } from './ModelCard';
import { isStoryTask } from '../../lib/story-tasks';
import { isVolumeTask } from '../../lib/volume-kind';
import { AverageCard, ChartCard } from './ChartCard';

import { SymmetryCard } from './SymmetryCard';
import { isSymmetryModel, isSymmetryTask } from '../../lib/symmetry-tasks';

export type CardKind = 'fraction' | 'area' | 'product' | 'placeValue' | 'time' | 'decimal' | 'measure' | 'solid' | 'chart' | 'average' | 'symmetry' | 'angle' | 'volume' | 'model';

/** Card by model kind (the time lesson's `clock` and `timeline` show the TIME card). */
export const CARD_BY_MODEL: Record<string, CardKind> = {
  bar: 'fraction',
  circle: 'fraction',
  numberline: 'fraction',
  wall: 'fraction',
  barmodel: 'fraction',
  grid: 'area',
  array: 'product',
  blocks: 'placeValue',
  clock: 'time',
  timeline: 'time',
  'decimal-grid': 'decimal',
  'place-value': 'decimal',
  money: 'decimal',
  instrument: 'measure',
  net: 'solid',
  angle: 'angle',
  chart: 'chart',
  cubes: 'volume',
  amounts: 'model',
};

export const CARD_TITLE: Record<CardKind, UiKey> = {
  fraction: 'math.card.title',
  area: 'math.card.area',
  product: 'math.card.product',
  placeValue: 'math.card.placeValue',
  time: 'math.card.timeTitle',
  decimal: 'math.card.decimal',
  measure: 'math.card.measure',
  solid: 'math.card.solid',
  angle: 'math.card.angle',
  chart: 'math.card.chart',
  average: 'math.card.average',
  symmetry: 'math.card.symmetry',
  volume: 'math.card.volume',
  model: 'math.plate.model',
};

/** The card for a model (and the check on show: a time or a duration written is the TIME card's). */
export function cardKindOf(model: Model | null, task: Task | null, fallback: CardKind): CardKind {
  if (task && isVolumeTask(task)) return 'volume';
  if (task && isStoryTask(task)) return 'model';
  const spec = task ? inputSpecOf(task) : null;
  if (spec && (isTimeForm(spec.form) || spec.span || spec.convert)) return 'time';
  if (task && isNetTask(task)) return 'solid';
  if (task && isAngleTask(task)) return 'angle';
  if ((task && isSymmetryTask(task)) || (model && isSymmetryModel(model))) return 'symmetry';
  if (task && isMeasureTask(task)) return 'measure';
  if (task && isDecimalTask(task)) return 'decimal';
  if (!model) return fallback;
  if (model.kind === 'numberline' && model.scale === 'whole') return 'product';
  if (model.kind === 'numberline' && model.scale === 'decimal') return 'decimal';
  return CARD_BY_MODEL[model.kind] ?? fallback;
}

export interface CardProps {
  kind: CardKind;
  /** The model on show (a beat's, a check's, the specimen's). */
  model: Model | null;
  beat: Beat | null;
  task: Task | null;
  state: TaskState | null;
  done: boolean;
  /** FRACTION: the beat's fraction, the pair it compares, the expanded names. */
  fixed: Frac | null;
  pair: { a: Frac; b: Frac; open: boolean } | null;
  /** TIME: what a beat's (or the specimen's) clock or timeline shows. */
  time?: TimeShown | null;
  expanded: boolean;
  /** SOLID: the fold on show (the slider's), `null`: the beat's own. */
  netFold?: number | null;
  /** ANGLE: the step writes sizes in degrees (`false`: right angles only, docs/76 §1.1). */
  degrees?: boolean;
  locale: Locale;
}

export function Card(p: CardProps) {
  switch (p.kind) {
    case 'area':
      return <AreaCard model={p.model?.kind === 'grid' ? (p.model as GridModelSpec) : null} task={p.task} state={p.state} done={p.done} locale={p.locale} />;
    case 'product':
      return <ProductCard model={p.model} task={p.task} state={p.state} done={p.done} locale={p.locale} />;
    case 'placeValue':
      return <PlaceValueCard model={p.model?.kind === 'blocks' ? p.model : null} task={p.task} state={p.state} done={p.done} locale={p.locale} />;
    case 'time':
      return <TimeCard task={p.task} state={p.state} done={p.done} time={p.time} locale={p.locale} />;
    case 'measure':
      return <MeasureCard model={p.model} task={p.task} state={p.state} done={p.done} locale={p.locale} />;
    case 'symmetry':
      return <SymmetryCard model={p.model} task={p.task} state={p.state} locale={p.locale} />;
    case 'solid':
      return <SolidCard model={p.model} task={p.task} state={p.state} done={p.done} fold={p.netFold ?? null} locale={p.locale} />;
    case 'angle':
      return <AngleCard model={p.model} task={p.task} state={p.state} done={p.done} degrees={p.degrees ?? true} locale={p.locale} />;
    case 'volume':
      return <VolumeCard model={p.model} task={p.task} state={p.state} done={p.done} locale={p.locale} />;
    case 'model':
      return <ModelCard model={p.model?.kind === 'amounts' ? p.model : null} task={p.task} done={p.done} locale={p.locale} />;
    case 'chart':
      return <ChartCard model={p.model} task={p.task} state={p.state} done={p.done} locale={p.locale} />;
    case 'average':
      return <AverageCard model={p.model} task={p.task} state={p.state} done={p.done} locale={p.locale} />;
    case 'decimal':
      return <DecimalCard model={p.model} beat={p.beat} task={p.task} state={p.state} done={p.done} expanded={p.expanded} locale={p.locale} />;
    default:
      return <FractionCard task={p.task} state={p.state} done={p.done} fixed={p.fixed} pair={p.pair} expanded={p.expanded} locale={p.locale} />;
  }
}
