/**
 * Where the lesson draws (docs/15 §4.3, §10). The model is laid out in the
 * largest free rectangle of the stage: between the HUD's left and right
 * columns, or under them, above the chapter axis (the dock). The check's
 * answer controls live in the reading panel; below 1024 px, where the reader
 * is a sheet over the stage, they sit on the stage above the dock instead
 * (`docked`: the tray is the floor). HUD hidden: the whole stage; presenting:
 * the caption card is the floor and the title block (or the story's corner
 * buttons) an obstacle.
 */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface StageLayout {
  w: number;
  h: number;
  /** Where the model goes (stage coordinates). */
  free: Rect;
  /** Distance from the stage's bottom to the top of the dock plus the HUD's row gap (where the docked tray's bottom goes). */
  dock: number;
  /** The HUD panels the model keeps clear of (stage coordinates, padded), for what is laid out around the model (its sentence). */
  obstacles: Rect[];
  /** The lowest the drawing may reach (the dock, the docked tray or the caption card, padded). */
  floor: number;
}

export type LayoutMode = 'hud' | 'bare' | 'present';

const PAD = 14;
/** Below this stage width (a phone), the gap kept between the model and the docked tray, and the HUD panels above it. */
const PHONE = 760;
export const PHONE_GAP = 8;

const visible = (el: Element) => {
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return false;
  for (let e: Element | null = el; e; e = e.parentElement) {
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number.parseFloat(cs.opacity) < 0.05) return false;
  }
  return true;
};

function measure(root: HTMLElement, mode: LayoutMode, tray: HTMLElement | null): StageLayout {
  const S = root.getBoundingClientRect();
  const scene = root.closest<HTMLElement>('.atlas-scene');
  const W = S.width;
  const H = S.height;
  let floor = H - PAD;
  let dockGap = 0;
  if (mode === 'hud' && scene) {
    const dock = scene.querySelector<HTMLElement>('.atlas-hud__dock');
    if (dock && visible(dock)) {
      floor = Math.min(floor, dock.getBoundingClientRect().top - S.top - PAD);
      const hud = scene.querySelector<HTMLElement>('.atlas-hud');
      const rowGap = hud ? Number.parseFloat(getComputedStyle(hud).rowGap) || 0 : 0;
      dockGap = Math.max(0, S.bottom - dock.getBoundingClientRect().top + rowGap);
    }
  }
  // The docked tray (below 1024 px) is the floor. On a phone the model keeps a closer gap to the tray and to the HUD above it: the
  // stage left there is short.
  const docked = !!tray && mode !== 'present' && visible(tray);
  const gap = docked && W < PHONE ? PHONE_GAP : PAD;
  if (docked) floor = Math.min(floor, tray.getBoundingClientRect().top - S.top - gap);

  // Obstacles: the HUD columns (title, rail, card, control panel), or the presentation's title and caption card.
  const obstacles: { r: DOMRect; side: 'left' | 'right'; tab?: boolean }[] = [];
  if (scene && mode === 'hud') {
    for (const el of scene.querySelectorAll('.atlas-hud__left [data-hud-panel], .atlas-hud__right [data-hud-panel], [data-hud-panel="card-tab"]')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom <= S.top || r.top >= S.bottom) continue;
      const tab = ['card-tab', 'left-tab'].includes(el.getAttribute('data-hud-panel') ?? '');
      obstacles.push({ r, side: r.left + r.width / 2 < S.left + W / 2 ? 'left' : 'right', tab });
    }
  }
  if (scene && mode === 'present') {
    const card = scene.querySelector('[data-hud-panel="present"]');
    if (card && visible(card)) floor = Math.min(floor, card.getBoundingClientRect().top - S.top - PAD);
    // The title block; in the iPad app's story the two corner buttons instead.
    for (const [name, side] of [['present-title', 'left'], ['present-home', 'left'], ['present-explore', 'right']] as const) {
      const el = scene.querySelector(`[data-hud-panel="${name}"]`);
      if (el && visible(el)) obstacles.push({ r: el.getBoundingClientRect(), side });
    }
  }
  // In stage coordinates from here on.
  const panels: Panel[] = obstacles.map(({ r, side, tab }) => ({ x: r.left - S.left, y: r.top - S.top, w: r.width, h: r.height, side, ...(tab ? { tab } : {}) }));
  return { w: W, h: H, free: freeRect(W, floor, panels, mode, gap), dock: dockGap, obstacles: panels.map((o) => ({ x: o.x - PAD, y: o.y - PAD, w: o.w + 2 * PAD, h: o.h + 2 * PAD })), floor };
}

/** A HUD panel on the stage (stage coordinates) and the column it belongs to. */
export interface Panel extends Rect {
  side: 'left' | 'right';
  /** A folded panel's edge tab (44 px wide): the model may sit beside it rather than below it. */
  tab?: boolean;
}

/**
 * The model's rectangle on a stage `W` wide above `floor`, clear of the panels by PAD: the largest of between the two columns,
 * under both, and (with the HUD) under the column that ends higher beside the other one, judged by area with the width capped at
 * 2.2 × the height (a model wants width more than height). `under` is the gap kept below a panel.
 */
export function freeRect(W: number, floor: number, panels: readonly Panel[], mode: LayoutMode, under = PAD): Rect {
  const top = PAD;
  const lefts = panels.filter((o) => o.side === 'left');
  const rights = panels.filter((o) => o.side === 'right');
  const leftEdge = Math.max(PAD, ...lefts.map((o) => o.x + o.w + PAD));
  const rightEdge = Math.min(W - PAD, ...rights.map((o) => o.x - PAD));
  const bottomOf = (os: readonly Panel[]) => Math.max(top, ...os.map((o) => o.y + o.h + under));
  // Presenting, only the corners are taken: keep the model centred on the screen.
  const present = mode === 'present';
  const left = present ? Math.max(leftEdge, W - rightEdge) : leftEdge;
  const right = present ? Math.min(rightEdge, W - leftEdge) : rightEdge;
  const rect = (x: number, y: number, x2: number): Rect => ({ x, y, w: Math.max(0, x2 - x), h: Math.max(0, floor - y) });
  const candidates: Rect[] = [
    // Between the two columns, the full height.
    rect(left, top, right),
    // Under both columns, the full width.
    rect(PAD, bottomOf(panels), W - PAD),
  ];
  if (mode === 'hud') {
    // Where one column ends higher than the other (a short card column beside a tall rail, as on a 1024 px screen with the
    // reader open): under the short one, beside the long one.
    if (rights.length) candidates.push(rect(leftEdge, bottomOf(rights), W - PAD));
    if (lefts.length) candidates.push(rect(PAD, bottomOf(lefts), rightEdge));
    // A tall edge tab (the folded card on a phone): under every other panel, beside the tab.
    const tabs = panels.filter((o) => o.tab);
    if (tabs.length) {
      const others = panels.filter((o) => !o.tab);
      const lo = Math.max(PAD, ...tabs.filter((o) => o.side === 'left').map((o) => o.x + o.w + PAD));
      const hi = Math.min(W - PAD, ...tabs.filter((o) => o.side === 'right').map((o) => o.x - PAD));
      candidates.push(rect(lo, bottomOf(others), hi));
    }
  }
  const usable = (r: Rect) => Math.min(r.w, 2.2 * r.h) * r.h;
  return candidates.reduce((best, r) => (usable(r) > usable(best) ? r : best));
}

/**
 * The widest span of the stage at height `y`…`y + h` that no HUD panel covers and that holds `x` (the model's centre), so a
 * line laid under the model (its sentence) can run past the model's own width without running under a panel.
 */
export function spanAt(L: StageLayout, y: number, h: number, x: number): { x: number; w: number } {
  let lo = PAD;
  let hi = L.w - PAD;
  for (const o of L.obstacles) {
    if (o.y >= y + h || o.y + o.h <= y) continue;
    if (o.x + o.w <= x) lo = Math.max(lo, o.x + o.w);
    else if (o.x >= x) hi = Math.min(hi, o.x);
    else return { x, w: 0 };
  }
  return { x: lo, w: Math.max(0, hi - lo) };
}

const same = (a: StageLayout, b: StageLayout) => JSON.stringify(a) === JSON.stringify(b);

/** Lay the stage out now and whenever the stage or the HUD around it changes size. */
export function useStageLayout(root: RefObject<HTMLElement | null>, tray: RefObject<HTMLElement | null>, mode: LayoutMode, key: string): StageLayout {
  const [layout, setLayout] = useState<StageLayout>({ w: 0, h: 0, free: { x: 0, y: 0, w: 0, h: 0 }, dock: 0, obstacles: [], floor: 0 });
  const pending = useRef(0);
  const latestMode = useRef(mode);
  useLayoutEffect(() => {
    latestMode.current = mode;
    const el = root.current;
    if (!el) return;
    const scene = el.closest<HTMLElement>('.atlas-scene');
    // One measure per frame; a frame already asked for stands, so changes arriving faster than frames cannot starve it.
    const run = () => {
      if (pending.current) return;
      pending.current = requestAnimationFrame(() => {
        pending.current = 0;
        const next = measure(el, latestMode.current, tray.current);
        setLayout((prev) => (same(prev, next) ? prev : next));
      });
    };
    run();
    const ro = new ResizeObserver(run);
    ro.observe(el);
    if (tray.current) ro.observe(tray.current);
    for (const sel of ['.atlas-hud', '.atlas-hud__dock', '.atlas-hud__left', '.atlas-hud__right', '.atlas-stage__overlay', '[data-hud-panel="reader"]']) {
      const target = scene?.querySelector(sel);
      if (target) ro.observe(target);
    }
    // The presentation card fades in after the beat starts; measure again once it is there.
    const late = window.setTimeout(run, 400);
    const later = window.setTimeout(run, 2400);
    // After a resize the HUD rescales (--k) a render later and the dock may move without changing size: measure again then.
    let settle = 0;
    const onResize = () => {
      run();
      window.clearTimeout(settle);
      settle = window.setTimeout(run, 300);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(late);
      window.clearTimeout(later);
      window.clearTimeout(settle);
      ro.disconnect();
      window.removeEventListener('resize', onResize);
    };
  }, [root, tray, mode, key]);
  useEffect(
    () => () => {
      cancelAnimationFrame(pending.current);
      pending.current = 0;
    },
    [],
  );
  return layout;
}
