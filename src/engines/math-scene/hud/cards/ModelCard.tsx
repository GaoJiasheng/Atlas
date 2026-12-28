/**
 * The MODEL card (docs/97 §3.4): what is to be found, and how it comes from
 * the numbers known (`LONGER − SHORTER`). On a check the relation is `?`
 * until it is done, and what is asked too where that is the question.
 */
import type { Locale } from '../../../core/types';
import { t } from '../../../../i18n';
import type { AmountsModelSpec, Task } from '../../schema';
import { amountsOf, askedOf, workOf, type Amount } from '../../lib/amounts';
import { amountName } from '../../lib/amount-description';
import { storyAnswer } from '../../lib/story-tasks';
import { CardRows, type CardRow } from './CardRows';

/** The amount asked for: a `?`, or on a beat the number found last. */
function targetOf(m: AmountsModelSpec, task: Task | null): Amount | null {
  if (task) return askedOf(m, storyAnswer(task) ?? undefined);
  const found = amountsOf(m).filter((a) => a.show === 'found');
  return askedOf(m) ?? found.at(-1) ?? null;
}

export function storyFacts(m: AmountsModelSpec, task: Task | null, done: boolean, locale: Locale): { find: string; relation: string } | null {
  if (m.pair) return null;
  const a = targetOf(m, task);
  if (task && !done) return { find: a && task.kind === 'input' ? amountName(m, a, locale) : '?', relation: '?' };
  if (!a) return null;
  const work = workOf(m, a.id) ?? [];
  return { find: amountName(m, a, locale), relation: work.map((s) => t(locale, `math.rel.${s.rel}`)).join(' → ') || '—' };
}

export function ModelCard({ model, task, done, locale }: { model: AmountsModelSpec | null; task: Task | null; done: boolean; locale: Locale }) {
  const facts = model ? storyFacts(model, task, done, locale) : null;
  if (!facts)
    return (
      <div className="ms-card-body">
        <p className="ms-card-body__empty">{t(locale, 'math.amount.none')}</p>
      </div>
    );
  const rows: CardRow[] = [
    { key: 'math.plate.toFind', value: facts.find },
    { key: 'math.card.how', value: facts.relation },
  ];
  return <CardRows rows={rows} />;
}
