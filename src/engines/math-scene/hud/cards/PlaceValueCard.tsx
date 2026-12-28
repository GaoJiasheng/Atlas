/**
 * The PLACE VALUE card (docs/19 §3.0 G3): three cells — hundreds, tens, ones,
 * and thousands before them once a number has any — with how many blocks each place holds (12 tens is written 12: it is still
 * to be traded), their names, and the number they make, in words. A × beat
 * names the rows (`26 × 3`), a ÷ beat the share and what each plate has. On a
 * check the number is not given first: the cells are the child's blocks, the
 * number waits until the check is done. A sum (docs/96) names itself; its answer
 * follows once every digit is written.
 */
import type { Locale } from '../../../core/types';
import { t } from '../../../../i18n';
import { renderRich } from '../../../../lib/rich-text';
import type { BlocksModelSpec, PlaceKey, Task } from '../../schema';
import type { TaskState } from '../../lib/state';
import { countList, counts, matOf, standard, total, type Counts } from '../../lib/blocks';
import { DOWN, sumPlaces, sumResult, sumState } from '../../lib/sums';
import { isPlaceMat, liveSum } from '../../lib/sum-tasks';
import { placeValueWords, wholeWords } from '../../lib/words';
import { workingLines } from '../../lib/working';

const UP = (s: string) => s.toLocaleUpperCase('en');
const PLACES: PlaceKey[] = ['H', 'T', 'O'];

function Cells({ c, lit, thousands, asked }: { c: Counts; asked?: boolean; lit?: PlaceKey | null; thousands: boolean }) {
  return (
    <div className="ms-pv" role="presentation" data-cells={thousands ? 4 : undefined}>
      {(thousands ? DOWN : PLACES).map((p) => (
        <div key={p} className="ms-pv__cell" data-lit={lit === p || undefined}>
          <span className="ms-pv__digit">{asked ? '?' : c[p]}</span>
          <span className="ms-pv__name">
            <b>{UP(t('en', `math.blocks.${p}`))}</b> {t('zh', `math.blocks.${p}`)}
          </span>
        </div>
      ))}
    </div>
  );
}

/** What the beat's blocks make (`null`: plates, the number is in the share). */
function beatNumber(m: BlocksModelSpec): number | null {
  if (m.plates) return null;
  if (m.copies && !m.combined && !m.left) return (m.value ?? 0) * m.copies;
  return total(matOf(m));
}

export function PlaceValueCard({ model, task, state, done, locale }: { model: BlocksModelSpec | null; task: Task | null; state: TaskState | null; done: boolean; locale: Locale }) {
  if (!model) {
    return (
      <div className="ms-card-body">
        <p className="ms-card-body__empty">{t(locale, task ? 'math.card.empty' : 'math.card.blocksNone')}</p>
      </div>
    );
  }
  const live = task && state && (task.kind === 'regroup' || task.kind === 'share');
  const working = task && state ? liveSum(task, state, done) : null;
  const sum = model.sum ? { spec: working?.spec ?? model.sum, view: working?.view ?? sumState(model.sum) } : null;
  const c: Counts = sum ? sum.view.mat : model.rows ? standard(model.rows[0]!) : live ? state.mat : model.copies && !model.combined && !model.left ? standard(model.value ?? 0) : matOf(model);
  const lines: { key: Parameters<typeof t>[1]; value: string }[] = [];
  // A question about the mat does not give its number: a number to read or to write is what is asked.
  const mat = isPlaceMat(model, task);
  const asked = mat && !!task && !live && !working && !done;
  if (sum && !asked) {
    const all = sum.view.complete || done;
    lines.push({ key: 'math.card.fact', value: `${sum.spec.a} ${sum.spec.op} ${sum.spec.b}${all ? ` = ${sumResult(sum.spec)}` : ''}` });
  } else if (model.rows && !task) {
    lines.push({ key: 'math.card.number', value: model.rows.join(' · ') });
  } else if (task && state) {
    if (task.kind === 'share') lines.push({ key: 'math.card.fact', value: `${task.value} ÷ ${task.k}` });
    const line = workingLines(task, state, locale, done).at(-1);
    if (line && !(task.kind === 'share' && !done)) lines.push({ key: 'math.card.fact', value: line });
    if (task.kind === 'share' && !done) {
      const d = state.dealt;
      lines.push({ key: 'math.card.eachPlate', value: d.H + d.T + d.O > 0 ? placeValueWords(d.H ? [d.O, d.T, d.H] : [d.O, d.T], locale) : '—' });
    }
    if (done && task.kind === 'regroup') lines.push({ key: 'math.card.number', value: `${total(state.mat)} · ${wholeWords(total(state.mat), locale)}` });
  } else {
    if (model.copies) lines.push({ key: 'math.card.fact', value: `${model.value ?? 0} × ${model.copies}${model.combined || model.left ? '' : ` = ${(model.value ?? 0) * model.copies}`}` });
    if (model.plates) {
      lines.push({ key: 'math.card.fact', value: `${model.value ?? total(c)} ÷ ${model.plates}` });
      const d = counts(model.dealt);
      if (d.H + d.T + d.O > 0) lines.push({ key: 'math.card.eachPlate', value: placeValueWords(d.H ? [d.O, d.T, d.H] : [d.O, d.T], locale) });
    }
    const n = beatNumber(model);
    if (n !== null) lines.push({ key: 'math.card.number', value: `${n} · ${wholeWords(n, locale)}` });
  }
  return (
    <div className="ms-card-body ms-card-body--grid">
      <Cells c={c} lit={sum ? sum.view.at : (model.focus ?? null)} asked={asked} thousands={mat && (c.Th > 0 || (sum ? sumPlaces(sum.spec).length > 3 : (task?.kind === 'regroup' ? Number(task.value) : (model.value ?? total(c))) >= 1000))} />
      <dl className="ms-areacard">
        {lines.map((r, i) => (
          <div key={i} className="ms-areacard__row">
            <dt>
              <b>{UP(t('en', r.key))}</b> {t('zh', r.key)}
            </dt>
            <dd>{renderRich(r.value, locale, { line: true })}</dd>
          </div>
        ))}
      </dl>
      <p className="ms-card-body__words">{asked ? '' : placeValueWords(mat ? countList(c) : [c.O, c.T, c.H], locale)}</p>
    </div>
  );
}
