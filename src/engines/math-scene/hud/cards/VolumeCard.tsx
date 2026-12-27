/**
 * The VOLUME card (docs/81 §3.5): length, breadth and height of the solid on
 * show, the depth of the water in a tank, the layers, the volume. On a check
 * only what the task gives (the lengths written on the drawing); what it asks
 * is `?` until it is done; a solid being built says how many cubes are used,
 * a drawing on dot paper the size to draw.
 */
import type { Locale } from '../../../core/types';
import { t } from '../../../../i18n';
import type { Model, Task } from '../../schema';
import { inputSpecOf, type TaskState } from '../../lib/state';
import { cellsOf, cubeCount, cuboidOf, layerCount, volumeOf, waterDepth } from '../../lib/cubes';
import { answerToken, cubicOf, lengthText, num } from '../../lib/cube-description';
import { cubeItems, isCubesModel } from '../../lib/volume-kind';
import { plainText } from '../../../../lib/rich-text';
import { unitText } from '../../lib/value';
import { CardRows, type CardRow } from './CardRows';

export function VolumeCard({ model, task, state, done, locale }: { model: Model | null; task: Task | null; state: TaskState | null; done: boolean; locale: Locale }) {
  const rows: CardRow[] = [];
  const single = model && isCubesModel(model) && !model.pair && !model.set ? cubeItems(model)[0]! : null;
  if (task?.kind === 'build-cubes' && state) {
    rows.push({ key: 'math.plate.cubes', value: String(state.cheights.reduce((a, b) => a + b, 0)), big: true, tone: 'signal' });
    rows.push({ key: 'math.plate.layers', value: String(Math.max(0, ...state.cheights)) });
  } else if (task?.kind === 'draw-iso') {
    (['l', 'b', 'h'] as const).forEach((k, i) => rows.push({ key: `math.cube.${k}`, value: String(task.solid[i]) }));
  } else if (single && !single.flat) {
    const spec = task ? inputSpecOf(task) : null;
    const box = single.tank?.size ?? single.size ?? (single.cells ? cuboidOf(cellsOf(single)!) : null);
    const L = (n: number) => lengthText(n, single.unit);
    // The volume first: worked out on a beat, the answer once a check is done.
    const water = waterDepth(single);
    const cubic = cubicOf(single);
    const amount = single.tank ? (water === null ? null : single.tank.size[0] * single.tank.size[1] * water) : (cubeCount(single) ?? (box ? volumeOf(box) : null));
    if (task) rows.push({ key: 'math.card.volume', value: done && spec ? plainText(answerToken(spec), locale) : '?', big: true });
    else if (amount) rows.push({ key: 'math.card.volume', value: cubic ? `${num(amount)} ${unitText(cubic, locale)}` : num(amount), big: true, tone: single.tank ? 'signal' : undefined });
    // A check names the lengths only when the drawing writes them.
    if (box && (!task || single.dims)) (['l', 'b', 'h'] as const).forEach((k, i) => rows.push({ key: `math.cube.${k}`, value: L(k === 'h' && !single.tank ? (single.size ? layerCount(single) : box[2]) : box[i]!) }));
    if (single.tank && water !== null && (!task || single.dims)) rows.push({ key: 'math.cube.water', value: typeof single.tank.water === 'string' && task && !done ? single.tank.water : L(water), tone: 'signal' });
    if (!single.tank && !task) rows.push({ key: 'math.plate.layers', value: String(layerCount(single)) });
  }
  if (rows.length === 0)
    return (
      <div className="ms-card-body">
        <p className="ms-card-body__empty">{t(locale, 'math.cube.none')}</p>
      </div>
    );
  return <CardRows rows={rows} />;
}
