/**
 * The check tray's controls for cubes (docs/81 §3.2–3.3). `build-cubes`: the
 * base plan as a grid of finger-sized squares, the front row at the bottom,
 * each saying how high its pile is — a tap adds a cube, or takes one away
 * after "Take away"; one tab stop, arrows move, Enter adds, Backspace takes.
 * `draw-iso`: how many lines are drawn, the last one taken back, Clear.
 */
import { useRef, useState, type KeyboardEvent } from 'react';
import type { Locale } from '../../core/types';
import { t } from '../../../i18n';
import type { Task, TaskOf } from '../schema';
import type { Controller } from '../controller';
import type { TaskState } from '../lib/state';

export const hasCubeControls = (task: Task, phase: string): boolean => phase === 'model' && (task.kind === 'build-cubes' || task.kind === 'draw-iso');

interface ControlProps {
  state: TaskState;
  ctl: Controller;
  locale: Locale;
  locked: boolean;
}

export function CubeControls({ task, ...p }: ControlProps & { task: Task }) {
  if (task.kind === 'build-cubes') return <Plan task={task} {...p} />;
  if (task.kind !== 'draw-iso') return null;
  const n = p.state.isegs.length;
  return (
    <div className="ms-tray__row ms-tray__row--wrap">
      <span className="ms-tray__count">{t(p.locale, 'math.cube.lines', { n })}</span>
      <button type="button" className="ms-btn ms-btn--ghost" disabled={p.locked || n === 0} onClick={() => p.ctl.act({ do: 'iline' })}>
        {t(p.locale, 'math.cube.lastLine')}
      </button>
      <button type="button" className="ms-btn ms-btn--ghost" disabled={p.locked || (n === 0 && !p.state.iend)} onClick={() => p.ctl.act({ do: 'clear' })}>
        {t(p.locale, 'math.tray.clear')}
      </button>
    </div>
  );
}

function Plan({ task, state, ctl, locale, locked }: ControlProps & { task: TaskOf<'build-cubes'> }) {
  const T = (key: Parameters<typeof t>[1], vars?: Record<string, string | number>) => t(locale, key, vars);
  const [cols, rows] = task.base;
  const [at, setAt] = useState<readonly [number, number]>([0, 0]);
  const cells = useRef<Record<string, HTMLButtonElement | null>>({});
  const total = state.cheights.reduce((a, b) => a + b, 0);
  const keys = (e: KeyboardEvent) => {
    const by = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, [number, number]>)[e.key];
    if (by) {
      const next = [Math.min(cols - 1, Math.max(0, at[0] + by[0])), Math.min(rows - 1, Math.max(0, at[1] + by[1]))] as const;
      setAt(next);
      cells.current[next.join()]?.focus({ preventScroll: true });
    } else if (e.key === 'Backspace' || e.key === 'Delete') ctl.act({ do: 'cube', x: at[0], y: at[1], by: -1 });
    else return;
    e.preventDefault();
    e.stopPropagation();
  };
  return (
    <div className="ms-plan" data-keys="own">
      <div>
        <div className="ms-plan__grid" role="group" aria-label={T('math.cube.plan')} style={{ gridTemplateColumns: `repeat(${cols}, minmax(44px, 60px))` }} onKeyDown={keys}>
          {Array.from({ length: rows }, (_, i) => rows - 1 - i).flatMap((y) =>
            Array.from({ length: cols }, (_, x) => {
              const n = state.cheights[y * cols + x]!;
              return (
                <button
                  key={`${x},${y}`}
                  ref={(el) => {
                    cells.current[`${x},${y}`] = el;
                  }}
                  type="button"
                  className="ms-plan__cell"
                  data-cell={`${x},${y}`}
                  data-on={n > 0 || undefined}
                  tabIndex={at[0] === x && at[1] === y ? 0 : -1}
                  aria-label={T('math.cube.pile', { x: x + 1, y: y + 1, n })}
                  disabled={locked}
                  onFocus={() => setAt([x, y])}
                  onClick={() => ctl.act({ do: 'cube', x, y })}
                >
                  {n > 0 ? n : ''}
                </button>
              );
            }),
          )}
        </div>
        <p className="ms-plan__front">{T('math.cube.front')}</p>
      </div>
      <div className="ms-plan__side">
        <span className="ms-tray__count" aria-live="polite">
          {T('math.cube.used', { n: total })}
        </span>
        <button type="button" className="ms-btn ms-btn--ghost" aria-pressed={state.ctake} disabled={locked} onClick={() => ctl.act({ do: 'cubemode' })}>
          {T('math.cube.take')}
        </button>
        <button type="button" className="ms-btn ms-btn--ghost" disabled={locked || total === 0} onClick={() => ctl.act({ do: 'clear' })}>
          {T('math.tray.clear')}
        </button>
      </div>
    </div>
  );
}
