/**
 * The check tray's controls for the column method (`work-column`, docs/96
 * §3.2): a button for each trade the number could need, live when it can be
 * made, and the answer's places with the keypad. Writing a digit moves on to
 * the place on the left; ← and → choose a place, `T` trades there, Backspace
 * rubs out, Enter checks. The place chosen is lit on the mat and in the
 * column. Blocks broken up to a goal (`regroup`) get the same buttons.
 */
import { useEffect, useRef, type KeyboardEvent } from 'react';
import type { Locale } from '../../core/types';
import { t } from '../../../i18n';
import type { PlaceKey, Task, Trade } from '../schema';
import type { Controller } from '../controller';
import type { TaskState } from '../lib/state';
import { canTrade, topPlace, tradeOf } from '../lib/blocks';
import { expOf, tradeDown, UP } from '../lib/sums';
import { answerPlaces, columnCounts, tradeAt, tradeChoices, workSum } from '../lib/sum-tasks';
import { Keypad } from './inputs/boxes';

const LABEL: Record<Trade, Parameters<typeof t>[1]> = {
  'O>T': 'math.tray.tradeOT',
  'T>H': 'math.tray.tradeTH',
  'H>Th': 'math.tray.tradeHTh',
  'Th>H': 'math.tray.breakThH',
  'H>T': 'math.tray.breakHT',
  'T>O': 'math.tray.breakTO',
};

/** `Break 1 ten into 10 ones`; on a phone `1 T → 10 O`, as the heads of its mat are written. */
function TradeName({ trade, locale }: { trade: Trade; locale: Locale }) {
  const { from, to, take, give } = tradeOf(trade);
  const head = (p: PlaceKey) => (locale === 'zh' ? t('zh', `math.blocks.${p}`) : p.toUpperCase());
  const long = t(locale, LABEL[trade]);
  return (
    <>
      <span className="ms-trade__long">{long}</span>
      <span className="ms-trade__short" aria-label={long}>
        {`${take} ${head(from)} → ${give} ${head(to)}`}
      </span>
    </>
  );
}

export const hasSumControls = (task: Task): boolean => task.kind === 'work-column' || (task.kind === 'regroup' && !!task.goal && task.model.kind === 'blocks');

export function SumControls({ task, state, ctl, locale, locked }: { task: Task; state: TaskState; ctl: Controller; locale: Locale; locked: boolean }) {
  const T = (key: Parameters<typeof t>[1], vars?: Record<string, string | number>) => t(locale, key, vars);
  const boxes = useRef<Partial<Record<PlaceKey, HTMLInputElement | null>>>({});
  const typing = useRef(false);
  const sum = workSum(task);
  // The next place takes the caret once a digit is written, however it was written.
  useEffect(() => {
    if (typing.current && !locked) boxes.current[state.wat]?.focus({ preventScroll: true });
  }, [state.wat, locked]);
  if (locked) return null;
  if (!sum) {
    const down = UP.slice(1, expOf(topPlace(task.kind === 'regroup' ? Number(task.value) : 0)) + 1).map((p) => tradeDown(p)!);
    return (
      <div className="ms-tray__row ms-tray__row--wrap">
        {down.map((x) => (
          <button key={x} type="button" className="ms-btn" data-trade={x} disabled={!canTrade(state.mat, x)} onClick={() => ctl.act({ do: 'trade', trade: x })}>
            <TradeName trade={x} locale={locale} />
          </button>
        ))}
        <button type="button" className="ms-btn ms-btn--ghost" disabled={state.trades === 0} onClick={() => ctl.act({ do: 'clear' })}>
          {T('math.tray.again')}
        </button>
      </div>
    );
  }
  const held = columnCounts(sum, state.wtrades);
  const places = answerPlaces(sum);
  const at = state.wat;
  const go = (step: 1 | -1) => {
    const p = places[expOf(at) + step];
    if (!p) return;
    ctl.act({ do: 'wat', place: p });
    boxes.current[p]?.focus({ preventScroll: true });
  };
  const back = () => {
    if (state.wdigits[at]) ctl.act({ do: 'wdigit', place: at, value: '' });
    else go(-1);
  };
  const press = (key: string) => {
    if (key === 'back') back();
    else ctl.act({ do: 'wdigit', place: at, value: key });
  };
  const trade = () => {
    const x = tradeAt(sum, state.wtrades, at);
    if (x) ctl.act({ do: 'wtrade', trade: x });
  };
  const keys = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace' || e.key === 'Delete') back();
    else if (e.key === 'ArrowLeft') go(1);
    else if (e.key === 'ArrowRight') go(-1);
    else if (e.key === 't' || e.key === 'T') trade();
    else return;
    e.preventDefault();
  };
  return (
    <div className="ms-input ms-input--sum" data-keys="own">
      <div className="ms-tray__row ms-tray__row--wrap">
        {tradeChoices(sum).map((x) => (
          <button key={x} type="button" className="ms-btn" data-trade={x} disabled={!canTrade(held, x)} aria-keyshortcuts={tradeAt(sum, state.wtrades, at) === x ? 'T' : undefined} onClick={() => ctl.act({ do: 'wtrade', trade: x })}>
            <TradeName trade={x} locale={locale} />
            {tradeAt(sum, state.wtrades, at) === x && <kbd>T</kbd>}
          </button>
        ))}
      </div>
      <div className="ms-sumboxes" role="group" aria-label={T('math.sum.answer')} onFocus={() => (typing.current = true)} onBlur={() => (typing.current = false)}>
        <span className="ms-input__eq">
          {sum.a} {sum.op} {sum.b} =
        </span>
        {[...places].reverse().map((p) => (
          <input
            key={p}
            ref={(el) => {
              boxes.current[p] = el;
            }}
            className="ms-box ms-box--digit"
            data-place={p}
            data-active={at === p || undefined}
            inputMode="none"
            autoComplete="off"
            tabIndex={at === p ? 0 : -1}
            aria-label={T('math.sum.box', { place: T(`math.pv.${p}`) })}
            value={state.wdigits[p] ?? ''}
            onKeyDown={keys}
            onFocus={() => at !== p && ctl.act({ do: 'wat', place: p })}
            onChange={(e) => {
              const d = e.currentTarget.value.replace(/\D/g, '').slice(-1);
              if (d) ctl.act({ do: 'wdigit', place: p, value: d });
            }}
          />
        ))}
        <button type="button" className="ms-btn ms-btn--ghost" disabled={state.wtrades.length === 0 && Object.keys(state.wdigits).length === 0} onClick={() => ctl.act({ do: 'clear' })}>
          {T('math.tray.again')}
        </button>
      </div>
      <Keypad press={press} locked={locked} locale={locale} />
    </div>
  );
}
