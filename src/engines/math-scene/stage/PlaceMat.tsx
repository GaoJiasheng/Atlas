/**
 * The place-value mat of the column lesson (docs/96 §3.1): thousands,
 * hundreds, tens and ones as blocks or as discs with their value printed on
 * them, and beside it (or under it) the + or − written in columns. Both are
 * drawn from one state (`lib/sums.ts`), so a rod made on the mat and the
 * small 1 above the tens are the same trade. Given blocks are cold, the
 * second number's hot, what a trade made signal; blocks taken away stay on
 * the mat, on their own row with a line through each. Between two beats of
 * one sum every block keeps its id, so it is seen to move. The columns of the
 * slips stand beside the worked one in dashed frames.
 *
 * On a check a column of the mat is a button (trade there), and tapping a
 * digit's place in the answer works at that place; the tray has the same
 * moves, finger-sized. Numbers one under another (`rows`) and blocks broken
 * up to a goal (`regroup`) are drawn here too.
 */
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from 'react';
import type { Locale } from '../../core/types';
import { t } from '../../../i18n';
import type { BeatMove, BlocksModelSpec, PlaceKey, SumSpec, Task, Trade } from '../schema';
import type { Action, TaskState } from '../lib/state';
import { canTrade, countList, matOf, standard, topPlace, total, tradeOf, type Counts } from '../lib/blocks';
import { DOWN, expOf, slipMarks, slipValue, sumPlaces, sumSpan, sumState, tradeDown, tradeUp, UP, type SumState } from '../lib/sums';
import { answerPlaces, columnCounts, liveSum } from '../lib/sum-tasks';
import { placeValueWords } from '../lib/words';
import type { Rect } from './layout';
import { DEPTH, layoutPlaceMat, MARK_H, ROW_H, slotAt, type Look, type MatRowSpec, type PlaceMatSpec } from './place-mat-layout';

const WORTH: Record<PlaceKey, number> = { Th: 1000, H: 100, T: 10, O: 1 };
const HEAD: Record<PlaceKey, string> = { Th: 'TH', H: 'H', T: 'T', O: 'O' };
/** When a trade's blocks set off and its new ones appear (ms): two trades in one beat follow each other and end within 0.9 s. */
const STEP = 400;

/** One block, its top-left corner at 0, 0. */
function Block({ place, u }: { place: PlaceKey; u: number }) {
  if (place === 'O') return <rect className="ms-block__body" width={u} height={u} />;
  if (place === 'T')
    return (
      <>
        <rect className="ms-block__body" width={u} height={u * 10} />
        <path className="ms-block__grid" d={Array.from({ length: 9 }, (_, i) => `M0 ${(i + 1) * u}h${u}`).join('')} />
      </>
    );
  const d = place === 'Th' ? DEPTH * u : 0;
  const s = 10 * u;
  return (
    <>
      {/* A thousand: ten hundreds deep, the edges of the ten showing on its top and its side. */}
      {d > 0 && (
        <>
          <path className="ms-block__body" d={`M0 ${d}L${d} 0H${s + d}V${s}L${s} ${s + d}V${d}Z`} />
          <path className="ms-block__grid" d={Array.from({ length: 9 }, (_, i) => `M${((i + 1) * d) / 10} ${d - ((i + 1) * d) / 10}h${s}v${s}`).join('')} />
        </>
      )}
      <rect className="ms-block__body" y={d} width={s} height={s} />
      <path className="ms-block__grid" d={Array.from({ length: 9 }, (_, i) => `M0 ${d + (i + 1) * u}h${s}M${(i + 1) * u} ${d}v${s}`).join('')} />
    </>
  );
}

function Disc({ place, u }: { place: PlaceKey; u: number }) {
  const text = String(WORTH[place]);
  return (
    <>
      <circle className="ms-disc__body" cx={u / 2} cy={u / 2} r={u / 2} />
      <text className="ms-disc__worth" x={u / 2} y={u / 2} dy="0.35em" textAnchor="middle" style={{ fontSize: Math.min(u * 0.46, (u * 0.84) / (0.6 * text.length)) }}>
        {text}
      </text>
    </>
  );
}

/** One thing on the mat, where it stands. */
interface Piece {
  id: string;
  place: PlaceKey;
  row: number;
  index: number;
  from: 'a' | 'b' | 'new';
  away?: boolean;
  off?: boolean;
  /** Made by a trade this beat shows, or by the child's. */
  step?: number;
  gone?: { to: PlaceKey; step: number };
}

interface Scene {
  places: PlaceKey[];
  rows: (MatRowSpec & { name?: string; number?: number; off?: boolean })[];
  pieces: Piece[];
  counts: Partial<Record<PlaceKey, string>>;
  /** The counts are the number's digits (written large). */
  digits?: boolean;
  lit: PlaceKey | null;
}

/** Below this a block (or a disc's print) is hard to count. */
const COUNTABLE: Record<Look, number> = { blocks: 9, discs: 26 };

/** The rows as full as they are at this step, an empty last one left out. */
function onMatNow(scene: Scene): Scene['rows'] {
  const rows = scene.rows.map((r, i) => {
    const most = { ...standard(0) };
    for (const p of scene.pieces) if (p.row === i) most[p.place] = Math.max(most[p.place], p.index + 1);
    return { ...r, most };
  });
  return total(rows.at(-1)!.most) === 0 ? rows.slice(0, -1) : rows;
}

/** The mat of a sum: its rows, and each block's place in them. */
function sumScene(s: SumSpec, v: SumState, live: boolean, names: { away: string; left: string; back: string }): Scene {
  const span = sumSpan(s);
  const pieces: Piece[] = [];
  const counts: Scene['counts'] = {};
  for (const p of span.places) {
    const here = v.tokens.filter((x) => x.place === p);
    const seen = { a: 0, b: 0, all: 0, away: 0 };
    for (const x of here) {
      pieces.push({ id: x.id, place: p, row: x.row === 'b' || x.row === 'away' ? 1 : 0, index: seen[x.row]++, from: x.from, away: x.row === 'away', step: x.fresh ?? (live && x.from === 'new' ? 0 : undefined) });
    }
    v.gone
      .filter((x) => x.place === p)
      .forEach((x, i) => pieces.push({ id: `gone-${x.id}`, place: p, row: 0, index: (s.op === '−' ? seen.all : 0) + i, from: x.from, gone: { to: x.to, step: x.step } }));
    const made = here.filter((x) => x.row === 'a' && x.from === 'new').length;
    const parts = [seen.a - made, seen.b, made].filter((n) => n > 0);
    counts[p] = s.op === '+' && seen.all === 0 && parts.length > 0 ? parts.join(' + ') : String(seen.all);
  }
  const [upper, lower] = span.rows as [Counts, Counts];
  const rows: Scene['rows'] = s.op === '−' ? [{ most: upper }, { most: lower, label: true, name: names.away }] : s.back ? [{ most: upper, label: true, name: names.left }, { most: lower, label: true, name: names.back }] : [{ most: upper }, { most: lower }];
  return { places: span.places, rows, pieces, counts, lit: v.at };
}

const piecesOf = (c: Counts, places: readonly PlaceKey[], row = 0, more: Partial<Piece> = {}): Piece[] =>
  places.flatMap((p) => Array.from({ length: c[p] }, (_, i): Piece => ({ id: `${row}${p}${i}`, place: p, row, index: i, from: 'a', ...more })));

/** Blocks or discs of a number, or numbers one under another to compare. */
function plainScene(m: BlocksModelSpec, task: Task | null, state: TaskState | null, move: BeatMove | null): Scene {
  if (m.rows) {
    const places = sumPlaces({ op: '+', a: Math.max(...m.rows), b: 0 });
    return {
      places,
      rows: m.rows.map((n, i) => ({ most: standard(n), digits: true, number: n, off: m.off === i })),
      pieces: m.rows.flatMap((n, i) => piecesOf(standard(n), places, i, { from: i === 1 ? 'b' : 'a', off: m.off === i })),
      counts: {},
      lit: m.focus ?? null,
    };
  }
  const live = task?.kind === 'regroup' && state ? task : null;
  const c = live ? state!.mat : matOf(m);
  // Breaking up from the left: each place holds at most what it starts with, or ends with, and one ten more on the way.
  const goal = live?.goal ? { ...standard(0), ...live.goal } : null;
  const start = live ? { ...standard(0), ...live.start } : c;
  const most = goal ? (Object.fromEntries(DOWN.map((p) => [p, Math.max(start[p], goal[p] + (goal[p] > start[p] ? 1 : 0), c[p])])) as unknown as Counts) : { ...c };
  // The trade a beat shows: the ten go, the one they make comes (or the other way round).
  const trade = !live && move === 'trade' && m.trade ? tradeOf(m.trade) : null;
  if (trade) most[trade.from] += trade.take;
  const top = Math.max(...DOWN.filter((p) => most[p] > 0).map(expOf), expOf(topPlace(total(c))));
  const places = UP.slice(0, top + 1).reverse();
  const counts = Object.fromEntries(places.map((p) => [p, String(c[p])]));
  const fresh = (x: Piece) => (live ? x.index >= start[x.place] : !!trade && x.place === trade.to && x.index >= c[trade.to] - trade.give);
  const pieces = piecesOf(c, places).map((x) => (fresh(x) ? { ...x, id: `${x.id}n`, from: 'new' as const, step: 0 } : x));
  if (trade) for (let i = 0; i < trade.take; i++) pieces.push({ id: `gone-${i}`, place: trade.from, row: 0, index: c[trade.from] + i, from: 'a', gone: { to: trade.to, step: 0 } });
  return { places, rows: [{ most }], pieces, counts, digits: places.every((p) => c[p] < 10), lit: m.focus ?? null };
}

/* ------------------------------------------------------------------ */
/* The written column                                                  */
/* ------------------------------------------------------------------ */

interface ColumnProps {
  s: SumSpec;
  at: Rect;
  cells: number;
  cell: number;
  /** The answer's digits, by place, and the small digits above. */
  written: Partial<Record<PlaceKey, string | number>>;
  above: Partial<Record<PlaceKey, string>>;
  struck: readonly PlaceKey[];
  lit: PlaceKey | null;
  slip?: boolean;
  /** The boxes of a check, and a tap on one. */
  boxes?: readonly PlaceKey[];
  pick?: (p: PlaceKey) => void;
}

function Column({ s, at, cells, cell, written, above, struck, lit, slip, boxes, pick }: ColumnProps) {
  const x0 = at.x + 7;
  const y0 = at.y + 5;
  const colX = (e: number) => x0 + (cells - 1 - e) * cell;
  const rowY = (r: number) => y0 + (r === 0 ? 0 : MARK_H * cell + (r - 1) * ROW_H * cell);
  const big = Math.max(13, Math.round(cell * 0.7));
  const digit = (e: number, r: number, d: string | number, cls: string, key: string) => (
    <text key={key} className={cls} x={colX(e) + cell / 2} y={rowY(r) + (r === 0 ? MARK_H : ROW_H) * cell * (r === 0 ? 0.88 : 0.74)} textAnchor="middle" style={{ fontSize: r === 0 ? Math.max(12, Math.round(cell * 0.44)) : big }}>
      {d}
    </text>
  );
  const row = (n: number, r: number, shift = 0) =>
    [...String(n)].reverse().map((d, e) => digit(e + shift, r, d, 'ms-col__digit', `${r}.${e}`));
  // Lined up on the left: the shorter number pushed over until its first digit stands under the other's.
  const gap = s.as === 'left-aligned' || (slip && s.slips.includes('left-aligned')) ? String(s.a).length - String(s.b).length : 0;
  const right = x0 + cells * cell;
  return (
    <g className="ms-col" data-slip={slip || undefined} aria-hidden="true">
      {slip && <rect className="ms-col__frame" x={at.x} y={at.y} width={at.w} height={at.h} />}
      {lit && <rect className="ms-col__lit" x={colX(expOf(lit)) + 1} y={y0} width={cell - 2} height={at.h - 10} />}
      {row(s.a, 1, Math.max(0, -gap))}
      {row(s.b, 2, Math.max(0, gap))}
      {digit(cells - 1, 2, s.op, 'ms-col__op', 'op')}
      <line className="ms-col__rule" x1={x0 + cell * 0.15} x2={right} y1={rowY(3)} y2={rowY(3)} />
      {UP.map((p, e) => (
        <g key={p}>
          {boxes?.includes(p) && <rect className="ms-col__box" data-on={lit === p || undefined} x={colX(e) + 2} y={rowY(3) + cell * 0.14} width={cell - 4} height={cell * 1.12} rx={2} />}
          {above[p] !== undefined && digit(e, 0, above[p]!, 'ms-col__carry', `up${above[p]}`)}
          {struck.includes(p) && <line className="ms-col__strike" x1={colX(e) + cell * 0.22} x2={colX(e) + cell * 0.78} y1={rowY(1) + cell * 1.08} y2={rowY(1) + cell * 0.3} />}
          {written[p] !== undefined && digit(e, 3, written[p]!, `ms-col__digit${slip ? '' : ' ms-col__digit--new'}`, `w${written[p]}`)}
          {pick && boxes?.includes(p) && (
            <rect
              className="ms-col__tap"
              x={colX(e)}
              y={rowY(1)}
              width={cell}
              height={3 * ROW_H * cell}
              onPointerDown={(ev: PointerEvent<SVGRectElement>) => {
                if (ev.button === 0) pick(p);
              }}
            />
          )}
        </g>
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* The mat                                                             */
/* ------------------------------------------------------------------ */

export interface PlaceMatProps {
  box: Rect;
  model: BlocksModelSpec;
  locale: Locale;
  label: string;
  move?: BeatMove | null;
  task?: Task | null;
  state?: TaskState | null;
  editable?: boolean;
  act?(a: Action): void;
  /** The check is over: the sum is drawn worked to the end. */
  done?: boolean;
  mini?: boolean;
}

export function PlaceMat({ box, model: m, locale, label, move, task = null, state = null, editable, act, done = false, mini }: PlaceMatProps) {
  const T = (key: Parameters<typeof t>[1], vars?: Record<string, string | number>) => t(locale, key, vars);
  const look: Look = m.look ?? 'blocks';
  const working = task?.kind === 'work-column' && state ? liveSum(task, state, done) : null;
  const s = working?.spec ?? m.sum ?? null;
  const view = working?.view ?? (s ? sumState(s) : null);
  const live = !!editable && !done && !!act && !!state && (task?.kind === 'work-column' || (task?.kind === 'regroup' && state.phase === 0));
  const scene = s && view ? sumScene(s, view, !!working && !done, { away: T('math.sum.away'), left: T('math.sum.left'), back: T('math.sum.back') }) : plainScene(m, task, state, move ?? null);
  const boxes = working && !done && s ? answerPlaces(s) : null;
  const slips = s ? s.slips.map((code) => ({ code, value: slipValue(code, s) ?? 0 })) : [];
  const cells = s ? Math.max(sumPlaces(s).length, boxes?.length ?? 0, ...slips.map((x) => String(x.value).length)) + 1 : 0;
  const spec: PlaceMatSpec = { look, places: scene.places, rows: scene.rows, mat: m.mat, column: s ? { cells, boxes: 1 + slips.length } : null };
  const roomy = layoutPlaceMat(spec, box, mini);
  // The mat keeps room for every step of the sum, so nothing jumps between beats. Where that makes the blocks too small to
  // count (a phone), it keeps room for what is on it now, and the row of what is taken away comes when something is.
  const tight = m.mat && s && roomy.u < COUNTABLE[look] ? layoutPlaceMat({ ...spec, rows: onMatNow(scene) }, box, mini) : null;
  const L = tight && tight.u > roomy.u ? tight : roomy;
  const { u, mat } = L;
  const Thing = look === 'discs' ? Disc : Block;
  const topOf = (p: Piece) => {
    const c = L.cols[p.place]!;
    const at = slotAt(look, p.place, c.set, p.index, u);
    return { x: mat.x + c.x + c.pad + at.x, y: mat.y + L.rows[p.row]!.blocks + at.y };
  };

  /* A tap on a place: + ten of it traded up, − (or down to a goal) one of it broken up. */
  const up = task?.kind === 'regroup' ? !task.goal : s?.op === '+';
  const held: Counts | null = !live ? null : task?.kind === 'regroup' ? state!.mat : s ? columnCounts(s, state!.wtrades) : null;
  const tradeOn = (p: PlaceKey): Trade | null => {
    const x = up ? tradeUp(p) : tradeDown(p);
    return held && x && canTrade(held, x) ? x : null;
  };
  const tap = (p: PlaceKey) => {
    const x = tradeOn(p);
    if (x) act?.(task?.kind === 'regroup' ? { do: 'trade', trade: x } : { do: 'wtrade', trade: x });
  };

  const out: ReactNode[] = [];
  if (m.mat) {
    for (const p of scene.places) {
      const c = L.cols[p]!;
      const x = mat.x + c.x;
      const mid = x + c.w / 2;
      out.push(
        <g key={`col${p}`} className="ms-mat__col" data-place={p} data-lit={scene.lit === p || undefined}>
          <rect className="ms-mat__band" x={x} y={mat.y} width={c.w} height={mat.h} />
          {L.compact ? (
            <text className="ms-mat__head" x={mid} y={mat.y + 16} textAnchor="middle">
              {HEAD[p]}
              <tspan className="ms-mat__head--zh" dx={3} lang="zh-Hans">
                {t('zh', `math.pv.${p}`)}
              </tspan>
            </text>
          ) : (
            <>
              <text className="ms-mat__head" x={mid} y={mat.y + 16} textAnchor="middle">
                {t('en', `math.blocks.${p}`).toLocaleUpperCase('en')}
              </text>
              <text className="ms-mat__head ms-mat__head--zh" x={mid} y={mat.y + 31} textAnchor="middle" lang="zh-Hans">
                {t('zh', `math.pv.${p}`)}
              </text>
            </>
          )}
          {scene.counts[p] !== undefined && (
            <text className={scene.digits && look === 'discs' ? 'ms-mat__count ms-mat__count--digit' : 'ms-mat__count'} x={mid} y={mat.y + mat.h - 9} textAnchor="middle" aria-hidden="true">
              {scene.counts[p]}
            </text>
          )}
        </g>,
      );
    }
    scene.rows.slice(0, L.rows.length).forEach((r, i) => {
      const at = L.rows[i]!;
      if (i > 0) out.push(<line key={`rule${i}`} className="ms-mat__rule" x1={mat.x} x2={mat.x + mat.w} y1={mat.y + at.top} y2={mat.y + at.top} />);
      if (r.name)
        out.push(
          <text key={`name${i}`} className="ms-mat__rowname" x={mat.x + 8} y={mat.y + at.top + 14}>
            {r.name}
          </text>,
        );
      if (r.number === undefined) return;
      const digits = String(r.number);
      for (const p of scene.places) {
        const d = digits[digits.length - 1 - expOf(p)];
        const c = L.cols[p]!;
        if (d !== undefined)
          out.push(
            <text key={`d${i}${p}`} className="ms-mat__digit" data-row={i} data-off={r.off || undefined} x={mat.x + c.x + c.w / 2} y={mat.y + at.top + 27} textAnchor="middle">
              {d}
            </text>,
          );
      }
      if (r.off) out.push(<rect key={`off${i}`} className="ms-col__frame" x={mat.x + 3} y={mat.y + at.top + 3} width={mat.w - 6} height={at.blocks + at.h - at.top + 1} />);
    });
    const pieces = scene.pieces.map((p) => {
      const { x, y } = topOf(p);
      const h = look === 'discs' || p.place === 'O' ? 1 : p.place === 'Th' ? 10 + DEPTH : 10;
      const w = look === 'discs' || p.place === 'O' || p.place === 'T' ? 1 : h;
      const to = p.gone && L.cols[p.gone.to];
      const style = {
        ...(to ? { '--dx': `${mat.x + to.x + to.w / 2 - x - (w * u) / 2}px`, '--at': `${p.gone!.step * STEP + (look === 'blocks' && p.place === 'O' ? p.index * 8 : 0)}ms` } : {}),
        ...(p.step !== undefined ? { '--at': `${(move ? 220 : 0) + p.step * STEP}ms` } : {}),
      } as CSSProperties;
      return (
        <g key={p.id} className="ms-block" style={{ transform: `translate(${x}px, ${y}px)` }}>
          <g className="ms-pm__thing" data-place={p.place} data-from={p.from} data-new={p.step !== undefined || undefined} data-gone={p.gone ? '' : undefined} data-off={p.off || undefined} style={style} aria-hidden={p.gone ? 'true' : undefined}>
            <Thing place={p.place} u={u} />
            {p.away && <line className="ms-pm__slash" x1={-u * 0.12} y1={h * u + u * 0.12} x2={w * u + u * 0.12} y2={-u * 0.12} />}
          </g>
        </g>
      );
    });
    out.push(<g key="pieces">{pieces}</g>);
    if (live)
      for (const p of scene.places) {
        const c = L.cols[p]!;
        const can = tradeOn(p) !== null;
        if (up ? !tradeUp(p) : !tradeDown(p)) continue;
        out.push(
          <rect
            key={`hit${p}`}
            className="ms-mat__hit"
            role="button"
            tabIndex={can ? 0 : -1}
            aria-disabled={!can || undefined}
            data-keys="own"
            data-place={p}
            x={mat.x + c.x}
            y={mat.y}
            width={c.w}
            height={mat.h}
            aria-label={T(up ? 'math.blocks.tapTrade' : 'math.blocks.tapBreak', { place: T(`math.blocks.${p}`), n: held![p] })}
            onKeyDown={(e: KeyboardEvent<SVGRectElement>) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              tap(p);
            }}
            onPointerDown={(e: PointerEvent<SVGRectElement>) => {
              if (e.button !== 0) return;
              e.preventDefault();
              tap(p);
            }}
          />,
        );
      }
  }
  if (s && view) {
    // Set out wrong on purpose (a choice of which one is lined up): nothing is worked.
    out.push(
      <Column key="column" s={s} at={L.columns[0]!} cells={cells} cell={L.cell} written={view.written} above={view.above} struck={view.struck} lit={s.as || (!m.mat && !working) ? null : view.at} boxes={boxes ?? undefined} pick={live ? (p) => act?.({ do: 'wat', place: p }) : undefined} />,
    );
    slips.forEach((x, i) => {
      const at = L.columns[i + 1]!;
      const digits = [...String(x.value)].reverse();
      const written = Object.fromEntries(digits.map((d, e) => [UP[e], d]));
      const marks = slipMarks(x.code, s);
      out.push(
        <text key={`slip${i}`} className="ms-mat__rowname" x={at.x + at.w / 2} y={at.y - 7} textAnchor="middle">
          {T('math.sum.slip')}
        </text>,
        <Column key={`slip-column${i}`} s={{ ...s, slips: [x.code] }} at={at} cells={cells} cell={L.cell} written={written} above={marks} struck={Object.keys(marks) as PlaceKey[]} lit={null} slip />,
      );
    });
  }
  const words = s && view && m.mat ? placeValueWords(countList(view.mat), locale) : '';
  return (
    <g className="ms-blocks ms-pm" style={{ '--pm-line': `${Math.min(0.9, u * 0.09)}px`, '--pm-new': `${Math.min(1.8, u * 0.15)}px` } as CSSProperties} role={live ? 'group' : 'img'} aria-label={[label, words].filter(Boolean).join(' · ')} data-look={look} data-u={m.mat ? u : undefined} data-move={move ?? undefined}>
      {out}
    </g>
  );
}
