/**
 * Scene controls: what an engine registers so the host can draw the HUD
 * (VIEW buttons, status line, spec table, card and bottom panels; engines
 * place the mode buttons themselves, in their control panel),
 * bind the keyboard and drive the `window.__atlas` test API (docs/08 §2, §3, §7).
 *
 * One HUD store per scene island holds the registration plus host-owned UI
 * state that never goes into the URL: HUD visibility, the LABELS switch and
 * which camera preset is active. Buttons, keys and the test API all call the
 * same actions (`createHudActions`), and every `.on` state is derived from
 * stores, never kept in components.
 *
 * Engines register from their View with `useSceneControls()` (context.tsx),
 * which wraps `registerSceneControls()`. Memoize the object you pass: it is
 * re-registered whenever its identity changes.
 */
import { createStore, type StoreApi } from 'zustand/vanilla';
import { OPEN_FOLDS, type HudFolds, type HudOverrides, type LeftColumn, type FreeStage, type HudRoom } from './hud-room';
import type { BilingualText } from '../../i18n';
import type { CameraState, SceneSnapshot, SceneTransition } from './types';

/** HUD text: bilingual content or an already-translated UI string. */
export type HudText = BilingualText | string;

/** A camera preset (VIEW button, digit key). */
export interface ScenePreset {
  id: string;
  /** Short button text, e.g. `01`. */
  label: HudText;
  /** Longer name for tooltips, screen readers and the status line. */
  title?: HudText;
  /** Chapter whose own camera this is: entering the chapter makes it active. */
  chapter?: string;
}

/** Colour of a mode button's `.on` state (docs/08 §1 functional colours). */
export type ModeTone = 'ink' | 'xray' | 'hot' | 'cold' | 'cut' | 'signal';

/** A mode switch (letter key; its button sits in the engine's control panel, `widgets/ControlPanel.tsx`). */
export interface SceneMode {
  id: string;
  /** Single lowercase letter. Digits, space, `h` are reserved by the host. */
  key?: string;
  label: HudText;
  on: boolean;
  /** Meaningless in the current state: button disabled, key ignored. */
  disabled?: boolean;
  /** Status-line text while on (e.g. `EXPLODED 70`); defaults to the label. */
  status?: string;
  tone?: ModeTone;
  /** `false`: no button below 760 px wide (phones); the key still works. Default shown. */
  phone?: boolean;
}

/** docs/08 §6 source tags for spec values. */
export type SourceTag = 'fact' | 'ref' | 'reconstruction' | 'simulated';

/** One row of the title block's spec table (`dl`). */
export interface SpecRow {
  id: string;
  /** Shown as EN with the Chinese beneath, whatever the page locale. */
  label: BilingualText;
  value: HudText;
  /** Numbers: render the value in the mono face. */
  mono?: boolean;
  source?: SourceTag;
}

export interface SceneStats {
  /** Drawing-buffer size of the stage canvas, device pixels. */
  buffer: [number, number];
  pixelRatio: number;
  calls?: number;
  triangles?: number;
  fps?: number;
  geometries?: number;
  textures?: number;
  /** Map stages: rendered features and zoom. */
  features?: number;
  zoom?: number;
  /** TimeScene: exact dated non-site evidence counts, including timeline-only records. */
  eventMarkers?: number;
  activeEvents?: number;
  recordedEvents?: number;
  gpu?: string;
  /** `performance.now()` of the stage's last drawn frame (QA: a screenshot waits for a frame after a canvas resize). */
  lastFrame?: number;
}

export const PANEL_SLOTS = ['panel01', 'panel02', 'panel03'] as const;
export type PanelSlot = (typeof PANEL_SLOTS)[number];

export interface InstantOption {
  instant: boolean;
}

/** One presentation beat as the test API lists it (`__atlas.beats()`). */
export interface BeatInfo {
  /** Chapter the beat belongs to. */
  chapter: string;
  /** Position inside its chapter (0-based). */
  index: number;
  caption: BilingualText;
}

/** One narrated utterance as `__atlas.voiceLog()` lists it (times are `performance.now()` ms; `null` = not yet). */
export interface VoiceLogEntry {
  text: string;
  lang: string;
  voice: string;
  /** `chapter` ("Chapter seven"), `title`, `caption`: a chapter's first beat speaks all three, later beats the caption. */
  part: 'chapter' | 'title' | 'caption';
  started: number | null;
  ended: number | null;
  /** How it stopped: `end`, `cancelled`, `spurious-end`, `error:<code>`; `null` while speaking. */
  reason: string | null;
  /** `clip`: a recorded narration clip played (`voice` is its neural voice); `speech`: the device's speech synthesis. */
  source: 'clip' | 'speech';
}

/**
 * A one-off command (not a switch): check an answer, ask for a hint, undo …
 * Its key, its buttons (`data-command`) and `__atlas.runCommand` call the same `run`.
 */
export interface SceneCommand {
  id: string;
  /** Single lowercase letter (not one of the reserved keys or a mode's). */
  key?: string;
  label: HudText;
  /** Nothing to do right now: buttons disabled, key ignored. */
  disabled?: boolean;
  run(): void;
}

/** What an engine registers. Every field is optional. */
export interface SceneControls {
  /** Static layer engines can defer test readiness until initial resources settle. */
  ready?(): boolean;
  /** Camera presets, in key order (digit `1` = first, …, `9`, then `0` = the tenth; later ones have buttons only). */
  presets?: {
    items: readonly ScenePreset[];
    set(id: string, options: InstantOption): void;
    /**
     * The engine decides which preset is lit (MathScene: the VIEW group switches
     * the model, it is not a camera). Given (even `null`), the host shows this
     * one and never tracks FREE CAMERA for the group.
     */
    current?: string | null;
    /** Status-line text for the lit preset (e.g. `MODEL BAR`), with `current`. */
    status?: string;
  };
  /** One-off commands with their keys (MathScene: check, hint, undo, example). */
  commands?: readonly SceneCommand[];
  /** What the key hint calls the commands (default "check · hint · undo"; SpaceScene's try-it keys: "try it"). */
  commandsHint?: HudText;
  /** Calendar month nudge, bound to Shift + Left/Right where supported. */
  monthStep?(delta: -1 | 1): void;
  /** Engine-specific test hooks, exposed as `window.__atlas.engine` (docs/06). */
  test?: Record<string, (...args: never[]) => unknown>;
  /** A `<Task id>` in a chapter body was pressed: go to that sub-step; true when it exists. */
  goToTask?(id: string): boolean;
  /** An authored object-index link: select and reveal its detail; false for invalid or blocked targets. */
  selectEvent?(id: string): boolean;
  /** Mode switches. `set` receives `instant: true` when the caller wants the end state now (tests, shots). */
  modes?: {
    items: readonly SceneMode[];
    set(id: string, on: boolean, options: InstantOption): void;
  };
  /** Run / pause (SPACE). Omit when the scene has nothing to pause. */
  pause?: {
    paused: boolean;
    set(paused: boolean): void;
  };
  /**
   * The engine honours the host's LABELS switch (`data-labels="off"` on
   * `.atlas-scene`, or `useHud(s => s.labels)`). The host then adds a
   * `labels` mode on key `L`.
   */
  labels?: boolean;
  /** Renderer numbers for `__atlas.stats()` (merged over the host's canvas defaults). */
  stats?(): Partial<SceneStats>;
  /** Extra spec rows after the host's defaults (subject, chapters, syllabus). */
  specRows?: readonly SpecRow[];
  /** Extra status-line segments, already upper-case. */
  status?: readonly string[];
  /** Title of the top-right schematic card; the host draws the frame, the engine portals into slot `card`. */
  card?: BilingualText;
  /**
   * The card can expand in place: the host turns its header into a toggle
   * (`aria-expanded`) and marks the frame `data-expanded`.
   */
  cardToggle?: {
    expanded: boolean;
    set(expanded: boolean): void;
  };
  /** Titles of the bottom panels; the host draws frame + header, the engine portals into `panel01..03`. */
  panels?: Partial<Record<PanelSlot, BilingualText>>;
  /** Presentation beats (`__atlas.beats()` / `goToBeat()`); `go` enters the presentation when needed. */
  beats?: {
    list(): BeatInfo[];
    /** `after`: the page opens on this beat; narration and auto-play wait for it (the stage is drawn). */
    go(index: number, options: InstantOption & { after?: Promise<unknown> }): void;
    /** The beat on show (`__atlas.state().presentation`, with the auto-play switch when the engine has one); `null` when no presentation is running. */
    current(): { chapter: string; beat: number; autoplay?: boolean; voice?: boolean } | null;
    /** Auto-play switch of the presentation (`__atlas.setAutoplay`); omit when the engine has none. */
    setAutoplay?(on: boolean): void;
    /** Voice (caption narration) switch (`__atlas.setVoice`); returns false when the device has no voice. Omit when the engine has none. */
    setVoice?(on: boolean): boolean;
    /** The last 10 utterances of the caption narration (`__atlas.voiceLog()`). */
    voiceLog?(): VoiceLogEntry[];
  };
  /**
   * Previous / next beat outside the presentation (`,` / `.`; SpaceScene's
   * chapter axis): the engine applies the beat one step away in the flattened
   * beat list, crossing chapters. Omit when the engine has no such axis.
   */
  beatStep?(direction: 1 | -1): void;
  /**
   * The scene a link to `state` opens on when it is not the chapter's target
   * (SpaceScene: under `b`, that beat's scene): the URL then leaves out only
   * what such a link brings back. Its `beat` must be the chapter target's so
   * `b` stays in the link. Omit (or return null) for the chapter's target.
   */
  urlBaseline?(state: SceneSnapshot): SceneSnapshot | null;
  /** The continuous time on show (TimeScene's playhead; `__atlas.state().playhead`), `null` when the engine has none. */
  time?: {
    now(): number | null;
  };
  /** ESC: leave a focus/selection. Return true when something was undone. */
  escape?(): boolean;
}

export interface HudState extends HudFolds {
  /** Manual choices only; automatic defaults never become preferences. */
  manual: HudOverrides;
  stageOnly: boolean;
  beforeStage: HudFolds | null;
  guide: boolean;
  freeStage: FreeStage | null;
  /** The visible HUD blocks `freeStage` was measured between (`.atlas-stage`-local CSS px; the overlay slot as its cards). */
  hudObstacles: readonly FreeStage[];
  room: HudRoom | null;
  controls: SceneControls;
  /** HUD visible (`H`). */
  hud: boolean;
  /** Leader / map labels visible (`L`). */
  labels: boolean;
  /** Preset picked explicitly since the last chapter change. */
  presetId: string | null;
  /** The user moved the camera since the last preset / chapter change. */
  cameraFree: boolean;
  /**
   * Reading panel expanded (docked column >= 1024 px; collapsed = a 44 px
   * strip). Kept in sessionStorage by the host, never in the URL.
   */
  reader: boolean;
  /**
   * Bottom strip expanded: MathScene's panel01–03 (collapsed = one 44 px bar
   * with the three titles) and SpaceScene's chapter axis (collapsed = a
   * labelled strip with the chapter number). Kept in sessionStorage by the host,
   * never in the URL.
   */
  panelsOpen: boolean;
  /**
   * Top-right card expanded; collapsed = a 44 px vertical tab at the stage's
   * right edge. Kept in sessionStorage by the host, never in the URL.
   */
  cardOpen: boolean;
  /**
   * Glossary in the reader's inspector: a term id (`<Term>` click, a related
   * term), `GLOSSARY_ALL` (the list, TOOLS "Glossary"), or `null` (closed).
   */
  glossary: string | null;
}

/** `HudState.glossary` value that lists every term. */
export const GLOSSARY_ALL = '*';

export type HudStore = StoreApi<HudState>;

export function createHudStore(): HudStore {
  return createStore<HudState>()(() => ({
    ...OPEN_FOLDS,
    manual: {}, stageOnly: false, beforeStage: null, guide: false, freeStage: null, hudObstacles: [], room: null,
    controls: {},
    hud: true,
    labels: true,
    presetId: null,
    cameraFree: false,
    glossary: null,
  }));
}

/**
 * Register an engine's controls with a scene's HUD store. Returns an
 * unregister function (a no-op if another registration replaced this one).
 */
export function registerSceneControls(hud: HudStore, controls: SceneControls): () => void {
  hud.setState({ controls });
  return () => {
    if (hud.getState().controls === controls) hud.setState({ controls: {} });
  };
}

/* ------------------------------------------------------------------ */
/* Derived state (pure)                                                */
/* ------------------------------------------------------------------ */

export const LABELS_MODE_ID = 'labels';
export const LABELS_KEY = 'l';
const RESERVED_KEYS = new Set([' ', 'h', 'z', '?', 'escape', ',', '.']);
/** Previous / next beat outside the presentation (`SceneControls.beatStep`). */
export const BEAT_KEYS = { prev: ',', next: '.' } as const;
/** SpaceScene's try-it card (docs/22 §4.3 S3, docs/30 F2): `[` `]` step the varied control, `T` flips the card's first switch, `G` runs the card's timelines again; registered as commands. */
export const SIM_KEYS = { prev: '[', next: ']', toggle: 't', replay: 'g' } as const;

/** Engine modes plus the host's LABELS switch when the engine supports it. */
export function allModes(controls: SceneControls, labelsOn: boolean, labelsText: HudText): SceneMode[] {
  const modes = [...(controls.modes?.items ?? [])].filter((m) => m.id !== LABELS_MODE_ID);
  if (controls.labels) modes.push({ id: LABELS_MODE_ID, key: LABELS_KEY, label: labelsText, on: labelsOn });
  return modes;
}

/** The active preset id: explicit pick, else the current chapter's own preset, unless the camera was moved. */
export function activePreset(state: Pick<HudState, 'controls' | 'presetId' | 'cameraFree'>, chapter: string | null): string | null {
  const own = state.controls.presets?.current;
  if (own !== undefined) return own;
  if (state.cameraFree) return null;
  const items = state.controls.presets?.items ?? [];
  if (state.presetId && items.some((p) => p.id === state.presetId)) return state.presetId;
  return items.find((p) => p.chapter !== undefined && p.chapter === chapter)?.id ?? null;
}

export interface KeyBinding {
  /** `KeyboardEvent.key` (lower-case letters, `' '` for space). */
  key: string;
  type: 'preset' | 'mode' | 'command' | 'pause' | 'hud' | 'escape' | 'chapter' | 'beat' | 'guide' | 'stageOnly';
  name: string;
}

/** Presets with a digit key: `1`–`9`, then `0` for the tenth. */
export const PRESET_DIGITS = 10;

/** The digit key of the preset at `index` (0-based), or `null` past the tenth. */
export function presetDigit(index: number): string | null {
  if (index < 0 || index >= PRESET_DIGITS) return null;
  return index === 9 ? '0' : String(index + 1);
}

/** The preset index a digit key selects (`'0'` = the tenth), or `null` for any other key. */
export function presetIndexOfKey(key: string): number | null {
  if (!/^[0-9]$/.test(key)) return null;
  return key === '0' ? 9 : Number(key) - 1;
}

/** Key hint for `count` presets: `1`, `1–6`, `1–9`, `1–9, 0`. */
export function presetKeyHint(count: number): string {
  if (count <= 1) return '1';
  if (count <= 9) return `1–${count}`;
  return '1–9, 0';
}

/** Every key the host handles for these controls (docs/08 §3). */
export function buildKeymap(controls: SceneControls): KeyBinding[] {
  const out: KeyBinding[] = [];
  (controls.presets?.items ?? []).slice(0, PRESET_DIGITS).forEach((p, i) => out.push({ key: presetDigit(i)!, type: 'preset', name: p.id }));
  for (const m of allModes(controls, true, '')) {
    const key = m.key?.toLowerCase();
    if (key && key.length === 1 && !RESERVED_KEYS.has(key) && !/\d/.test(key)) out.push({ key, type: 'mode', name: m.id });
  }
  const taken = new Set(out.map((b) => b.key));
  for (const c of controls.commands ?? []) {
    const key = c.key?.toLowerCase();
    if (key && key.length === 1 && !RESERVED_KEYS.has(key) && !/\d/.test(key) && !taken.has(key)) out.push({ key, type: 'command', name: c.id });
  }
  if (controls.pause) out.push({ key: ' ', type: 'pause', name: 'pause' });
  out.push({ key: 'h', type: 'hud', name: 'hud' });
  out.push({ key: '?', type: 'guide', name: 'guide' });
  out.push({ key: 'z', type: 'stageOnly', name: 'stageOnly' });
  out.push({ key: 'Escape', type: 'escape', name: 'escape' });
  out.push({ key: 'ArrowLeft', type: 'chapter', name: 'prev' });
  out.push({ key: 'ArrowRight', type: 'chapter', name: 'next' });
  if (controls.beatStep) {
    out.push({ key: BEAT_KEYS.prev, type: 'beat', name: 'prev' });
    out.push({ key: BEAT_KEYS.next, type: 'beat', name: 'next' });
  }
  return out;
}

/** `ATL-{first 6 of the topic id, upper-case, no hyphens}-{chapter number, 2 digits}`; the background chapter is `00`. */
export function docId(topicId: string, chapterNumber: number): string {
  const topic = topicId.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 6);
  return `ATL-${topic}-${String(Math.max(0, Math.round(chapterNumber))).padStart(2, '0')}`;
}

/* ------------------------------------------------------------------ */
/* Actions (shared by buttons, keys and window.__atlas)                */
/* ------------------------------------------------------------------ */

export interface HudActions {
  setPreset(id: string, options?: Partial<InstantOption>): boolean;
  setMode(id: string, on: boolean, options?: Partial<InstantOption>): boolean;
  togglePaused(): void;
  setPaused(paused: boolean): void;
  setHud(on: boolean): void;
  setLabels(on: boolean): void;
  /** Expand / collapse the docked reading panel. */
  setReader(expanded: boolean): void;
  /** Expand / collapse the bottom panel strip (one group). */
  setPanels(expanded: boolean): void;
  /** Expand / fold the top-right card (a vertical tab at the stage edge when folded). */
  setCard(expanded: boolean): void;
  setPlate(expanded: boolean): void;
  setLegends(expanded: boolean): void;
  setLeftColumn(state: LeftColumn): void;
  setGuide(open: boolean): void;
  setStageOnly(on: boolean): void;
  /** Open a glossary term (`GLOSSARY_ALL` = the list) in the reader's inspector; `null` closes it. */
  setGlossary(id: string | null): void;
  /** Run a registered command (`false` when unknown or disabled). */
  runCommand(id: string): boolean;
  escape(): void;
}

export function createHudActions(hud: HudStore, camera: { suppress(fn: () => void): void }): HudActions {
  const controls = () => hud.getState().controls;
  const fold = (patch: HudOverrides) => hud.setState(s => ({ ...patch, manual: s.stageOnly ? s.manual : { ...s.manual, ...patch } }));
  return {
    setPlate: (open) => fold({ plateOpen: open }),
    setLegends: (open) => fold({ legendsOpen: open }),
    setLeftColumn: (state) => fold({ leftColumn: state }),
    setGuide: (open) => hud.setState({ guide: open }),
    setStageOnly(on) {
      const s = hud.getState();
      if (on === s.stageOnly) return;
      if (on) {
        const beforeStage: HudFolds = { reader: s.reader, panelsOpen: s.panelsOpen, cardOpen: s.cardOpen, plateOpen: s.plateOpen, legendsOpen: s.legendsOpen, leftColumn: s.leftColumn };
        hud.setState({ stageOnly: true, beforeStage, guide: false, reader: false, panelsOpen: false, cardOpen: false, plateOpen: false, legendsOpen: false, leftColumn: 'collapsed' });
      } else hud.setState({ ...(s.beforeStage ?? OPEN_FOLDS), stageOnly: false, beforeStage: null });
    },
    setPreset(id, options) {
      const presets = controls().presets;
      if (!presets?.items.some((p) => p.id === id)) return false;
      camera.suppress(() => presets.set(id, { instant: options?.instant ?? false }));
      hud.setState({ presetId: id, cameraFree: false });
      return true;
    },
    setMode(id, on, options) {
      if (id === LABELS_MODE_ID && controls().labels) {
        hud.setState({ labels: on });
        return true;
      }
      const modes = controls().modes;
      const mode = modes?.items.find((m) => m.id === id);
      if (!modes || !mode || (mode.disabled && on)) return false;
      if (id === 'presentation' && on) hud.setState({ guide: false });
      modes.set(id, on, { instant: options?.instant ?? false });
      return true;
    },
    togglePaused() {
      const pause = controls().pause;
      pause?.set(!pause.paused);
    },
    setPaused(paused) {
      controls().pause?.set(paused);
    },
    setHud(on) {
      hud.setState({ hud: on, ...(!on ? { guide: false } : {}) });
    },
    setLabels(on) {
      hud.setState({ labels: on });
    },
    setReader(expanded) {
      fold({ reader: expanded });
    },
    setPanels(expanded) {
      fold({ panelsOpen: expanded });
    },
    setCard(expanded) {
      fold({ cardOpen: expanded });
    },
    setGlossary(id) {
      hud.setState({ glossary: id });
    },
    runCommand(id) {
      const command = controls().commands?.find((c) => c.id === id);
      if (!command || command.disabled) return false;
      command.run();
      return true;
    },
    escape() {
      if (hud.getState().guide) { hud.setState({ guide: false }); return; }
      if (!hud.getState().hud) {
        hud.setState({ hud: true });
        return;
      }
      if (hud.getState().glossary !== null) {
        hud.setState({ glossary: null });
        return;
      }
      controls().escape?.();
    },
  };
}

/**
 * Keep `presetId` / `cameraFree` in step with the scene store: a chapter
 * change resets to the chapter's own preset; a deep link with its own camera,
 * or any camera write outside `setPreset` (user drag / pan), means FREE CAMERA.
 */
export function trackCamera<S extends { transition: SceneTransition; camera: CameraState | null; chapter: string | null }>(
  hud: HudStore,
  scene: StoreApi<S>,
  baselineCamera: (chapter: string | null) => CameraState | null,
): { suppress(fn: () => void): void; dispose(): void } {
  let suppressed = false;
  const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  const dispose = scene.subscribe((s, prev) => {
    if (s.transition.id !== prev.transition.id) {
      const { reason } = s.transition;
      if (reason === 'chapter' || reason === 'init') hud.setState({ presetId: null, cameraFree: false });
      else if (reason === 'url' || reason === 'state') hud.setState({ presetId: null, cameraFree: !same(s.camera, baselineCamera(s.chapter)) });
      return;
    }
    if (s.camera !== prev.camera && !suppressed) hud.setState({ cameraFree: true });
  });
  // A deep link with its own camera starts free.
  const s0 = scene.getState();
  if (!same(s0.camera, baselineCamera(s0.chapter))) hud.setState({ cameraFree: true });
  return {
    suppress(fn) {
      suppressed = true;
      try {
        fn();
      } finally {
        suppressed = false;
      }
    },
    dispose,
  };
}
