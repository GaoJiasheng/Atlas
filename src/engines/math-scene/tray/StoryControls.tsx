/**
 * The check tray's controls for a drawing to fill in (`label-model`,
 * docs/97 §3.3): the cards, the one in hand lit. Take a card, then a place
 * on the drawing; the next card is in hand at once. A card already placed
 * comes back when it is tapped, here or on the drawing.
 */
import type { Locale } from '../../core/types';
import { t, tx } from '../../../i18n';
import type { Task } from '../schema';
import type { Controller } from '../controller';
import type { TaskState } from '../lib/state';
import { isAmounts } from '../lib/amounts';
import { labelCards } from '../lib/story-tasks';

export function StoryControls({ task, state, ctl, locale, locked }: { task: Task; state: TaskState; ctl: Controller; locale: Locale; locked: boolean }) {
  if (task.kind !== 'label-model') return null;
  const m = task.model;
  const text = (card: string) => (card.startsWith('@') && isAmounts(m) ? tx(m.bars.find((b) => `@${b.id}` === card)?.label ?? { en: '', zh: '' }, locale) : card);
  const placed = Object.values(state.lplaced);
  return (
    <div className="ms-cards" role="group" aria-label={t(locale, 'math.story.cards')}>
      {labelCards(task).map((card) => (
        <button key={card} type="button" className="ms-storycard" data-card={card} data-placed={placed.includes(card) || undefined} aria-pressed={state.lheld === card} disabled={locked} onClick={() => ctl.act({ do: 'hold', card })}>
          {text(card)}
        </button>
      ))}
      <button type="button" className="ms-btn ms-btn--ghost" disabled={locked || placed.length === 0} onClick={() => ctl.act({ do: 'clear' })}>
        {t(locale, 'math.tray.again')}
      </button>
      <p className="ms-tray__note">{t(locale, state.lheld ? 'math.story.put' : 'math.story.full', { card: state.lheld ? text(state.lheld) : '' })}</p>
    </div>
  );
}
