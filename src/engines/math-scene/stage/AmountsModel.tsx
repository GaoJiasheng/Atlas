/**
 * The word problems' bar model (docs/97 §3.1, §3.3): one bar and its parts,
 * two bars compared from one line on the left, equal units; one drawing or
 * two at one scale, with the four questions beside them when a beat lists
 * them. Known numbers are printed, `?` is what is asked, a number found
 * stands in a dashed frame. Filling a drawing in (`label-model`), the places
 * are buttons (tap, or Tab and Enter) for the card in hand.
 */
import type { KeyboardEvent } from 'react';
import type { Locale } from '../../core/types';
import { t, tx } from '../../../i18n';
import type { AmountPicture, AmountsModelSpec, Task } from '../schema';
import type { Action, TaskState } from '../lib/state';
import { describeAmounts } from '../lib/amount-description';
import { labelPlaces, shownAmounts } from '../lib/story-tasks';
import { layoutAmounts, ownScale, textWidth, type LayoutOptions, type Picture } from './amounts-layout';
import type { Rect } from './layout';

export interface AmountsModelProps {
  model: AmountsModelSpec;
  box: Rect;
  locale: Locale;
  label: string;
  mini?: boolean;
  task?: Task | null;
  state?: TaskState | null;
  done?: boolean;
  editable?: boolean;
  act?(a: Action): void;
  /** "Show me": the cards in their places. */
  ghost?: boolean;
}

const QUESTIONS = ['math.story.q1', 'math.story.q2', 'math.story.q3', 'math.story.q4'] as const;
const LINE = 26;

export function AmountsModel(p: AmountsModelProps) {
  const { box, locale, mini } = p;
  const filling = p.task?.kind === 'label-model' && !!p.state && p.state.phase === 0 && !p.done;
  const model = p.task ? shownAmounts(p.task, p.model, !!p.done) : p.model;
  const o: LayoutOptions = { mini, slots: filling, nameSlots: filling && p.task?.kind === 'label-model' && p.task.names, text: (x) => tx(x, locale) };
  const pictures: AmountPicture[] = model.pair ? [model, model.pair] : [model];

  /* the four questions: beside the drawing, or under it */
  const asksW = model.asks ? Math.max(...QUESTIONS.map((q) => textWidth(t(locale, q), 14))) + 34 : 0;
  const beside = model.asks && box.w - asksW > 420;
  const area: Rect = !model.asks ? box : beside ? { ...box, w: box.w - asksW - 24 } : { ...box, h: box.h - 4 * LINE - 14 };
  const across = pictures.length > 1 && area.w >= 640;
  const gap = mini ? 12 : 36;
  const boxes: Rect[] = pictures.length === 1 ? [area] : pictures.map((_, i) => (across ? { ...area, x: area.x + i * ((area.w + gap) / 2), w: (area.w - gap) / 2 } : { ...area, y: area.y + i * ((area.h + gap) / 2), h: (area.h - gap) / 2 }));
  const scale = Math.min(...pictures.map((x, i) => ownScale(x, boxes[i]!, o)));
  const drawn = pictures.map((x, i) => layoutAmounts(x, boxes[i]!, { ...o, scale: pictures.length > 1 ? scale : undefined }));
  const listY = beside ? area.y + area.h / 2 - 1.5 * LINE : Math.min(area.y + area.h, area.y + (area.h + drawn[0]!.size.h) / 2) + 14 + LINE / 2;
  // The bars slide to their places: whoever writes under the drawing (the number sentence) reads where it will end.
  const foot = Math.max(...drawn.map((d) => d.foot), drawn.length > 1 && across ? area.y + area.h * 0.82 : 0, model.asks ? listY + (QUESTIONS.length - 1) * LINE + 6 : 0);
  return (
    <g className="ms-amounts" data-foot={mini ? undefined : Math.round(foot)} role={filling ? 'group' : mini ? undefined : 'img'} aria-label={mini ? undefined : `${p.label} ${filling ? '' : describeAmounts(model, locale)}`.trim()} data-mini={mini || undefined}>
      {drawn.map((d, i) => (
        <PictureView key={i} d={d} off={pictures[i]!.off} filling={filling} {...p} />
      ))}
      {drawn.length > 1 && !mini && (across ? <line className="ms-amounts__rule" x1={area.x + area.w / 2} x2={area.x + area.w / 2} y1={area.y + area.h * 0.18} y2={area.y + area.h * 0.82} /> : <line className="ms-amounts__rule" x1={area.x} x2={area.x + area.w} y1={area.y + area.h / 2} y2={area.y + area.h / 2} />)}
      {model.asks && (
        <g className="ms-amounts__asks">
          {QUESTIONS.map((q, i) => (
            <text key={q} x={beside ? area.x + area.w + 24 : area.x + 4} y={listY + i * LINE}>
              <tspan>{i + 1}</tspan>
              <tspan dx="10">{t(locale, q)}</tspan>
            </text>
          ))}
        </g>
      )}
    </g>
  );
}

function PictureView({ d, off, filling, task, state, act, editable, ghost, locale, model }: AmountsModelProps & { d: Picture; off?: boolean; filling: boolean }) {
  const places = filling && task?.kind === 'label-model' ? new Map(labelPlaces(task).map((x) => [x.slot, x.card])) : null;
  const cardName = (card: string) => (card.startsWith('@') ? tx(model.bars.find((b) => `@${b.id}` === card)?.label ?? { en: '', zh: '' }, locale) : card);
  /** What a place is called while its amount is a secret. */
  const placeName = (id: string): string => {
    const bar = model.bars.findIndex((b) => b.id === id.replace('@', ''));
    if (id.startsWith('@')) return t(locale, 'math.story.placeName', { n: bar + 1 });
    if (bar >= 0) return model.bars.length === 1 ? t(locale, 'math.amount.whole') : task?.kind === 'label-model' && !task.names && model.bars[bar]!.label ? tx(model.bars[bar]!.label!, locale) : t(locale, 'math.story.placeBar', { n: bar + 1 });
    const part = model.bars.flatMap((b) => b.parts ?? []).find((x) => x.id === id);
    if (part) return part.label ? tx(part.label, locale) : t(locale, 'math.amount.part');
    return t(locale, `math.amount.${id as 'difference' | 'same' | 'total' | 'each' | 'count'}`);
  };
  const slot = (id: string, r: Picture['marks'][number]['slot'], size: number) => {
    const card = state?.lplaced[id] ?? (ghost ? places?.get(id) : undefined);
    const live = !!editable && !!act;
    const put = () => act?.({ do: 'fit', slot: id });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      put();
    };
    const fits = !!state?.lheld && state.lheld.startsWith('@') === id.startsWith('@');
    return (
      <g key={id} className="ms-place" data-slot={id} data-filled={card ? '' : undefined} data-open={live && fits && !card ? '' : undefined} role="button" tabIndex={live ? 0 : -1} aria-disabled={!live || undefined} aria-label={t(locale, card ? 'math.story.placeFilled' : 'math.story.placeEmpty', { place: placeName(id), card: card ? cardName(card) : '' })} onClick={live ? put : undefined} onKeyDown={live ? onKey : undefined}>
        <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={3} />
        {card && (
          <text x={r.x + r.w / 2} y={r.y + r.h / 2} dy="0.35em" textAnchor="middle" fontSize={id.startsWith('@') ? Math.min(16, d.nameSize) : size}>
            {cardName(card)}
          </text>
        )}
      </g>
    );
  };
  return (
    <g className="ms-amounts__picture" data-off={off || undefined}>
      {d.segs.map((s) => (
        <rect key={s.key} className="ms-amounts__seg" data-seg={s.key} data-tone={s.tone} data-extra={s.extra || undefined} style={{ x: s.x, y: s.y, width: s.w, height: s.h }} x={s.x} y={s.y} width={s.w} height={s.h} />
      ))}
      {d.boxes.map((b) => (
        <rect key={b.key} className="ms-amounts__box" data-kind={b.kind} x={b.rect.x} y={b.rect.y} width={b.rect.w} height={b.rect.h} rx={b.kind === 'ring' ? 6 : 0} />
      ))}
      {d.edge && <line className="ms-amounts__edge" x1={d.edge.x} x2={d.edge.x} y1={d.edge.y1} y2={d.edge.y2} />}
      {d.dots.map((c, i) => (
        <circle key={i} className="ms-amounts__dot" cx={c.x} cy={c.y} r={2.5} />
      ))}
      {d.braces.map((b) => (
        <path key={b.key} className="ms-amounts__brace" d={b.d} />
      ))}
      {d.names.map((n) =>
        places?.has(`@${n.key}`) && n.slot ? (
          slot(`@${n.key}`, n.slot, 14)
        ) : (
          <text key={n.key} className="ms-amounts__name" style={{ fontSize: d.nameSize }} x={n.x} y={n.y} textAnchor={n.anchor}>
            {n.text}
          </text>
        ),
      )}
      {d.marks.map((m) => {
        if (places?.has(m.id)) return slot(m.id, m.slot, m.size);
        const text = m.show === 'ask' ? '?' : String(m.v);
        const w = textWidth(text, m.size) + 10;
        return (
          <g key={m.id} className="ms-amounts__mark" data-show={m.show} data-amount={m.id}>
            {m.show === 'found' && <rect x={m.x - w / 2} y={m.y - m.size * 0.72} width={w} height={m.size * 1.44} />}
            <text x={m.x} y={m.y} dy="0.35em" textAnchor="middle" fontSize={m.show === 'ask' ? m.size * 1.1 : m.size}>
              {text}
            </text>
            {m.words && (
              <text className="ms-amounts__name" style={{ fontSize: d.nameSize }} x={m.x + w / 2 + 6} y={m.y} dy="0.35em">
                {m.words}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
