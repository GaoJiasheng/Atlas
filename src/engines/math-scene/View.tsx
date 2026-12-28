/**
 * MathScene view (docs/15 §4, §10): an explanation-first lesson on an SVG
 * stage inside the technical-plate HUD. Each step is told in beats (the
 * stage animates the model, the number sentence sits under it, the caption
 * is the reading panel's beat line) and ends in one short check drawn from
 * the step's pool; the practice chapter is eight fixed questions.
 *
 * HUD (docs/08 §2 全引擎 HUD 铁律): the chapter axis at the bottom (core
 * `ChapterAxis`: a segment per chapter, a circle per beat, the check and the
 * practice questions as squares; click = go there, nothing runs by itself),
 * the top-right FRACTION card, the left column's compact PLATE block, and in
 * the reading panel: beat line → check tray (on the check) → chapter body →
 * chapter index (key facts, syllabus links). Registers the VIEW group as the
 * model switch on a check (core C2), the display modes S / E / N (+ host L)
 * and P, the commands C check · I hint · U undo (core C3), `,` / `.` beats,
 * the test hooks `__atlas.engine` (C7) and `<Beat n>` / `<Task id>` links
 * (C9). The presentation walks the beats and stops at each check with the
 * tray in its caption card; auto-play waits until it is answered, shown or
 * skipped (core C4).
 */
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useStore } from 'zustand';
import type { EngineViewProps } from '../core/types';
import { SceneSlot, useHud, useScene, useSceneContext, useSceneControls, useSceneStore } from '../core/context';
import { FoldPanel } from './hud/FoldPanel';
import type { SceneCommand, SceneControls, SceneMode, ScenePreset, SpecRow } from '../core/controls';
import { usePresentation, type PresentationAdapter } from '../core/presentation';
import { chapterNumbers } from '../core/chapters';
import { ChapterAxis, type AxisChapter } from '../core/axis/ChapterAxis';
import { axisCounter, flatIndex } from '../core/axis/axis';
import { t, tx, type BilingualText } from '../../i18n';
import { NotationContext, renderRich, speakable } from '../../lib/rich-text';
import type { MathSceneExt } from './index';
import type { MathChapterState, MathSceneData, MisconceptionCode, ModelView } from './schema';
import { createMathUi } from './ui';
import { createController } from './controller';
import { lessonBeatsOf, lessonCaptionOf, type LessonBeat } from './lib/beats';
import { beatCount, viewsFor } from './lib/lesson';
import { answered } from './lib/check';
import type { Action } from './lib/state';
import { cardValue, workingLines } from './lib/working';
import { formatFrac } from './lib/fraction';
import { clockText } from './lib/value';
import { Defs } from './stage/svg';
import { StageContent } from './stage/Stage';
import { SPECIMEN_ANGLE, SPECIMEN_CUBES, SPECIMEN_ARRAY, SPECIMEN_BLOCKS, SPECIMEN_CHART, SPECIMEN_CLOCK, SPECIMEN_DECIMAL, SPECIMEN_DIAL, SPECIMEN_GRID, SPECIMEN_NET, SPECIMEN_SYMMETRY, SPECIMEN_TOWERS, SPECIMEN_AMOUNTS } from './stage/specimens';
import { isSymmetryModel } from './lib/symmetry-tasks';
import { symmetryPlateRows } from './hud/cards/SymmetryCard';
import type { NetShown } from './stage/NetModel';
import { NetTools, Tray, PracticeSummary } from './lazy-ui';
import { foldOf, lessonSolids, netItems } from './lib/net-view';
import { solidName } from './lib/net-description';
import { isDecimalModel } from './lib/decimal-tasks';
import { isPlaceMat } from './lib/sum-tasks';
import { beatCounts, beatFraction, beatPair, beatShape, beatTime } from './stage/beat-info';
import { PHONE_GAP, spanAt, useStageLayout, type LayoutMode, type Rect } from './stage/layout';
import { fitTransform, paintedBox } from './stage/fit';
import { partsAreNarrow } from './tray/parts';
import { KeypadFoldContext } from './tray/keypad-fold';
import { Card, CARD_TITLE, cardKindOf, type CardKind } from './hud/cards';
import { anglePlateRows, cubePlateRows, decimalPlateRows, measurePlateRows, netPlateRows, valuePlateRows } from './hud/plate';
import { dataPlateRows } from './hud/data-plate';
import { lessonUnits } from './lib/measure-working';
import { factsOf, figureOf } from './lib/grid';
import type { GridModelSpec, Model } from './schema';
import { isFractionModel } from './lib/check';
import { MathOverlay } from './hud/Overlay';
import { StoryText } from './hud/StoryText';
import { isAmounts } from './lib/amounts';
import { BeatLine } from './hud/BeatLine';
import { ChapterIndex } from './hud/ChapterIndex';
import { PlateBlock, modelRows, type PlateRow } from './hud/PlateBlock';
import './math-scene.css';

const both = (key: Parameters<typeof t>[1]): BilingualText => ({ en: t('en', key), zh: t('zh', key) });
const UP = (s: string) => s.toLocaleUpperCase('en');
const VIEW_KEY: Record<ModelView, Parameters<typeof t>[1]> = {
  bar: 'math.view.bar',
  circle: 'math.view.circle',
  numberline: 'math.view.numberline',
  wall: 'math.view.wall',
  barmodel: 'math.view.barmodel',
  grid: 'math.view.grid',
  array: 'math.view.array',
  blocks: 'math.view.blocks',
  clock: 'math.view.clock',
  timeline: 'math.view.timeline',
  'decimal-grid': 'math.view.decimalGrid',
  'place-value': 'math.view.placeValue',
  money: 'math.view.money',
  instrument: 'math.view.instrument',
  straight: 'math.view.straight',
  net: 'math.view.net',
  angle: 'math.view.angle',
  cubes: 'math.view.cubes',
  amounts: 'math.view.amounts',
  chart: 'math.view.chart',
};
const SPECIMEN_VIEWS: ModelView[] = ['bar', 'circle', 'numberline', 'wall'];

/** The plate's rows for a grid: unit, squares laid, sides walked or traced (the child's on a check). */
function gridRows(m: GridModelSpec, state: { tiles: string[]; edges: string[] } | null): PlateRow[] {
  const f = figureOf(m);
  const facts = f ? factsOf(f) : null;
  const tiles = f ? m.tiles?.[f.id] : undefined;
  const walk = f ? m.walk?.[f.id] : undefined;
  const squares = state ? state.tiles.length : facts && tiles !== undefined ? (tiles === 'all' ? facts.whole + facts.halfCount : typeof tiles === 'number' ? tiles : (tiles.count ?? 0)) : null;
  const sides = state ? state.edges.length : facts && walk !== undefined ? (walk === 'all' ? facts.walk.length : walk) : null;
  return [
    { key: 'math.plate.model', value: 'GRID' },
    { key: 'math.plate.unit', value: m.unit === 'unit' ? 'UNIT' : m.unit.toUpperCase() },
    { key: 'math.plate.squares', value: squares === null ? '—' : String(squares) },
    { key: 'math.plate.sides', value: sides === null ? '—' : String(sides), on: true },
  ];
}
/** A beat's model change settles (the stage is SVG: a short ease). */
const BEAT_SETTLE_MS = 650;
/** Below this stage width the control panel is folded (the model's room between the HUD columns would be under ~300 px). */
const NARROW_STAGE = 860;
/** Between a word problem's text and its drawing. */
const STORY_GAP = 12;
/** Height of the number-sentence line under the model. */
const EQUATION_H = 58;
/**
 * A phone's least stage above the docked tray: shorter than this, the check opens with its keypad folded (tray/keypad-fold.ts) and
 * no number sentence stands under the model (its 44 px fold is the model's).
 */
const SHORT_STAGE = 180;
/**
 * Checks whose drawing may be shrunk to fit a phone's stage (stage/fit.ts): nothing on it is placed by the pointer's position
 * (only read, or tapped as a whole part), so a scaled drawing answers taps as it did.
 */
const SCALED_KINDS: ReadonlySet<string> = new Set(['input', 'choose', 'order']);
const SCALED_MODELS: ReadonlySet<string> = new Set(['blocks', 'money', 'place-value', 'decimal-grid', 'chart', 'cubes', 'amounts']);
/** Space kept between the card's edge tab and the docked tray under it. */
const TAB_GAP = 8;
/** Height of a net's FOLD slider and turn buttons at the stage's bottom right (docs/39 §3.5). */
const NET_TOOLS_H = 56;
/** The sentence's side padding (math-scene.css), and how far its type may shrink before it wraps. */
const EQUATION_PAD = 12;
const EQUATION_MIN_SCALE = 0.72;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Saved = { chapter: string | null; beat: number; model: ModelView | null };

function useMedia(query: string): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setOn(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return on;
}

export default function MathSceneView({ data, chapters, locale }: EngineViewProps) {
  const file = data as MathSceneData;
  const lesson = file.lesson;
  const store = useSceneStore<MathSceneExt>();
  const { hud, actions } = useSceneContext();
  const [ui] = useState(createMathUi);
  const practiceChapter = useMemo(() => chapters.find((c) => (c.state as MathChapterState).practice)?.id ?? null, [chapters]);
  const numbers = useMemo(() => chapterNumbers(chapters), [chapters]);
  const ctl = useMemo(
    () =>
      createController(lesson, store, ui, practiceChapter, {
        // Below 1024 px the reader is a sheet and the check sits on the stage instead.
        openReader: () => actions.setReader(true),
      }),
    [lesson, store, ui, practiceChapter, actions],
  );
  const defs = `ms${useId().replace(/[^a-z0-9]/gi, '')}`;

  const s = useScene<MathSceneExt, Saved>((st) => ({ chapter: st.chapter, beat: st.beat, model: st.model }));
  const u = useStore(ui);
  const cur = ctl.current();
  const { place, practice, slot, task, run, step } = cur;
  const background = place.kind === 'background';
  // A lesson on the square grid (area and perimeter): its own card, plate rows, specimen and no fraction assists.
  const gridLesson = useMemo(() => lesson.steps.some((x) => x.beats.some((b) => b.model.kind === 'grid')), [lesson]);
  // A lesson on decimals (it draws the hundred grid, the decimal chart or line, money) also draws bars, but it is not a fraction lesson.
  const decimalLesson = useMemo(() => lesson.steps.some((x) => x.beats.some((b) => isDecimalModel(b.model))), [lesson]);
  // A lesson on reading instruments (docs/32): its background shows the dial at 0, its spec table the units.
  const measureLesson = useMemo(() => lesson.steps.some((x) => x.beats.some((b) => b.model.kind === 'instrument')), [lesson]);
  // A lesson on nets and solids (docs/39 §3.7): its background shows a cube net folded half way, its spec table the solids.
  const netLesson = useMemo(() => lesson.steps.some((x) => x.beats.some((b) => b.model.kind === 'net')), [lesson]);
  // A lesson on charts (docs/77) or averages (docs/78, towers of blocks): its own card, plate rows and specimen.
  const chartLesson = useMemo(() => lesson.steps.some((x) => x.beats.some((b) => b.model.kind === 'chart')), [lesson]);
  const averageLesson = useMemo(() => chartLesson && lesson.steps.some((x) => x.beats.some((b) => b.model.kind === 'chart' && (b.model.stack || b.model.pooled))), [lesson, chartLesson]);
  // A lesson on line symmetry (docs/79 §3.4): its background shows the house folded part of the way, its card SYMMETRY.
  const symmetryLesson = useMemo(() => lesson.steps.some((x) => x.beats.some((b) => isSymmetryModel(b.model))), [lesson]);
  // The fraction assists (S / E / N, labels) and specimen belong to a lesson on fractions; another lesson's background shows its first model.
  // A lesson on angles (docs/76 §3.3): its background shows a 50° angle with the protractor laid on it.
  const angleLesson = useMemo(() => lesson.steps.some((x) => x.beats.some((b) => b.model.kind === 'angle')), [lesson]);
  // A lesson on volume (docs/81 §3.5): its background shows 3 × 2 × 2 cubes, the top layer lifted; its spec table the cubic units.
  const volumeLesson = useMemo(() => lesson.steps.some((x) => x.beats.some((b) => b.model.kind === 'cubes')), [lesson]);
  // A lesson on word problems (docs/97): its background shows two bars compared.
  const storyLesson = useMemo(() => lesson.steps.some((x) => x.beats.some((b) => isAmounts(b.model))), [lesson]);
  const fractionLesson = useMemo(() => !decimalLesson && !chartLesson && lesson.steps.some((x) => x.beats.some((b) => isFractionModel(b.model))), [lesson, decimalLesson]);
  const firstKind = lesson.steps[0]?.beats[0]?.model.kind ?? 'bar';
  // A lesson that opens on the place-value mat (docs/96): its background shows 234 in blocks.
  const first = lesson.steps[0]?.beats[0]?.model;
  const columnLesson = first?.kind === 'blocks' && isPlaceMat(first);
  const specimenModel: Model | null = fractionLesson ? null : storyLesson ? SPECIMEN_AMOUNTS : volumeLesson ? SPECIMEN_CUBES : angleLesson ? SPECIMEN_ANGLE : chartLesson ? (averageLesson ? SPECIMEN_TOWERS : SPECIMEN_CHART) : symmetryLesson ? SPECIMEN_SYMMETRY : netLesson ? SPECIMEN_NET : measureLesson ? SPECIMEN_DIAL : decimalLesson ? SPECIMEN_DECIMAL : firstKind === 'grid' ? SPECIMEN_GRID : columnLesson ? SPECIMEN_BLOCKS : firstKind === 'array' || firstKind === 'blocks' || firstKind === 'numberline' ? SPECIMEN_ARRAY : firstKind === 'clock' || firstKind === 'timeline' ? SPECIMEN_CLOCK : null;
  const lessonCard: CardKind = fractionLesson ? 'fraction' : chartLesson ? (averageLesson ? 'average' : 'chart') : cardKindOf(specimenModel, null, 'fraction');
  const assists = fractionLesson;
  const explain = slot.kind === 'explain' ? slot.beat : null;
  const number = (id: string | null) => {
    const c = chapters.find((x) => x.id === id);
    return c?.kind === 'background' ? t(locale, 'chapter.backgroundShort') : String(numbers.get(id ?? '') ?? 0).padStart(2, '0');
  };
  const chapterNo = number(s.chapter);
  const hudOn = useHud((h) => h.hud);
  const labelsOn = useHud((h) => h.labels);
  const axisOpen = useHud((h) => h.panelsOpen);
  const legendsOpen = useHud((h) => h.legendsOpen);
  const folds = useHud((h) => `${h.leftColumn}|${h.plateOpen}|${h.legendsOpen}|${h.cardOpen}|${h.stageOnly}`);
  const coarse = useMedia('(pointer: coarse)');
  // Reduced motion: a beat that moves things in place (the array, the blocks) is redrawn and faded in instead.
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  const phone = useMedia('(max-width: 759px)');
  // Below 1024 px the reader is a sheet over the stage: the check tray docks on the stage above the axis.
  const sheet = useMedia('(max-width: 1023px)');

  // Labels (L) name every part 1/n: an assist the reader switches on, so the lesson starts without them.
  useEffect(() => hud.setState({ labels: false }), [hud]);

  /* ---------- entering a chapter draws its check; a beat past the end shows the last one ---------- */
  useEffect(() => {
    ctl.visit(s.chapter);
    // The presentation says for itself which beat is the summary (it may have just entered this chapter on it).
    if (!ui.getState().presenting) ui.setState({ summary: false });
  }, [s.chapter, ctl, ui]);
  useEffect(() => {
    const n = beatCount(place);
    if (s.beat > n - 1) store.getState().patch({ beat: n - 1 });
  }, [s.beat, place, store]);

  /* ---------- the view on a check: the VIEW group's model, else the task's own ---------- */
  const views = task && slot.kind === 'check' ? viewsFor(step, task) : background && fractionLesson ? SPECIMEN_VIEWS : [];
  const view: ModelView = task ? (s.model && views.includes(s.model) ? s.model : task.model.kind) : !fractionLesson && specimenModel ? specimenModel.kind : (s.model ?? 'bar');

  /* ---------- the flat list of beats (axis ticks, `,` / `.`) ---------- */
  const flat = useMemo(() => chapters.flatMap((c) => Array.from({ length: ctl.beatCount(c.id) }, (_, index) => ({ chapter: c.id, index }))), [chapters, ctl]);

  /* ---------- PRESENTATION: beats from the data (explanation beats, then the check) ---------- */
  const beatsOf = useMemo(() => lessonBeatsOf(lesson, chapters), [lesson, chapters]);
  const adapter: PresentationAdapter<LessonBeat, Saved> = {
    beatsOf,
    captionOf: lessonCaptionOf,
    renderCaption: (b, l) => renderRich(tx(b.caption, l), l),
    applyBeat: (b, { instant }) => {
      const spec = b.spec;
      const st = store.getState();
      // The summary beat stays on the last question (its index is one past it).
      st.applyState({ chapter: b.chapter, beat: spec ? (spec.kind === 'summary' ? spec.index - 1 : spec.index) : 0, model: null }, { instant });
      ui.setState({ summary: spec?.kind === 'summary' });
      const { task: now } = ctl.current();
      if (now && (spec?.kind === 'check' || spec?.kind === 'question') && !(practice && ui.getState().practice[now.id])) ctl.reset(now);
      return instant ? undefined : new Promise<void>((resolve) => window.setTimeout(resolve, BEAT_SETTLE_MS));
    },
    gate: (b) => {
      if (b.spec?.kind !== 'check' && b.spec?.kind !== 'question') return null;
      const open = () => {
        const { task: now } = ctl.current();
        if (!now) return true;
        const r = ui.getState().runs[now.id];
        return ui.getState().skipped[now.id] === true || (!!r && (r.done || r.revealed));
      };
      return new Promise<void>((resolve) => {
        if (open()) return resolve();
        const stop = ui.subscribe(() => {
          if (open()) {
            stop();
            resolve();
          }
        });
      });
    },
    onEnter: () => ui.setState({ presenting: true, skipped: {} }),
    saveState: () => ({ chapter: store.getState().chapter, beat: store.getState().beat, model: store.getState().model }),
    restoreState: (saved) => {
      ui.setState({ presenting: false, summary: false });
      store.getState().applyState(saved, { instant: false });
    },
    cardActions:
      u.presenting && task && run && !u.summary ? <Tray ctl={ctl} task={task} run={run} where={null} practice={practice} pool={step?.pool.length} compact captioned={practice} narrow={coarse} locale={locale} /> : undefined,
  };
  const presentation = usePresentation(adapter);
  const { presenting, isPresenting, status: presentationStatus, controls: beatControls, start: startPresentation, stop: stopPresentation } = presentation;

  /** `,` / `.` and the beat line's ‹ ›: one beat back / on, across chapters; in the presentation, its own step. */
  const beatStep = useCallback(
    (direction: 1 | -1) => {
      if (isPresenting()) {
        const now = beatControls.current();
        const all = presentation.beats;
        const i = now ? all.findIndex((b) => b.chapter === now.chapter && b.index === now.beat) + direction : -1;
        if (i >= 0 && i < all.length) beatControls.go(i, { instant: false });
        return;
      }
      const st = store.getState();
      const i = flatIndex(flat, st.chapter, Math.min(st.beat, ctl.beatCount(st.chapter ?? '') - 1)) + direction;
      const target = flat[i];
      if (target) ctl.goToBeat(target.chapter, target.index);
    },
    [isPresenting, beatControls, presentation.beats, store, flat, ctl],
  );
  const at = flatIndex(flat, s.chapter, cur.beat);

  /* ---------- `<Beat n>` links in the body: the one on show is marked ---------- */
  useEffect(() => {
    for (const el of document.querySelectorAll<HTMLElement>('[data-task^="beat-"]')) {
      if (el.dataset.task === `beat-${cur.beat + 1}` && slot.kind === 'explain') el.setAttribute('aria-current', 'step');
      else el.removeAttribute('aria-current');
    }
  }, [cur.beat, slot.kind, s.chapter]);

  /* ---------- layout ---------- */
  const rootRef = useRef<HTMLDivElement>(null);
  const trayRef = useRef<HTMLDivElement>(null);
  const mode: LayoutMode = presenting ? 'present' : hudOn ? 'hud' : 'bare';
  const L = useStageLayout(rootRef, trayRef, mode, `${s.chapter}|${cur.beat}|${u.summary}|${run?.state.phase}|${run?.feedback?.tone}|${sheet}|${locale}|${folds}`);
  // A stage too narrow for the model between the HUD columns (the reader open beside it on a 1024–1279 px screen): the control
  // panel folds behind its button, as on a phone, so the card's column ends high and the model takes the stage under it.
  const narrowStage = L.w > 0 && L.w < NARROW_STAGE;

  // The docked tray's band in the HUD grid (math-scene.css): the left and right columns end above it.
  const docked = sheet && !presenting && !(practice && u.summary) && !!task && !!run;
  const checkOpen = docked && !!run && !run.done && !run.revealed;
  // Measured after every render of the view, and again when the tray itself commits (`onLayout`): the tray is lazy and so
  // are the pictures in its options, so its content can arrive in a later commit of its own Suspense boundary, after the
  // view measured an empty dock. A band left at 0 then lets the PLATE run under the tray until something re-renders the view.
  const syncTaskBand = useCallback(() => {
    const scene = rootRef.current?.closest<HTMLElement>('.atlas-scene');
    if (!scene) return;
    const h = docked && trayRef.current ? `${Math.ceil(trayRef.current.offsetHeight)}px` : '0px';
    if (scene.style.getPropertyValue('--task-h') !== h) scene.style.setProperty('--task-h', h);
    // A short phone folds the title block's chapter squares while the docked tray holds a check still to answer; they come back
    // once it is answered (right, or shown) or the tray leaves; the title keeps to one line while the tray is docked (math-scene.css,
    // docs/08 §2).
    scene.toggleAttribute('data-check-open', checkOpen);
    scene.toggleAttribute('data-task-docked', docked);
    // The card's edge tab (a phone) hangs from the HUD, not from the right column: on a short screen it ends above the tray
    // (math-scene.css), never shorter than a finger.
    const tab = scene.querySelector<HTMLElement>('.atlas-card__tab');
    const room = docked && trayRef.current && tab ? `${Math.max(44, Math.floor(trayRef.current.getBoundingClientRect().top - tab.getBoundingClientRect().top - TAB_GAP))}px` : '';
    if (scene.style.getPropertyValue('--tab-room') !== room) {
      if (room) scene.style.setProperty('--tab-room', room);
      else scene.style.removeProperty('--tab-room');
    }
  }, [docked, checkOpen]);
  useLayoutEffect(syncTaskBand);
  useEffect(() => {
    const scene = rootRef.current?.closest<HTMLElement>('.atlas-scene');
    return () => {
      scene?.style.removeProperty('--task-h');
      scene?.style.removeProperty('--tab-room');
      scene?.removeAttribute('data-check-open');
      scene?.removeAttribute('data-task-docked');
    };
  }, []);

  /* ---------- the docked tray's keypad on a phone: folded while the check opens, where it would leave the model under SHORT_STAGE ---------- */
  const keysAt = `${task?.id ?? ''}|${Math.round(L.w)}`;
  const [keys, setKeys] = useState<{ at: string; open: boolean } | null>(null);
  const keysFold = checkOpen && keys?.at === keysAt ? keys : null;
  useLayoutEffect(() => {
    const dock = trayRef.current;
    const root = rootRef.current;
    if (!checkOpen || keysFold || !dock || !root || L.w >= 760 || L.free.h <= 0 || L.free.h >= SHORT_STAGE || !dock.querySelector('.ms-keypad')) return;
    // The stage as measured for this very tray, not for the one before it.
    if (Math.abs(dock.getBoundingClientRect().top - root.getBoundingClientRect().top - PHONE_GAP - L.floor) > 1) return;
    setKeys({ at: keysAt, open: false });
  });
  const keypadFold = useMemo(() => (keysFold ? { open: keysFold.open, set: (open: boolean) => setKeys({ at: keysAt, open }) } : null), [keysFold, keysAt]);

  /* ---------- what the stage draws ---------- */
  const practiceLocked = practice && !!task && !!u.practice[task.id];
  const modes = {
    symbol: u.modes.symbol && !practice,
    equivalent: u.modes.equivalent && !practice,
    numberline: u.modes.numberline && !practice && view !== 'numberline',
    labels: labelsOn && !practice,
  };
  // On a phone the read-scale boxes already show the child's quantity. Keep
  // the height for the instrument instead of repeating that quantity below it.
  const phoneReading = sheet && L.w < 760 && task?.kind === 'read-scale';
  // A short phone with the check tray docked (its keypad up): the stage left above the tray is the model's alone.
  const phoneShort = docked && L.w < 760 && L.free.h > 0 && (!!keysFold || L.free.h < SHORT_STAGE);
  // A phone's check whose drawing outgrows the stage above the docked tray (a model at its least size) is shrunk to fit, or not
  // drawn when that would leave it too small to read; the number sentence under it gives way first (`crowded`, for this check on
  // this stage). Only drawings the child does not point into: a model dragged or tapped by position keeps its own layout.
  const fitting = docked && L.w < 760 && !!task && task.kind !== 'draw-iso' && (SCALED_KINDS.has(task.kind) || SCALED_MODELS.has(task.model.kind));
  const crowdKey = fitting ? `${task.id}|${Math.round(L.free.w)}|${Math.round(L.free.h)}` : '';
  const [crowded, setCrowded] = useState('');
  const equation = phoneReading || phoneShort || (fitting && crowded === crowdKey) ? null : explain ? (explain.equation ?? (explain.words ? tx(explain.words, locale) : null)) : task && run && !practice ? (workingLines(task, run.state, locale, run.done, lesson.notation).at(-1) ?? null) : null;

  /* ---------- a net's FOLD slider and turns (docs/39 §3.5): this beat's or this check's, gone on the next ---------- */
  const netAt = `${s.chapter}|${cur.beat}|${task?.id ?? ''}`;
  const netHeld = u.net.at === netAt ? u.net : null;
  const netModel: Model | null = task ? task.model : explain ? explain.model : background ? specimenModel : null;
  const netSpec = netModel?.kind === 'net' && !netModel.set ? (netItems(netModel)[0] ?? null) : null;
  // A check's fold opens after its first check or the second hint, never in the practice; a net to complete folds on Check.
  const netLocked = !!task && !!run && (practice || (!run.done && !(run.attempts.length > 0 || run.hints >= 2)));
  const netFoldable = !!netSpec && netSpec.solid.type !== 'sphere' && task?.kind !== 'complete-net';
  const netTools = !!netSpec && !presenting && hudOn && !(practice && u.summary);
  const netFold = netLocked ? null : (netHeld?.fold ?? null);
  // What the card and the plate report: a check folded up to stay (right, or shown) is folded.
  const netShownFold = task && u.netPlay?.id === task.id && u.netPlay.stay ? 1 : netFold;
  const netTurn = netHeld?.turn ?? null;
  const netShown = useRef<NetShown | null>(null);
  // Another beat or check: the slider and the turns go back to its own (never kept, never in the URL).
  useEffect(() => ui.setState({ net: { at: netAt, fold: null, turn: null } }), [netAt, ui]);
  const netHold = {
    fold: netFold,
    turn: netTurn,
    // About half the stage's height at most (docs/39 §3.2: 40–55 % on a large screen).
    maxH: Math.max(260, L.h * 0.5),
    play: task && u.netPlay?.id === task.id ? { n: u.netPlay.n, stay: u.netPlay.stay } : null,
    onShow: (info: NetShown) => {
      netShown.current = info;
    },
  };
  /* ---------- a word problem's text over its drawing (docs/97 §3.2): it takes its height from the model's ---------- */
  const story = explain?.story && !showSummaryOf(practice, u.summary) ? explain.story : null;
  const storyRef = useRef<HTMLDivElement>(null);
  const [storyH, setStoryH] = useState(0);
  useLayoutEffect(() => {
    const h = storyRef.current ? Math.ceil(storyRef.current.offsetHeight) + STORY_GAP : 0;
    if (h !== storyH) setStoryH(h);
  });
  const toolsH = netTools ? 44 + (legendsOpen ? NET_TOOLS_H : 0) : 0;
  const equationH = equation ? (presenting ? 0 : 44) + (presenting || legendsOpen ? EQUATION_H : 0) : 0;
  const modelBox: Rect = { ...L.free, y: L.free.y + storyH, h: Math.max(0, L.free.h - storyH - equationH - toolsH) };
  const fitRef = useRef<SVGGElement>(null);
  useLayoutEffect(() => {
    const g = fitRef.current;
    if (!g) return;
    const refit = () => {
      g.removeAttribute('transform');
      g.style.removeProperty('display');
      const painted = fitting ? paintedBox(g) : null;
      if (!painted) return;
      if (equation && painted.y + painted.h > modelBox.y + modelBox.h + 1) {
        setCrowded(crowdKey);
        return;
      }
      const fit = fitTransform(painted, modelBox);
      if (fit === null) g.style.display = 'none';
      else if (fit) g.setAttribute('transform', fit);
    };
    // A drawing still moving in (its bars rising, its parts sliding) is measured where it comes to rest.
    const moving = fitting ? (g.parentElement?.getAnimations({ subtree: true }) ?? []).filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity) : [];
    if (moving.length === 0) {
      refit();
      return;
    }
    let live = true;
    void Promise.allSettled(moving.map((a) => a.finished)).then(() => live && refit());
    return () => {
      live = false;
    };
  });
  // The sentence sits right under the drawing (its bounding box), not at the foot of the free rectangle.
  const drawingRef = useRef<SVGGElement>(null);
  const [, setStageVersion] = useState(0);
  const stageReady = useCallback(() => setStageVersion((n) => n + 1), []);
  const [equationTop, setEquationTop] = useState(0);
  useLayoutEffect(() => {
    const g = drawingRef.current;
    // A net's sentence stays at the foot (its drawing moves as it folds): no measuring every frame.
    if (!g || !equation || netModel?.kind === 'net') return;
    // Bars that slide to their places say where they will end; measured now, they would be on their way.
    const foot = fitting ? null : g.querySelector('[data-foot]')?.getAttribute('data-foot');
    const bb = foot ? null : g.getBBox();
    const top = Math.round(Math.min(modelBox.y + modelBox.h, Math.max(modelBox.y, (bb ? bb.y + bb.height : Number(foot)) + 10)));
    if (top !== equationTop) setEquationTop(top);
  });
  // The sentence's box: at least the model's width, as wide as its text needs where the HUD leaves room at that height
  // (centred on the model when it can be), its type a little smaller and then wrapped only past that; never clipped.
  const measureRef = useRef<HTMLSpanElement>(null);
  const [equationW, setEquationW] = useState(0);
  useLayoutEffect(() => {
    const w = measureRef.current ? Math.ceil(measureRef.current.getBoundingClientRect().width) : 0;
    if (w !== equationW) setEquationW(w);
  });
  // A web font that arrives later changes the sentence's width: measure again then.
  const [, setFontsLoaded] = useState(0);
  useEffect(() => {
    const fonts = document.fonts;
    const again = () => setFontsLoaded((n) => n + 1);
    fonts?.addEventListener('loadingdone', again);
    return () => fonts?.removeEventListener('loadingdone', again);
  }, []);
  // A net's sentence sits at the foot of its box: the drawing folds, turns and settles, the sentence stays put.
  const eqTop = netModel?.kind === 'net' ? modelBox.y + modelBox.h : equationTop || modelBox.y + modelBox.h;
  const eqCentre = L.free.x + L.free.w / 2;
  const eqSpan = spanAt(L, eqTop, equationH, eqCentre);
  const eqNeed = equationW + 2 * EQUATION_PAD;
  const eqRoom = eqSpan.w >= L.free.w ? eqSpan : { x: L.free.x, w: L.free.w };
  const eqBoxW = Math.min(eqRoom.w, Math.max(L.free.w, eqNeed));
  const eqBoxX = clamp(eqCentre - eqBoxW / 2, eqRoom.x, eqRoom.x + eqRoom.w - eqBoxW);
  const eqScale = equationW > 0 && eqNeed > eqBoxW ? Math.max(EQUATION_MIN_SCALE, (eqBoxW - 2 * EQUATION_PAD) / equationW) : 1;
  const eqWrap = equationW > 0 && equationW * eqScale + 2 * EQUATION_PAD > eqBoxW + 0.5;
  const value = task && run ? cardValue(task, run.state, run.done) : explain ? beatFraction(explain) : background && fractionLesson ? { n: 3, d: 4 } : null;
  /** The model on show (a check's, a beat's, the specimen's): it picks the card and the plate rows. */
  const modelOnShow: Model | null = task ? task.model : explain ? explain.model : background ? specimenModel : null;
  const gridOnShow: GridModelSpec | null = modelOnShow?.kind === 'grid' ? modelOnShow : null;
  /** Sizes in degrees: not in a step without them (right angles only), nor in its check. */
  const degreesOn = step?.limits?.degrees !== false;
  // A lesson on charts keeps its own card throughout (a strip of equal parts is the averages' model drawing, not a fraction).
  const cardKind: CardKind = showSummaryOf(practice, u.summary) || chartLesson ? lessonCard : cardKindOf(modelOnShow, task, lessonCard);

  /* ---------- HUD registration ---------- */
  const canCheck = !!task && !!run && !run.done && answered(task, run.state);
  const commands: SceneCommand[] = [
    { id: 'check', key: 'c', label: t(locale, 'math.cmd.check'), disabled: !canCheck, run: () => ctl.check() },
    { id: 'hint', key: 'i', label: t(locale, 'math.cmd.hint'), disabled: !ctl.canHint(), run: () => ctl.hint() },
    { id: 'undo', key: 'u', label: t(locale, 'math.cmd.undo'), disabled: !ctl.canUndo(), run: () => ctl.undo() },
  ];
  const count = beatCount(place);
  const status = practice
    ? [`${UP(t('en', 'math.status.practice'))} ${cur.beat + 1}/${count}`, UP(t('en', 'math.status.assistsOff'))]
    : slot.kind === 'check' && run
      ? [UP(t('en', 'math.check.title')), ...(value ? [`${UP(t('en', 'math.status.value'))} ${formatFrac(value)}`] : []), ...(run.done ? [UP(t('en', 'math.status.done'))] : [])]
      : explain
        ? [`${UP(t('en', 'math.beat.label'))} ${cur.beat + 1}/${count - 1}`, ...(value ? [`${UP(t('en', 'math.status.value'))} ${formatFrac(value)}`] : [])]
        : [`${UP(t('en', 'math.status.specimen'))} ${fractionLesson ? '3/4' : storyLesson ? '50 AND 30' : volumeLesson ? '12 CUBES' : angleLesson ? 'ANGLE · 50°' : chartLesson ? (averageLesson ? '3 TOWERS · AVERAGE 4' : 'BAR GRAPH · 1 GRIDLINE = 1') : symmetryLesson ? `HOUSE · FOLD ${Math.round((SPECIMEN_SYMMETRY.fold?.t ?? 0) * 100)} %` : netLesson ? 'CUBE NET · FOLD 50 %' : measureLesson ? '0 G' : decimalLesson ? '0.35' : gridLesson && firstKind === 'grid' ? '4 × 3' : specimenModel?.kind === 'clock' ? clockText(specimenModel.time, 'face', lesson.notation) : columnLesson ? '234' : '3 × 4'}`];
  const [cardExpanded, setCardExpanded] = useState(false);
  const specRows = useMemo<SpecRow[]>(
    () => [
      { id: 'steps', label: both('math.spec.steps'), value: String(lesson.steps.length).padStart(2, '0'), mono: true, source: 'ref' },
      { id: 'beats', label: both('math.spec.beats'), value: String(lesson.steps.reduce((n, x) => n + x.beats.length, 0)), mono: true },
      { id: 'checks', label: both('math.spec.checks'), value: `${lesson.steps.length} × ${Math.min(...lesson.steps.map((x) => x.pool.length))}–${Math.max(...lesson.steps.map((x) => x.pool.length))}`, mono: true },
      { id: 'practice', label: both('math.spec.practice'), value: String(lesson.practice.length), mono: true },
      ...(fractionLesson
        ? [{ id: 'denominators', label: both('math.spec.denominators'), value: '≤ 12', mono: true, source: 'ref' as const }]
        : symmetryLesson
          ? [{ id: 'lines', label: both('math.spec.lines'), value: 'UPRIGHT · ACROSS · SLANTED', mono: true, source: 'ref' as const }]
        : volumeLesson
          ? [{ id: 'units', label: both('math.spec.units'), value: 'cm³ · m³ · ℓ · ml', mono: true, source: 'ref' as const }]
        : netLesson
          ? [{ id: 'solids', label: both('math.spec.solids'), value: lessonSolids(lesson).map((c) => solidName(c, 'en')).join(' · '), mono: true, source: 'ref' as const }]
        : measureLesson
          ? [{ id: 'units', label: both('math.spec.units'), value: lessonUnits(lesson), mono: true, source: 'ref' as const }]
        : decimalLesson
          ? [{ id: 'places', label: both('math.spec.places'), value: '≤ 3', mono: true, source: 'ref' as const }]
          : gridLesson && firstKind === 'grid'
          ? [{ id: 'units', label: both('math.spec.units'), value: 'cm · m · cm² · m²', mono: true, source: 'ref' as const }]
          : maxNumber(lesson) !== null
            ? [{ id: 'numbers', label: both('math.spec.numbers'), value: `≤ ${maxNumber(lesson)}`, mono: true, source: 'ref' as const }]
            : []),
    ],
    [lesson, gridLesson, fractionLesson, decimalLesson, measureLesson, netLesson, symmetryLesson, firstKind, chartLesson, volumeLesson],
  );

  const controls = useMemo<SceneControls>(() => {
    const presets: ScenePreset[] = views.map((v) => ({ id: v, label: both(VIEW_KEY[v]), title: both(VIEW_KEY[v]) }));
    const modeItems: SceneMode[] = [
      // The S / E / N assists are about fractions: a lesson on the grid, whole numbers or time has none.
      ...(!assists
        ? []
        : [
            { id: 'symbol', key: 's', label: t(locale, 'math.mode.symbol'), on: modes.symbol, disabled: practice },
            { id: 'equivalent', key: 'e', label: t(locale, 'math.mode.equivalent'), on: modes.equivalent, disabled: practice },
            { id: 'numberline', key: 'n', label: t(locale, 'math.mode.numberline'), on: modes.numberline, disabled: practice || view === 'numberline' },
          ]),
      { id: 'presentation', key: 'p', label: t(locale, 'present.mode'), on: presenting, tone: 'signal', status: presentationStatus, phone: false },
    ];
    return {
      ...(presets.length > 0
        ? {
            presets: {
              items: presets,
              set: (id: string) => ctl.setView(id as ModelView),
              current: views.includes(view) ? view : null,
              status: `${UP(t('en', 'math.status.model'))} ${UP(t('en', VIEW_KEY[view]))}`,
            },
          }
        : {}),
      modes: {
        items: modeItems,
        set: (id, on, { instant }) => {
          if (id === 'presentation') {
            if (on) startPresentation(null, instant);
            else stopPresentation(true);
            return;
          }
          if (id === 'symbol' || id === 'equivalent' || id === 'numberline') ui.setState((x) => ({ modes: { ...x.modes, [id]: on } }));
        },
      },
      // Labels are an assist (each part named 1/n): none in the practice, none outside a fraction lesson.
      labels: !practice && assists,
      commands,
      specRows,
      status,
      card: both(CARD_TITLE[cardKind]),
      cardToggle: { expanded: cardExpanded, set: setCardExpanded },
      beats: beatControls,
      beatStep,
      goToTask: (id) => ctl.goToTask(id),
      escape: () => {
        if (isPresenting()) {
          stopPresentation(true);
          return true;
        }
        return false;
      },
      test: {
        task: () => ctl.info(),
        tasks: () => ctl.tasks(),
        goToTask: (stepId: string, i: number, options?: { instant?: boolean }) => ctl.goToTaskAt(stepId, i, options?.instant ?? false),
        goToBeat: (chapter: string, i: number) => ctl.goToBeat(chapter, i - 1),
        another: () => ctl.another(),
        skip: () => ctl.skip(),
        solve: () => ctl.solve(),
        answer: (code: MisconceptionCode | 'correct') => ctl.answer(code),
        act: (action: Action) => ctl.act(action),
        practice: () => ctl.practiceInfo(),
        // A net on show (docs/39 §3.7): what it shows, and a fold to hold it at (a frame of the folding).
        net: () => netShown.current,
        setFold: (fold: number) => ui.setState({ net: { at: netAt, fold, turn: netTurn } }),
      },
    };
    // `commands`, `status` and the modes are rebuilt from state every render; the deps below cover what they read.
  }, [ctl, ui, u, s, run, task, view, views.join(','), practice, presenting, presentationStatus, beatControls, beatStep, isPresenting, startPresentation, stopPresentation, specRows, cardExpanded, locale, labelsOn, canCheck, assists, cardKind]);
  useSceneControls(controls);

  /* ---------- the chapter axis ---------- */
  const axisChapters = useMemo<AxisChapter[]>(
    () =>
      chapters.map((c) => {
        const beats = beatsOf(c)?.filter((b) => b.kind !== 'summary');
        return {
          id: c.id,
          number: number(c.id),
          title: tx(c.title, locale),
          beats: beats ? beats.map((b) => lessonCaptionOf(b, locale)) : [speakable(tx((c.state as MathChapterState).summary ?? c.title, locale), locale)],
        };
      }),
    // `number` reads `chapters`, `numbers` and `locale`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chapters, beatsOf, numbers, locale],
  );

  // The check and the practice questions are squares on the axis (the core axis draws circles; the shape is ours).
  useEffect(() => {
    for (const c of axisChapters) {
      const st = lesson.steps.find((x) => x.id === c.id);
      const squares = c.id === practiceChapter ? c.beats.map((_, k) => k) : st ? [st.beats.length] : [];
      for (const k of squares) document.querySelector(`.atlas-axis__tick[data-beat="${c.id}.${k}"]`)?.setAttribute('data-shape', 'square');
    }
  });

  /* ---------- the plate ---------- */
  const plateRows: PlateRow[] = practice
    ? [
        { key: 'math.state.question', value: `${cur.beat + 1}/${count}`, on: true },
        { key: 'math.state.answered', value: `${Object.keys(u.practice).length}/${lesson.practice.length}` },
        { key: 'math.state.assists', value: UP(t('en', 'math.state.off')) },
      ]
    : modelOnShow && cubePlateRows(modelOnShow, task, run?.state ?? null, !!run?.done)
      ? cubePlateRows(modelOnShow, task, run?.state ?? null, !!run?.done)!
    : modelOnShow && anglePlateRows(modelOnShow, task, run?.state ?? null, !!run?.done, degreesOn)
      ? anglePlateRows(modelOnShow, task, run?.state ?? null, !!run?.done, degreesOn)!
    : modelOnShow && dataPlateRows(modelOnShow, task, run?.state ?? null, !!run?.done)
      ? dataPlateRows(modelOnShow, task, run?.state ?? null, !!run?.done)!
    : modelOnShow && symmetryPlateRows(modelOnShow, task, run?.state ?? null)
      ? symmetryPlateRows(modelOnShow, task, run?.state ?? null)!
    : modelOnShow && netPlateRows(modelOnShow, task, run?.state ?? null, !!run?.done, netShownFold, netTurn)
      ? netPlateRows(modelOnShow, task, run?.state ?? null, !!run?.done, netShownFold, netTurn)!
    : gridOnShow
      ? gridRows(gridOnShow, task && run && task.kind !== 'choose' && task.kind !== 'input' ? run.state : null)
      : modelOnShow && measurePlateRows(modelOnShow, task, run?.state ?? null, !!run?.done)
        ? measurePlateRows(modelOnShow, task, run?.state ?? null, !!run?.done)!
      : modelOnShow && decimalPlateRows(modelOnShow, task, run?.state ?? null, !!run?.done)
        ? decimalPlateRows(modelOnShow, task, run?.state ?? null, !!run?.done)!
      : modelOnShow && valuePlateRows(modelOnShow, task, run?.state ?? null, !!run?.done, lesson.notation)
        ? valuePlateRows(modelOnShow, task, run?.state ?? null, !!run?.done, lesson.notation)!
      : explain
      ? modelRows(t('en', VIEW_KEY[explain.model.kind]), beatCounts(explain).parts, beatCounts(explain).marked, value)
      : task && run
        ? modelRows(t('en', VIEW_KEY[view]), run.state.parts * run.state.wholes || null, run.done || slot.kind === 'check' ? run.state.shaded.length + run.state.given.length - run.state.crossed.length : null, value)
        : modelRows(t('en', VIEW_KEY[view]), 4, 3, value);

  const narrow = coarse || (task ? partsAreNarrow(task, Math.min(900, L.free.w - 60)) : false);
  const revisit = practice && task && run?.done && !u.practice[task.id]?.ok ? lesson.practice[cur.beat]?.revisit.map((id) => ({ id, number: number(id) })) : undefined;
  const showSummary = practice && u.summary;
  const where = slot.kind === 'check' ? `${chapterNo} · ${UP(t('en', 'math.check.title'))}` : practice ? `${chapterNo} · ${cur.beat + 1} / ${count}` : null;
  const beatCaption = explain ? tx(explain.caption, locale) : null;

  return (
    <NotationContext.Provider value={lesson.notation}>
    <div className="ms-root" ref={rootRef} data-presenting={presenting || undefined} data-stage-free={L.w > 0 && !showSummary ? `${Math.round(L.free.w)} ${Math.round(L.free.h)}` : undefined}>
      <svg className="ms-svg" data-stage-surface="" width={L.w} height={L.h} viewBox={`0 0 ${Math.max(1, L.w)} ${Math.max(1, L.h)}`} role="group" aria-label={t(locale, 'math.stage')}>
        <Defs id={defs} />
        {!showSummary &&
          (background ? (
            <StageContent onReady={stageReady} defs={defs} box={modelBox} locale={locale} modes={modes} specimen={fractionLesson || specimenModel ? view : undefined} specimenModel={specimenModel} specimenGrid={symmetryLesson ? SPECIMEN_SYMMETRY : undefined} net={netHold} />
          ) : explain ? (
            <g ref={drawingRef} key={`${s.chapter}|${beatShape(explain)}${reduced ? `|${cur.beat}` : ''}`} className="ms-beat" data-move={explain.move ?? 'none'} data-model={explain.model.kind}>
              <StageContent onReady={stageReady} defs={defs} box={modelBox} locale={locale} modes={modes} beat={explain} net={netHold} />
            </g>
          ) : (
            <g ref={drawingRef} key={task?.id ?? 'none'} className="ms-beat" data-move="morph">
              <g ref={fitRef}>
                <StageContent onReady={stageReady} defs={defs} box={modelBox} locale={locale} modes={modes} task={task} state={run?.state ?? null} run={run} view={view} editable={!practiceLocked && !!run && !run.done} ctl={ctl} net={netHold} />
              </g>
            </g>
          ))}
        {u.pulse > 0 && !showSummary && !explain && <rect key={u.pulse} className="ms-pulse" x={L.free.x - 6} y={L.free.y - 6} width={L.free.w + 12} height={L.free.h + 12} />}
      </svg>
      {story && L.free.w > 0 && (
        <div ref={storyRef} className="ms-story ms-story--stage" style={{ left: L.free.x, width: L.free.w, top: L.free.y }}>
          <StoryText story={story} locale={locale} />
        </div>
      )}
      {equation && !showSummary && L.free.w > 0 && (
        <FoldPanel
          key={`${s.chapter}|${cur.beat}|${equation}`}
          panel="equation"
          title={tx({ en: 'Equation', zh: '算式' }, locale)}
          className="ms-equation-panel"
          compact={presenting}
          style={{ left: eqBoxX, width: eqBoxW, top: eqTop }}
        >
          <p
            className="ms-equation"
            data-wrap={eqWrap || undefined}
            style={{ height: EQUATION_H, ['--eq-scale' as string]: eqScale }}
          >
            <span>{renderRich(equation, locale, { line: true })}</span>
          </p>
        </FoldPanel>
      )}
      {equation && !showSummary && (
        <div className="ms-equation-measure" aria-hidden="true">
          <span ref={measureRef}>{renderRich(equation, locale, { line: true })}</span>
        </div>
      )}
      {netTools && netSpec && L.free.w > 0 && (
        <NetTools
          fold={Math.round((netShownFold ?? foldOf(netSpec)) * 100)}
          onFold={netLocked ? null : (pct) => ui.setState({ net: { at: netAt, fold: pct / 100, turn: netTurn } })}
          foldable={netFoldable}
          onTurn={(by) => ui.setState({ net: { at: netAt, fold: netHeld?.fold ?? null, turn: (netTurn ?? netSpec.turn) + by } })}
          compact={L.free.w < 400}
          style={{ right: Math.max(8, L.w - (L.free.x + L.free.w)), top: L.free.y + L.free.h - toolsH + 6, maxWidth: L.free.w }}
          locale={locale}
        />
      )}
      {docked && task && run && (
        <div ref={trayRef} className="ms-tray-dock" style={{ bottom: L.dock }}>
          <KeypadFoldContext.Provider value={keypadFold}>
            <Tray ctl={ctl} task={task} run={run} where={where} practice={practice} pool={step?.pool.length} last={practice && cur.beat === count - 1} revisit={revisit} narrow={narrow} locale={locale} onLayout={syncTaskBand} />
          </KeypadFoldContext.Provider>
        </div>
      )}
      {showSummary && <PracticeSummary lesson={lesson} results={u.practice} numbers={numbers} ctl={ctl} locale={locale} style={{ left: L.free.x, top: L.free.y, width: L.free.w, maxHeight: L.free.h }} />}
      {presentation.element}

      <SceneSlot name="card">
        <Card
          kind={cardKind}
          model={showSummary ? null : modelOnShow}
          beat={explain}
          task={showSummary ? null : task}
          state={run?.state ?? null}
          done={!!run?.done}
          fixed={showSummary ? null : value}
          pair={explain ? beatPair(explain) : null}
          time={explain ? beatTime(explain) : background && specimenModel?.kind === 'clock' ? { at: specimenModel.time, mode: 'face' } : null}
          expanded={cardExpanded}
          netFold={netShownFold}
          degrees={degreesOn}
          locale={locale}
        />
      </SceneSlot>
      <SceneSlot name="plate">
        <PlateBlock rows={plateRows} locale={locale} />
      </SceneSlot>
      <SceneSlot name="stageOverlay">
        <MathOverlay glossary={(file.glossary?.terms.length ?? 0) > 0} compact={phone || narrowStage} symmetry={symmetryLesson} />
      </SceneSlot>
      <SceneSlot name="bottomBar">
        <ChapterAxis
          chapters={axisChapters}
          chapter={s.chapter}
          beat={cur.beat}
          open={axisOpen}
          onOpen={actions.setPanels}
          onChapter={(id) => ctl.goToBeat(id, 0)}
          onBeat={(id, k) => ctl.goToBeat(id, k)}
          status={phone ? undefined : axisCounter(chapterNo, cur.beat, count) + (slot.kind === 'check' ? ` · ${UP(t('en', 'math.check.title'))}` : '')}
          locale={locale}
        />
      </SceneSlot>
      <SceneSlot name="readerTop">
        {step?.bridge && (
          <p className="ms-further">
            <b className="atlas-chip">{t(locale, 'math.chip.further')}</b>
          </p>
        )}
        {!background && (
          <BeatLine
            kind={slot.kind === 'check' ? 'check' : practice ? 'question' : 'explain'}
            beat={cur.beat}
            count={slot.kind === 'explain' ? count - 1 : count}
            caption={beatCaption}
            canPrev={at > 0}
            canNext={at >= 0 && at < flat.length - 1}
            onStep={beatStep}
            focus={`${s.chapter}|${cur.beat}`}
            locale={locale}
          />
        )}
        {!sheet && !presenting && !showSummary && task && run && <Tray ctl={ctl} task={task} run={run} where={where} practice={practice} pool={step?.pool.length} last={practice && cur.beat === count - 1} revisit={revisit} narrow={narrow} locale={locale} />}
      </SceneSlot>
      <SceneSlot name="readerEnd">
        <ChapterIndex step={step} lesson={lesson} onCheck={() => step && ctl.goToBeat(step.id, step.beats.length)} locale={locale} />
      </SceneSlot>
    </div>
    </NotationContext.Provider>
  );
}

/** The practice summary is on show. */
const showSummaryOf = (practice: boolean, summary: boolean) => practice && summary;

/** The largest number a lesson's steps allow (its spec row), from their limits. */
function maxNumber(lesson: MathSceneData['lesson']): number | null {
  const all = lesson.steps.flatMap((x) => [x.limits?.maxValue, x.limits?.maxTotal].filter((v): v is number => v !== undefined));
  return all.length ? Math.max(...all) : null;
}
