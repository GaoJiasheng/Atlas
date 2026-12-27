/**
 * Model `cubes` on the stage (docs/81 §3.1): unit cubes, whole cuboids, a
 * glass tank with its water, and cuboids on isometric dot paper, drawn with
 * the isometric camera of `lib/project.ts` (the three faces towards the
 * viewer, far to near), several drawings to one scale (`lib/cubes-layout.ts`).
 * Between beats of the same solid the drawing stays and eases (at most
 * 820 ms): new layers drop on (`layer`), layers lift apart (`split`), the
 * water rises (`pour`), the edges are drawn one by one (`place`); reduced
 * motion goes straight to the end. On a check the child's piles stand on
 * their base plan (`build-cubes`: the plan itself is in the tray), or the
 * dots of the paper are picked (`draw-iso`: two dots make a line, the same
 * two take it away; arrows, Enter and Backspace do the same).
 */
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { Locale } from '../../core/types';
import { t, tx } from '../../../i18n';
import type { BeatMove, CubesModelSpec, CubesSpec, CubeTone, Task, TaskOf } from '../schema';
import type { Action, TaskState } from '../lib/state';
import type { Rect } from './layout';
import { apartOf, cellsOf, dotHeight, hiddenEdges, ISO_EDGES, layerCount, sameDot, seamsOf, toneOf, visibleEdges, waterDepth, wayOf, type Dot } from '../lib/cubes';
import { at3, dotPoint, layoutCubes, mixPlace, paperDots, paperFor, STEP, toPx, type Place } from '../lib/cubes-layout';
import { buildSolution, edgeSegs, givenSegs, missingEdges, pileCells, type Seg } from '../lib/cube-tasks';
import { describeCubes, lengthText, num } from '../lib/cube-description';
import { cubeItems } from '../lib/volume-kind';
import type { Vec3 } from '../lib/solid';
import { SvgFrac } from './svg';

const MOVE_MS = 820;
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const fmt = (v: number) => Math.round(v * 10) / 10;
const poly = (pts: readonly (readonly [number, number])[]) => `M${pts.map((p) => `${fmt(p[0])},${fmt(p[1])}`).join('L')}Z`;
const seg = (a: readonly [number, number], b: readonly [number, number]) => `M${fmt(a[0])},${fmt(a[1])}L${fmt(b[0])},${fmt(b[1])}`;

export interface CubesModelProps {
  model: CubesModelSpec;
  box: Rect;
  defs: string;
  locale: Locale;
  label: string;
  move?: BeatMove | null;
  maxH?: number;
  task?: Task | null;
  state?: TaskState | null;
  editable?: boolean;
  act?(a: Action): void;
  /** "Show me". */
  ghost?: boolean;
  /** An option's picture. */
  mini?: boolean;
  /** Pixels per unit shared by a row of pictures. */
  unit?: number;
}

function useReduced(): boolean {
  const [on, setOn] = useState(false);
  useLayoutEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setOn(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return on;
}

/** 0 → 1 after each change of `key` (the first drawing moves only when `first`), and what was on show before. */
function useMove<T>(key: string, value: T, ms: number, first: boolean): { k: number; from: T | null } {
  /** What was committed last, and what stood there before it. */
  const shown = useRef<{ key: string; value: T; from: T | null } | null>(null);
  const [k, setK] = useState(1);
  const last = shown.current;
  const fresh = last?.key !== key;
  const starts = fresh && ms > 0 && (last !== null || first);
  useLayoutEffect(() => {
    const prev = shown.current;
    shown.current = { key, value, from: prev?.key === key ? prev.from : (prev?.value ?? null) };
    if (!starts) {
      setK(1);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const x = Math.min(1, Math.max(0, now - t0) / ms);
      setK(x);
      if (x < 1) raf = requestAnimationFrame(step);
    };
    setK(0);
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // `value` and `starts` belong to the render the key changed in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, ms]);
  return fresh ? { k: starts ? 0 : 1, from: last?.value ?? null } : { k, from: last.from };
}

/* ------------------------------------------------------------------ */
/* A block: three faces, its joins, its nine edges                      */
/* ------------------------------------------------------------------ */

interface BlockProps {
  f: Place;
  /** The lowest corner and the size. */
  at: Vec3;
  size: Vec3;
  tone: CubeTone;
  seams?: boolean;
  /** Seen through (water). */
  water?: boolean;
  /** A dashed frame: hidden cubes, a wrong amount. */
  dashed?: boolean;
  opacity?: number;
}

function Block({ f, at, size, tone, seams, water, dashed, opacity }: BlockProps) {
  const [x0, y0, z0] = at;
  const [l, b, h] = size;
  const [x1, y1, z1] = [x0 + l, y0 + b, z0 + h];
  const P = (x: number, y: number, z: number) => at3(f, [x, y, z]);
  const lines: string[] = [];
  if (seams) {
    for (let i = 1; i < l; i++) lines.push(seg(P(x0 + i, y0, z1), P(x0 + i, y1, z1)), seg(P(x0 + i, y0, z0), P(x0 + i, y0, z1)));
    for (let j = 1; j < b; j++) lines.push(seg(P(x0, y0 + j, z1), P(x1, y0 + j, z1)), seg(P(x1, y0 + j, z0), P(x1, y0 + j, z1)));
    for (let k = 1; k < h; k++) lines.push(seg(P(x0, y0, z0 + k), P(x1, y0, z0 + k)), seg(P(x1, y0, z0 + k), P(x1, y1, z0 + k)));
  }
  const edges = Object.values(visibleEdges([l, b, h])).map(([p, q]) => seg(P(x0 + p[0], y0 + p[1], z0 + p[2]), P(x0 + q[0], y0 + q[1], z0 + q[2])));
  return (
    <g className="ms-cube" data-tone={tone} data-water={water ? '' : undefined} data-dashed={dashed ? '' : undefined} opacity={opacity !== undefined && opacity < 1 ? opacity : undefined}>
      {!water && !dashed && <path className="ms-cube__body" d={`${poly([P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1), P(x0, y0, z1)])}`} />}
      <path className="ms-cube__face ms-cube__face--top" d={poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)])} />
      <path className="ms-cube__face ms-cube__face--left" d={poly([P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)])} />
      <path className="ms-cube__face ms-cube__face--right" d={poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)])} />
      {lines.length > 0 && <path className="ms-cube__seam" d={lines.join('')} />}
      <path className="ms-cube__edge" d={edges.join('')} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Lengths beside the edges                                            */
/* ------------------------------------------------------------------ */

function Dim({ a, b, out, text, tone, off = 14 }: { a: [number, number]; b: [number, number]; out: [number, number]; text: ReactNode; tone?: 'signal' | 'hot'; off?: number }) {
  const move = (p: readonly [number, number], d: number): [number, number] => [p[0] + out[0] * d, p[1] + out[1] * d];
  const mid = move([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], off + 8);
  const anchor = out[0] < -0.3 ? 'end' : out[0] > 0.3 ? 'start' : 'middle';
  return (
    <g className="ms-cube__dim" data-tone={tone}>
      <path d={`${seg(move(a, off), move(b, off))}${seg(move(a, 4), move(a, off + 4))}${seg(move(b, 4), move(b, off + 4))}`} />
      {typeof text === 'string' ? (
        <text x={fmt(mid[0])} y={fmt(mid[1])} dy="0.36em" textAnchor={anchor}>
          {text}
        </text>
      ) : (
        <g transform={`translate(${fmt(mid[0] + (out[0] < 0 ? -12 : 12))},${fmt(mid[1])})`}>{text}</g>
      )}
    </g>
  );
}

const DOWN_LEFT: [number, number] = [-0.5, Math.sqrt(3) / 2];
const DOWN_RIGHT: [number, number] = [0.5, Math.sqrt(3) / 2];

function Dims({ s, f, size }: { s: CubesSpec; f: Place; size: Vec3 }) {
  if (!s.dims) return null;
  const [l, b, h] = size;
  const all = s.dims;
  const text = (key: 'l' | 'b' | 'h', n: number): string | undefined => (all === true ? lengthText(n, s.unit) : typeof all === 'string' ? all : all[key]);
  const [L, B, H] = [text('l', l), text('b', b), text('h', h)];
  return (
    <>
      {L && <Dim a={at3(f, [0, 0, 0])} b={at3(f, [l, 0, 0])} out={DOWN_LEFT} text={L} />}
      {B && <Dim a={at3(f, [l, 0, 0])} b={at3(f, [l, b, 0])} out={DOWN_RIGHT} text={B} />}
      {H && <Dim a={at3(f, [l, b, 0])} b={at3(f, [l, b, h])} out={[1, 0]} text={H} />}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* The drawings                                                        */
/* ------------------------------------------------------------------ */

interface DrawProps {
  s: CubesSpec;
  /** What was drawn before, when the drawing stayed. */
  from: CubesSpec | null;
  /** 0 → 1, eased. */
  k: number;
  /** 0 → 1, even (edges drawn one by one). */
  even: number;
  f: Place;
  defs: string;
  locale: Locale;
  move: BeatMove | null;
}

/** Cubes: whole layers while nothing marks a single cube, else cube by cube, far to near, a layer at a time. */
function Solid({ s, from, k, f, move }: DrawProps) {
  const cells = cellsOf(s)!;
  const n = layerCount(s);
  const was = from ? layerCount(from) : n;
  const lift0 = from ? apartOf(from) : move === 'split' ? 0 : apartOf(s);
  const lift = lift0 + (apartOf(s) - lift0) * k;
  const seams = seamsOf(s);
  /** A layer new in this beat comes down from above. */
  const drop = (z: number) => (z >= was && k < 1 ? (1 - k) * (1.2 + (z - was) * 0.8) : 0);
  const fade = (z: number) => (z >= was && k < 1 ? Math.min(1, k * 1.6) : 1);
  const bySize = s.size && !Object.keys(s.tone ?? {}).some((key) => key.startsWith('['));
  if (bySize) {
    const [l, b] = s.size!;
    const tones = Array.from({ length: n }, (_, z) => toneOf(s, [0, 0, z]));
    const whole = lift < 1e-6 && tones.every((x) => x === tones[0]) && (was >= n || k >= 1);
    if (whole) return <Block f={f} at={[0, 0, 0]} size={[l, b, n]} tone={tones[0]!} seams={seams} dashed={tones[0] === 'hot'} />;
    return (
      <>
        {tones.map((tone, z) => (
          <Block key={z} f={f} at={[0, 0, z * (1 + lift) + drop(z)]} size={[l, b, 1]} tone={tone} seams={seams} dashed={tone === 'hot'} opacity={fade(z)} />
        ))}
      </>
    );
  }
  const order = [...cells].sort((a, b) => a[2] - b[2] || a[0] - a[1] - (b[0] - b[1]));
  return (
    <>
      {order.map((c) => {
        const tone = toneOf(s, c);
        return <Block key={c.join()} f={f} at={[c[0], c[1], c[2] * (1 + lift) + drop(c[2])]} size={[1, 1, 1]} tone={tone} dashed={tone === 'hot'} opacity={fade(c[2])} />;
      })}
    </>
  );
}

function Tank({ s, from, k, f, defs, move, locale }: DrawProps) {
  const [l, b, h] = s.tank!.size;
  const target = waterDepth(s) ?? 0;
  const before = from?.tank ? (waterDepth(from) ?? 0) : move === 'pour' ? 0 : target;
  const w = before + (target - before) * k;
  const P = (p: Vec3) => at3(f, p);
  const e = visibleEdges([l, b, h]);
  const settled = k >= 1;
  const frac = typeof s.tank!.water === 'string' ? s.tank!.water.split('/').map(Number) : null;
  const pattern = `${defs}-cube-empty`;
  return (
    <g className="ms-tank">
      <path className="ms-tank__back" d={hiddenEdges([l, b, h]).map(([p, q]) => seg(P(p), P(q))).join('')} />
      {w > 1e-6 && <Block f={f} at={[0, 0, 0]} size={[l, b, w]} tone="signal" water />}
      {s.tank!.empty && settled && (
        <>
          <defs>
            <pattern id={pattern} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line className="ms-tank__hatch" x1="0" y1="0" x2="0" y2="9" />
            </pattern>
          </defs>
          <path d={poly([P([0, 0, w]), P([l, 0, w]), P([l, 0, h]), P([0, 0, h])])} fill={`url(#${pattern})`} />
          <path d={poly([P([l, 0, w]), P([l, b, w]), P([l, b, h]), P([l, 0, h])])} fill={`url(#${pattern})`} />
        </>
      )}
      {s.tank!.full && settled && <Block f={f} at={[0, 0, w]} size={[l, b, h - w]} tone="hot" dashed />}
      <path className="ms-tank__glass" d={ISO_EDGES.map((n) => seg(P(e[n][0]), P(e[n][1]))).join('')} />
      <Dims s={s} f={f} size={[l, b, h]} />
      {s.dims && settled && w > 1e-6 && !(s.tank!.full && w >= h) && (w < h || !!frac) && (
        <Dim
          a={P([0, 0, 0])}
          b={P([0, 0, w])}
          out={[-1, 0]}
          tone="signal"
          text={frac ? <SvgFrac cx={0} cy={0} n={frac[0]!} d={frac[1]!} w={0} size={17} className="ms-cube__fraction" /> : lengthText(w, s.unit)}
        />
      )}
      {s.dims && settled && s.tank!.empty && <Dim a={P([0, 0, w])} b={P([0, 0, h])} out={[-1, 0]} tone="hot" text={lengthText(h - w, s.unit)} />}
      {settled && s.tank!.full && <text className="ms-cube__said">{t(locale, 'math.cube.fullDesc')}</text>}
    </g>
  );
}

function Paper({ s, even, f, move }: DrawProps) {
  const size = s.size!;
  const { cols, rows, at } = paperFor(size);
  const e = visibleEdges(size);
  const drawing = move === 'place' && even < 1;
  const P = (p: Vec3) => at3(f, p);
  /** Edge `i` of nine: how much of it is drawn. */
  const part = (i: number) => (drawing ? Math.min(1, Math.max(0, even * 9 - i)) : 1);
  const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const tone = s.tone?.all ?? 'cold';
  const faces = [
    [[0, 0, size[2]], [size[0], 0, size[2]], [size[0], size[1], size[2]], [0, size[1], size[2]]],
    [[0, 0, 0], [size[0], 0, 0], [size[0], 0, size[2]], [0, 0, size[2]]],
    [[size[0], 0, 0], [size[0], size[1], 0], [size[0], size[1], size[2]], [size[0], 0, size[2]]],
  ] as Vec3[][];
  return (
    <g className="ms-iso" data-tone={tone}>
      <Dots f={f} cols={cols} rows={rows} at={at} l={size[0]} />
      <g className="ms-iso__faces" opacity={drawing ? 0 : 1}>
        {faces.map((pts, i) => (
          <path key={i} d={poly(pts.map(P))} />
        ))}
      </g>
      {s.hidden && <path className="ms-iso__hidden" data-solid={s.hidden === 'solid' ? '' : undefined} d={hiddenEdges(size).map(([p, q]) => seg(P(p), P(q))).join('')} />}
      {ISO_EDGES.map((n, i) => {
        const [p, q] = e[n].map((v) => P(v)) as [[number, number], [number, number]];
        const x = part(i);
        if (x <= 0) return null;
        return <path key={n} className="ms-iso__edge" data-way={s.edges === 'ways' ? wayOf(e[n]) : undefined} d={seg(p, [p[0] + (q[0] - p[0]) * x, p[1] + (q[1] - p[1]) * x])} />;
      })}
      {s.edges === 'order' &&
        ISO_EDGES.map((n, i) => {
          if (part(i) < 1) return null;
          const m = mid(P(e[n][0]), P(e[n][1]));
          return (
            <g key={n} className="ms-iso__order">
              <circle cx={fmt(m[0])} cy={fmt(m[1])} r={9} />
              <text x={fmt(m[0])} y={fmt(m[1])} dy="0.36em" textAnchor="middle">
                {i + 1}
              </text>
            </g>
          );
        })}
      {s.count &&
        Array.from({ length: s.count === 'dots' ? size[0] + 1 : size[0] }, (_, i) => {
          const x = size[0] - i;
          const m = s.count === 'dots' ? P([x, 0, 0]) : mid(P([x, 0, 0]), P([x - 1, 0, 0]));
          return (
            <text key={i} className="ms-iso__count" x={fmt(m[0] + DOWN_LEFT[0] * 17)} y={fmt(m[1] + DOWN_LEFT[1] * 17)} dy="0.36em" textAnchor="middle">
              {i + 1}
            </text>
          );
        })}
      <Dims s={s} f={f} size={size} />
    </g>
  );
}

function Dots({ f, cols, rows, at, l }: { f: Place; cols: number; rows: number; at: Dot; l: number }) {
  return (
    <g className="ms-iso__dots" aria-hidden="true">
      {paperDots(cols, rows).map((d) => {
        const p = toPx(f, dotPoint(d, at, l));
        return <circle key={d.join()} cx={fmt(p[0])} cy={fmt(p[1])} r={fmt(Math.min(2.6, Math.max(1.4, f.k * 0.035)))} />;
      })}
    </g>
  );
}

/** A flat sheet of unit squares, straight on. */
function Sheet({ s, f }: DrawProps) {
  const [a, b] = s.flat!;
  const P = (x: number, y: number) => toPx(f, [x * STEP, y * STEP]);
  const lines = [...Array.from({ length: a - 1 }, (_, i) => seg(P(i + 1, 0), P(i + 1, b))), ...Array.from({ length: b - 1 }, (_, j) => seg(P(0, j + 1), P(a, j + 1)))];
  const text = s.dims === true ? { l: lengthText(a, s.unit), b: undefined, h: lengthText(b, s.unit) } : typeof s.dims === 'string' ? { l: s.dims, b: undefined, h: s.dims } : s.dims;
  return (
    <g className="ms-cube" data-tone={s.tone?.all ?? 'cold'}>
      <path className="ms-cube__face ms-cube__face--top" d={poly([P(0, 0), P(a, 0), P(a, b), P(0, b)])} />
      {lines.length > 0 && <path className="ms-cube__seam" d={lines.join('')} />}
      <path className="ms-cube__edge" d={poly([P(0, 0), P(a, 0), P(a, b), P(0, b)])} />
      {text?.l && <Dim a={P(0, 0)} b={P(a, 0)} out={[0, 1]} text={text.l} />}
      {text?.h && <Dim a={P(a, 0)} b={P(a, b)} out={[1, 0]} text={text.h} />}
    </g>
  );
}

/** Beside a 1 m cube: how high a school desk is (0.75 m). */
function Desk({ f, locale }: { f: Place; locale: Locale }) {
  const [a, b] = [at3(f, [0, 0, 0]), at3(f, [0, 0, 0.75])];
  return (
    <g className="ms-cube__desk">
      <path d={seg(b, at3(f, [1, 0, 0.75]))} />
      <Dim a={a} b={b} out={[-1, 0]} text="" off={18} />
      <text x={fmt(b[0] - 26)} y={fmt((a[1] + b[1]) / 2)} textAnchor="end">
        <tspan x={fmt(b[0] - 26)} dy="-0.3em">
          75 cm
        </tspan>
        <tspan x={fmt(b[0] - 26)} dy="1.25em">
          {t(locale, 'math.cube.desk')}
        </tspan>
      </text>
    </g>
  );
}

function Drawing(p: DrawProps) {
  const { s, f, locale } = p;
  return (
    <g>
      {s.flat ? (
        <Sheet {...p} />
      ) : s.tank ? (
        <Tank {...p} />
      ) : s.paper && s.size ? (
        <Paper {...p} />
      ) : (
        <>
          <Solid {...p} />
          {s.size && !apartOf(s) && <Dims s={s} f={f} size={[s.size[0], s.size[1], layerCount(s)]} />}
          {s.cells?.length === 1 && <Dims s={s} f={f} size={[1, 1, 1]} />}
        </>
      )}
      {s.ruler && <Desk f={f} locale={locale} />}
      {s.label && (
        <text className="ms-cube__caption" x={fmt(f.cx)} y={fmt(f.captionY)} textAnchor="middle">
          {tx(s.label, locale)}
        </text>
      )}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* The model                                                           */
/* ------------------------------------------------------------------ */

export function CubesModel(p: CubesModelProps) {
  if (p.task?.kind === 'build-cubes' && p.state) return <Piles {...p} task={p.task} state={p.state} />;
  if (p.task?.kind === 'draw-iso' && p.state) return <DotPaper {...p} task={p.task} state={p.state} />;
  return <Picture {...p} />;
}

function Picture(p: CubesModelProps) {
  const reduced = useReduced();
  const items = cubeItems(p.model);
  const move = p.move ?? null;
  const { k: even, from } = useMove(JSON.stringify(items), items, reduced || p.mini || p.task ? 0 : MOVE_MS, move === 'split' || move === 'pour' || move === 'place');
  const k = ease(even);
  const o = { maxH: p.maxH, mini: p.mini, unit: p.unit };
  const to = layoutCubes(items, p.box, o);
  const stayed = from && from.length === items.length ? from : null;
  const was = stayed && k < 1 ? layoutCubes(stayed, p.box, o) : null;
  const words = items.map((s) => `${s.label ? `${tx(s.label, p.locale)}: ` : ''}${describeCubes(s, p.locale)}`).join(' ');
  return (
    <g className="ms-cubes" role="img" aria-label={[p.label, words].filter(Boolean).join(' ')} data-moving={even < 1 ? '' : undefined} data-water={items[0]?.tank ? num(waterDepth(items[0]) ?? 0) : undefined}>
      {items.map((s, i) => (
        <Drawing key={i} s={s} from={stayed?.[i] ?? null} k={k} even={even} f={was ? mixPlace(was[i]!, to[i]!, k) : to[i]!} defs={`${p.defs}-${i}`} locale={p.locale} move={move} />
      ))}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* build-cubes: the piles on their base plan                            */
/* ------------------------------------------------------------------ */

function Piles(p: CubesModelProps & { task: TaskOf<'build-cubes'>; state: TaskState }) {
  const { task, state, locale } = p;
  const [cols, rows] = task.base;
  const heights = p.ghost ? (buildSolution(task) ?? state.cheights) : state.cheights;
  const cells = pileCells(task, heights);
  // The scale holds however high the piles grow.
  const f = layoutCubes([{ size: [cols, rows, Math.min(task.maxHeight, Math.max(2, ...heights) + 1)], label: { en: ' ', zh: ' ' } }], p.box, { maxH: p.maxH })[0]!;
  const P = (x: number, y: number) => at3(f, [x, y, 0]);
  const floor = [...Array.from({ length: cols + 1 }, (_, i) => seg(P(i, 0), P(i, rows))), ...Array.from({ length: rows + 1 }, (_, j) => seg(P(0, j), P(cols, j)))].join('');
  const front = [(P(0, 0)[0] + P(cols, 0)[0]) / 2 - 12, (P(0, 0)[1] + P(cols, 0)[1]) / 2 + 18] as const;
  return (
    <g className="ms-cubes" role="img" aria-label={`${p.label} ${t(locale, 'math.cube.used', { n: cells.length })}`} data-cubes={cells.length}>
      <path className="ms-cube__floor" d={floor} />
      <text className="ms-cube__front" x={fmt(front[0])} y={fmt(front[1])} textAnchor="end">
        {t(locale, 'math.cube.front')}
      </text>
      {[...cells]
        .sort((a, b) => a[2] - b[2] || a[0] - a[1] - (b[0] - b[1]))
        .map((c) => (
          <Block key={c.join()} f={f} at={[c[0], c[1], c[2]]} size={[1, 1, 1]} tone="signal" />
        ))}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* draw-iso: lines from dot to dot                                      */
/* ------------------------------------------------------------------ */

function DotPaper(p: CubesModelProps & { task: TaskOf<'draw-iso'>; state: TaskState }) {
  const { task, state, locale } = p;
  const [cols, rows] = task.paper;
  const l = task.solid[0];
  const live = !!p.editable && !p.ghost;
  const [cur, setCur] = useState<Dot>(task.at);
  const f = layoutCubes([{ size: task.solid }], p.box, { paper: { cols, rows, at: task.at, l } })[0]!;
  const P = (d: Dot) => toPx(f, dotPoint(d, task.at, l));
  const line = ([a, b]: Seg) => seg(P(a), P(b));
  const act = (a: Action) => p.act?.(a);
  const edge = f.k * STEP;
  const hit = Math.min(Math.max(22, edge * 0.45), edge / 2);
  const T = (key: Parameters<typeof t>[1], vars?: Record<string, string | number>) => t(locale, key, vars);
  const pick = (at: Dot) => {
    setCur(at);
    act({ do: 'idot', at });
  };
  const keys = (e: KeyboardEvent<SVGGElement>) => {
    const m: Record<string, Dot> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    const by = m[e.key];
    if (by) setCur([Math.min(cols - 1, Math.max(0, cur[0] + by[0])), Math.min(rows - 1, Math.max(0, cur[1] + by[1]))]);
    else if (e.key === 'Enter' || e.key === ' ') act({ do: 'idot', at: cur });
    else if (e.key === 'Backspace') act({ do: 'iline' });
    else return;
    e.preventDefault();
    e.stopPropagation();
  };
  const c = P(cur);
  const picked = !!state.iend && sameDot(state.iend, cur);
  return (
    <g className="ms-cubes ms-iso" role="group" aria-label={`${p.label} ${T('math.cube.paperTask', { n: givenSegs(task).length })}`} data-lines={state.isegs.length}>
      <Dots f={f} cols={cols} rows={rows} at={task.at} l={l} />
      <path className="ms-iso__given" d={givenSegs(task).map(line).join('')} />
      {p.ghost && <path className="ms-iso__ghost" d={edgeSegs(task, missingEdges(task)).map(line).join('')} />}
      <path className="ms-iso__mine" d={state.isegs.map(line).join('')} />
      <g className="ms-iso__pick" role="application" tabIndex={live ? 0 : -1} aria-label={T('math.cube.paperKeys')} onKeyDown={live ? keys : undefined} data-keys="own">
        {paperDots(cols, rows).map((d) => {
          const q = P(d);
          return (
            <circle
              key={d.join()}
              className="ms-iso__hit"
              data-dot={d.join(',')}
              cx={fmt(q[0])}
              cy={fmt(q[1])}
              r={fmt(hit)}
              onPointerDown={(e) => {
                if (e.button !== 0 || !live) return;
                e.preventDefault();
                pick(d);
              }}
            />
          );
        })}
        {state.iend && <circle className="ms-iso__end" cx={fmt(P(state.iend)[0])} cy={fmt(P(state.iend)[1])} r={7} />}
        <circle className="ms-iso__cursor" cx={fmt(c[0])} cy={fmt(c[1])} r={11} aria-hidden="true" />
        <text className="ms-cube__said" aria-live="polite">{`${T('math.cube.dot', { x: cur[0] + 1, y: num(dotHeight(cur) + 1) })}${picked ? ` · ${T('math.cube.dotPicked')}` : ''}`}</text>
      </g>
    </g>
  );
}
