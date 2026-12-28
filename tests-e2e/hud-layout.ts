/**
 * HUD layout check (docs/08 §2, mirrors the industrial-3d-showcase
 * `shoot.py --layout` logic): every visible `[data-hud-panel]` is on screen,
 * no two of them overlap, and the page never scrolls sideways.
 */
import { test as base, type Page } from '@playwright/test';

export const LAYOUT_SIZES = [
  [3840, 2160],
  [2560, 1440],
  [1920, 1080],
  [1600, 900],
  [1133, 744], [744, 1133],
  [1180, 820], [820, 1180],
  [1194, 834], [834, 1194],
  [1366, 1024], [1024, 1366],
  [1280, 800], [1440, 900], [1512, 982],
  [1024, 768],
  [1280, 720],
  [900, 1200],
  [390, 844],
] as const;

/** Returns a list of human-readable issues; empty = pass. */
export function hudLayoutIssues(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const out: string[] = [];
    const shown = (el: Element) => {
      for (let e: Element | null = el; e; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number.parseFloat(cs.opacity) < 0.05) return false;
      }
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const panels = [...document.querySelectorAll('[data-hud-panel]')]
      .filter(shown)
      .map((el) => ({ id: el.getAttribute('data-hud-panel') || el.className, r: el.getBoundingClientRect(), el }));
    const hit = (a: DOMRect, b: DOMRect, pad = 1) =>
      a.left < b.right - pad && b.left < a.right - pad && a.top < b.bottom - pad && b.top < a.bottom - pad;
    for (const p of panels) {
      const r = p.r;
      if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1)
        out.push(`off-screen: ${p.id} [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}]`);
    }
    for (let i = 0; i < panels.length; i++)
      for (let j = i + 1; j < panels.length; j++) {
        const a = panels[i]!;
        const b = panels[j]!;
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        if (hit(a.r, b.r)) out.push(`overlap: ${a.id} × ${b.id}`);
      }
    if (document.documentElement.scrollWidth > W + 1) out.push(`horizontal overflow: ${document.documentElement.scrollWidth} > ${W}`);
    for (const el of document.querySelectorAll('[data-hud-panel]'))
      if (shown(el) && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === 'visible')
        out.push(`content wider than panel: ${el.getAttribute('data-hud-panel')} (${el.scrollWidth} > ${el.clientWidth})`);
    const scene = document.querySelector<HTMLElement>('.atlas-scene');
    if (scene?.dataset.hud !== 'off') {
      // The primary stage band is measured from DOM edges, independently of
      // the solver's output. Reader-authored overrides may intentionally use
      // more room; those defaults are not subject to the automatic minimum.
      const manual = window.__atlas?.state().manual ?? {};
      if (Object.keys(manual).length === 0) {
        const top = document.querySelector('.atlas-topbar')?.getBoundingClientRect().bottom ?? 0;
        const dock = document.querySelector('.atlas-hud__dock')?.getBoundingClientRect();
        const reader = document.querySelector('.atlas-reader');
        const drawer = !!document.querySelector('.atlas-panel__toggle') && shown(document.querySelector('.atlas-panel__toggle')!);
        const left = [...document.querySelectorAll('.atlas-hud__left [data-hud-panel]')].filter(shown);
        // Phones: the title and the rail's chip row are a header above the stage, not a column beside it.
        const x0 = W < 760 ? 0 : Math.max(0, ...left.map(e => e.getBoundingClientRect().right));
        const x1 = !drawer && reader && shown(reader) ? reader.getBoundingClientRect().left : W;
        // With a bottom drawer the stage is the page above it (docs/67 §2-2), so the height share is taken there.
        const page = drawer && reader ? reader.getBoundingClientRect().top : H;
        const y1 = Math.min(dock && dock.height > 0 ? dock.top : H, page);
        if (x1-x0 < W*.5-1 || y1-top < page*.6-1)
          out.push(`stage share: ${Math.round(x1-x0)}×${Math.round(y1-top)} < ${Math.round(W*.5)}×${Math.round(page*.6)}`);
      }
      for (const tab of document.querySelectorAll('[data-fold-tab],.atlas-card__tab,.atlas-reader__strip,.atlas-panels__bar')) {
        if (!shown(tab)) continue;
        const r=tab.getBoundingClientRect();
        if (r.width < 44-1 || r.height < 44-1) out.push(`fold tap target: ${tab.className} ${Math.round(r.width)}×${Math.round(r.height)}`);
        if (!tab.textContent?.trim()) out.push(`unlabelled fold tab: ${tab.className}`);
        if (tab.getAttribute('aria-expanded') !== 'false') out.push(`fold aria-expanded: ${tab.className}`);
      }
    }
    return out;
  });
}

/**
 * Touch rules (docs/95 §2, docs/67 §2-7): in the top bar and the dock every control can be hit on 44 × 44 px and no two
 * hit areas overlap; HUD text is at least 12 px. Hit area = the box plus its absolutely placed `::before` / `::after`.
 * Two controls share room by design: a beat tick is 44 px tall and as wide as its share of its chapter's segment (the
 * reader's ‹ › do the same on 44 px), and the timeline's playhead lies over the tick it rests on.
 * Empty on a page without a coarse pointer.
 */
export function touchIssues(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    if (!window.matchMedia('(pointer: coarse)').matches) return [];
    const out: string[] = [];
    const shown = (el: Element) => {
      for (let e: Element | null = el; e; e = e.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number.parseFloat(cs.opacity) < 0.05 || cs.clipPath === 'inset(50%)') return false;
      }
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight;
    };
    const name = (el: Element) => `${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 24)} .${(el.getAttribute('class') ?? '').split(' ')[0]}`;
    const hitBox = (el: Element) => {
      const r = el.getBoundingClientRect();
      const box = { l: r.left, t: r.top, r: r.right, b: r.bottom };
      for (const pseudo of ['::before', '::after']) {
        const cs = getComputedStyle(el, pseudo);
        if (cs.content === 'none' || cs.display === 'none' || cs.position !== 'absolute') continue;
        const [x, y, w, h] = [cs.left, cs.top, cs.width, cs.height].map(Number.parseFloat) as [number, number, number, number];
        if (![x, y, w, h].every(Number.isFinite)) continue;
        const m = new DOMMatrixReadOnly(cs.transform === 'none' ? undefined : cs.transform);
        const [l, t] = [r.left + el.clientLeft + x + m.e, r.top + el.clientTop + y + m.f];
        Object.assign(box, { l: Math.min(box.l, l), t: Math.min(box.t, t), r: Math.max(box.r, l + w), b: Math.max(box.b, t + h) });
      }
      return box;
    };
    const controls = [...document.querySelectorAll('.atlas-topbar__row, .atlas-hud__dock')]
      .flatMap((root) => [...root.querySelectorAll('a[href], button, input, select, [role="slider"]')])
      .filter(shown)
      .map((el) => ({ el, tick: el.hasAttribute('data-beat'), box: hitBox(el) }));
    for (const { el, tick, box } of controls) {
      const [w, h] = [box.r - box.l, box.b - box.t];
      if ((w < 43.5 && !tick) || h < 43.5) out.push(`touch target: ${name(el)} ${Math.round(w)}×${Math.round(h)}`);
    }
    for (const [i, a] of controls.entries())
      for (const b of controls.slice(i + 1)) {
        if (a.el.matches('[role="slider"]') || b.el.matches('[role="slider"]')) continue;
        if (a.tick !== b.tick && a.el.closest('li') === b.el.closest('li')) continue;
        const [x, y] = [Math.min(a.box.r, b.box.r) - Math.max(a.box.l, b.box.l), Math.min(a.box.b, b.box.b) - Math.max(a.box.t, b.box.t)];
        if (x > 1.5 && y > 1.5) out.push(`touch overlap: ${name(a.el)} × ${name(b.el)} ${Math.round(x)}×${Math.round(y)}`);
      }
    const small = new Map<string, string>();
    const scene = document.querySelector('.atlas-scene');
    const walker = scene && document.createTreeWalker(scene, NodeFilter.SHOW_TEXT);
    while (walker?.nextNode()) {
      const text = walker.currentNode.textContent!.trim();
      const el = walker.currentNode.parentElement!;
      if (!text || el.closest('script, style, title, desc')) continue;
      let px = Number.parseFloat(getComputedStyle(el).fontSize);
      if (el instanceof SVGGraphicsElement) {
        const m = el.getScreenCTM();
        if (m) px *= Math.hypot(m.b, m.d);
      }
      if (px >= 11.9 || !shown(el)) continue;
      const cls = (e: Element) => (e.getAttribute('class') ?? '').split(' ')[0];
      const key = `.${cls(el) || `${cls(el.closest('[class]') ?? el)} ${el.tagName.toLowerCase()}`}`;
      if (!small.has(key)) small.set(key, `small text: ${key} ${px.toFixed(1)}px "${text.slice(0, 24)}"`);
    }
    return [...out, ...small.values()];
  });
}

/** Smallest text in a dense diagram drawn in viewBox units (docs/95 §3); everything else on touch is 12 px. */
export const DIAGRAM_MIN = 11;

/**
 * Text in an open card (or any `root`), HTML and SVG: does it leave its own box or the root, touch a neighbouring text or
 * cross a line of the drawing? `min` is the smallest effective size of SVG text, after the drawing's own scale.
 */
export function textIssues(page: Page, root = '.atlas-card'): Promise<{ issues: string[]; min: number | null; texts: number }> {
  return page.evaluate((selector) => {
    const issues = new Set<string>();
    let min: number | null = null;
    type Box = { l: number; t: number; r: number; b: number };
    const items: { el: Element; own: Element; text: string; box: Box }[] = [];
    const visible = (el: Element, stop: Element) => {
      if (!el.checkVisibility()) return false; // Inside a closed <details>.
      for (let e: Element | null = el; e; e = e === stop ? null : e.parentElement) {
        const cs = getComputedStyle(e);
        if (cs.display === 'none' || cs.visibility === 'hidden' || Number.parseFloat(cs.opacity) < 0.05 || cs.clipPath === 'inset(50%)') return false;
      }
      return true;
    };
    const painted = (el: Element) => {
      const cs = getComputedStyle(el);
      return [cs.fill, cs.stroke].some((c) => c !== 'none' && c !== 'transparent' && !/, 0\)$/.test(c));
    };
    /** The letters themselves: about 0.72 em high in the middle of the line. */
    const letters = (r: DOMRect, px: number): Box => ({ l: r.left, r: r.right, t: (r.top + r.bottom) / 2 - px * 0.36, b: (r.top + r.bottom) / 2 + px * 0.36 });
    for (const host of document.querySelectorAll(selector)) {
      // The part of the card its scrolling ancestors leave in view, sideways.
      const whole = host.getBoundingClientRect();
      const edge = { left: whole.left, right: whole.right, top: whole.top, bottom: whole.bottom, width: whole.width, height: whole.height };
      for (let e = host.parentElement; e; e = e.parentElement)
        if (getComputedStyle(e).overflowX !== 'visible') {
          const r = e.getBoundingClientRect();
          Object.assign(edge, { left: Math.max(edge.left, r.left), right: Math.min(edge.right, r.right) });
        }
      if (edge.width < 2 || edge.height < 2 || !visible(host, document.documentElement)) continue;
      const first = items.length;
      const add = (el: Element, own: Element, text: string, r: DOMRect, px: number) => {
        const box = letters(r, px);
        items.push({ el, own, text: text.slice(0, 28), box });
        const o = own.getBoundingClientRect();
        if (own !== host && (r.left < o.left - 1 || r.right > o.right + 1 || box.t < o.top - 1 || box.b > o.bottom + 1)) issues.add(`leaves its box: "${text.slice(0, 28)}"`);
        const scrolls = (() => {
          for (let e: Element | null = el; e; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1) return true;
          return false;
        })();
        if (r.left < edge.left - 1 || r.right > edge.right + 1 || (!scrolls && (box.t < edge.top - 1 || box.b > edge.bottom + 1))) issues.add(`leaves the card: "${text.slice(0, 28)}"`);
      };
      for (const el of host.querySelectorAll<SVGTextElement>('svg text')) {
        const text = el.textContent!.trim();
        const r = el.getBoundingClientRect();
        if (!text || r.width < 0.5 || !visible(el, host) || !painted(el)) continue;
        const m = el.getScreenCTM()!;
        const scale = Math.hypot(m.b, m.d);
        const sizes = [el, ...el.querySelectorAll('tspan, textPath')].map((e) => Number.parseFloat(getComputedStyle(e).fontSize) * scale);
        min = Math.min(min ?? 99, ...sizes);
        if (el.querySelector('textPath')) continue; // Set along a curve: its box is not its shape.
        // Its own box: the painted rect of its group that holds one of its ends or its middle.
        const y = (r.top + r.bottom) / 2;
        const own = [...(el.parentElement?.querySelectorAll(':scope > rect') ?? [])].find((e) => {
          const b = e.getBoundingClientRect();
          return painted(e) && b.top <= y && b.bottom >= y && [r.left + 1, (r.left + r.right) / 2, r.right - 1].some((x) => b.left <= x && b.right >= x);
        });
        add(el, own ?? host, text, r, Math.max(...sizes));
      }
      const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const text = walker.currentNode.textContent!.trim();
        const el = walker.currentNode.parentElement!;
        if (!text || el.closest('svg, script, style') || !visible(el, host)) continue;
        const range = document.createRange();
        range.selectNodeContents(walker.currentNode);
        const own = el.closest('button, a, dt, dd, td, th, li, p, h3, figcaption, summary') ?? host;
        for (const r of range.getClientRects()) if (r.width > 0.5) add(el, host.contains(own) ? own : host, text, r, Number.parseFloat(getComputedStyle(el).fontSize));
      }
      const mine = items.slice(first);
      const lines = [...host.querySelectorAll('svg line')].filter((e) => visible(e, host) && painted(e)).map((e) => e.getBoundingClientRect());
      for (const [i, a] of mine.entries()) {
        for (const b of mine.slice(i + 1)) {
          if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
          if (Math.min(a.box.r, b.box.r) - Math.max(a.box.l, b.box.l) > -1 && Math.min(a.box.b, b.box.b) - Math.max(a.box.t, b.box.t) > 0) issues.add(`touches: "${a.text}" × "${b.text}"`);
        }
        for (const l of lines)
          if (a.el instanceof SVGElement && Math.min(a.box.r, l.right) - Math.max(a.box.l, l.left) > (l.width > 1 ? 1 : -0.5) && Math.min(a.box.b, l.bottom) - Math.max(a.box.t, l.top) > (l.height > 1 ? 1 : -0.5)) issues.add(`crosses a line: "${a.text}"`);
      }
    }
    return { issues: [...issues], min: min === null ? null : Math.round(min * 10) / 10, texts: items.length };
  }, root);
}

/** Seed before navigation in e2e, except the explicit first-run case. */
export async function seedGuideSeen(page: Page): Promise<void> {
  await page.addInitScript(() => { try { localStorage.setItem('atlas:guide-seen', '1'); } catch { /* blocked storage */ } });
}

/** Shared Playwright fixture; routine specs should import hudTest as test. */
export const hudTest = base.extend<{ firstRun: boolean }>({
  firstRun: [false, { option: true }],
  page: async ({ page, firstRun }, use) => {
    // Under automation the guide never auto-opens unless the page opts in (lib/prefs.ts GUIDE_FIRST_RUN_TEST_KEY).
    if (firstRun) await page.addInitScript(() => { try { localStorage.setItem('atlas:guide-first-run-test', '1'); } catch { /* blocked storage */ } });
    else await seedGuideSeen(page);
    await use(page);
  },
});
