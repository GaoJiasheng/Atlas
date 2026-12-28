/** Pure HUD room policy. All dimensions are CSS pixels, never device models. */
export type LeftColumn = 'open' | 'compact' | 'collapsed';
export interface HudFolds {
  reader: boolean;
  panelsOpen: boolean;
  cardOpen: boolean;
  plateOpen: boolean;
  legendsOpen: boolean;
  leftColumn: LeftColumn;
}
export type HudOverrides = Partial<HudFolds>;
export interface FreeStage {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export interface HudMeasurements {
  top: number;
  bottom: number;
  /** `overflow`: how far the column's content (the rail at a few rows, every other block at its natural
   * height, metadata shown) runs past the column's own box; > 0 means it would spill under the dock. */
  left: { width: number; height: number; metadata: number; overflow?: number };
  right: { width: number; height: number; legends: number; card: number };
  reader: number;
  /** Space between the viewport edge and the column's outer edge. */
  edge: number;
  tab: number;
  /** Height of the bottom reader drawer when one is shown (included in `bottom`). In drawer
   * layouts the stage is the page above the drawer, so its height share is taken against that. */
  sheet?: number;
}
export const OPEN_FOLDS: HudFolds = {
  reader: true,
  panelsOpen: true,
  cardOpen: true,
  plateOpen: true,
  legendsOpen: true,
  leftColumn: 'open',
};
const TOUCH_PORTRAIT_FOLDS: HudOverrides = { leftColumn: 'collapsed', cardOpen: false, legendsOpen: false };
/** Phones (< 760 CSS px): the left column is a short header (title + the rail's chip row), not a column. */
export const PHONE_MAX_WIDTH = 759;
/** Touch screens from this width are tablets for the top bar and the portrait fold (an iPad mini is 744 px; docs/95). */
export const TABLET_MIN_WIDTH = 600;
export function usesReaderDrawer(width: number, height: number): boolean {
  return width < 1024 || (height > width && width < 1100);
}
export interface HudRoom {
  /** The CSS viewport this room was solved for (tests wait for it to match after a resize). */
  viewport: { width: number; height: number };
  folds: HudFolds;
  readerWidth: number;
  drawer: boolean;
  /** Primary stage band, between the left column and reader, below topbar and above dock. */
  stage: FreeStage;
  meetsShare: boolean;
  steps: ('legends' | 'card' | 'metadata' | 'left' | 'reader-width')[];
}
/** `touch`: a coarse pointer. Held upright, such a tablet starts with the left column, the card and the panels folded, at
 * any width (docs/95): open they cover half the stage, and the chapter axis already changes chapters. */
export function solveHudRoom(viewport: { width: number; height: number; touch?: boolean }, sizes: HudMeasurements, manual: HudOverrides = {}): HudRoom {
  const { width: w, height: h } = viewport;
  const drawer = usesReaderDrawer(w, h);
  // On a phone the left block sits above the stage instead of beside it: it never narrows the
  // stage and is never folded automatically (the rail's chip row is the phone's chapter list).
  const phone = w <= PHONE_MAX_WIDTH;
  const folds: HudFolds = { ...OPEN_FOLDS, ...(viewport.touch && h > w && w >= TABLET_MIN_WIDTH ? TOUCH_PORTRAIT_FOLDS : {}), ...manual };
  let readerWidth = Math.max(340, sizes.reader);
  const steps: HudRoom['steps'] = [];
  const rect = (): FreeStage => {
    const left = phone ? 0 : folds.leftColumn === 'collapsed' ? sizes.tab : sizes.left.width;
    const leftHeight =
      folds.leftColumn === 'collapsed' ? 0 : sizes.left.height - (folds.leftColumn === 'compact' ? sizes.left.metadata : 0);
    const rightHeight = sizes.right.height - (folds.cardOpen ? 0 : sizes.right.card) - (folds.legendsOpen ? 0 : sizes.right.legends);
    const available = Math.max(0, h - sizes.top - sizes.bottom);
    // Corner stacks must fit above the dock. Folding legends/card and metadata
    // releases the vertical pressure before the whole column is folded.
    const pressure = Math.max(0, leftHeight - available, rightHeight - available);
    // With the reader in a bottom drawer, the right column (card, LAYERS / KEY)
    // is what bounds the stage on the right; folded, only its tabs remain.
    const right = drawer ? (folds.cardOpen || folds.legendsOpen ? sizes.right.width : sizes.tab) : folds.reader ? readerWidth : sizes.tab;
    return {
      x0: sizes.edge + left,
      x1: Math.max(sizes.edge + left, w - sizes.edge - right),
      y0: sizes.top,
      y1: Math.max(sizes.top, h - sizes.bottom - pressure),
    };
  };
  const stageHeight = drawer ? h - (sizes.sheet ?? 0) : h;
  const fits = () => {
    const r = rect();
    return r.x1 - r.x0 >= w * 0.5 && r.y1 - r.y0 >= stageHeight * 0.6;
  };
  const attempt = (step: HudRoom['steps'][number], field: keyof HudFolds, apply: () => void) => {
    if (!fits() && manual[field] === undefined) {
      apply();
      steps.push(step);
    }
  };
  attempt('legends', 'legendsOpen', () => {
    folds.legendsOpen = false;
  });
  attempt('card', 'cardOpen', () => {
    folds.cardOpen = false;
  });
  if (!phone && folds.leftColumn !== 'collapsed') {
    attempt('metadata', 'leftColumn', () => {
      folds.leftColumn = 'compact';
    });
    attempt('left', 'leftColumn', () => {
      folds.leftColumn = 'collapsed';
    });
  }
  // A column that cannot hold its own content (a tall title + metadata above a PLATE) spills under the
  // chapter axis even when the stage share is met: hide the metadata first, at any size. The rail
  // and the blocks then share what is left, each scrolling.
  if (!phone && folds.leftColumn === 'open' && manual.leftColumn === undefined && (sizes.left.overflow ?? 0) > 0) {
    folds.leftColumn = 'compact';
    steps.push('metadata');
  }
  if (!fits() && !drawer && folds.reader && readerWidth > 340) {
    readerWidth = 340;
    steps.push('reader-width');
  }
  return { viewport: { width: w, height: h }, folds, readerWidth, drawer, stage: rect(), meetsShare: fits(), steps };
}

/** Empty rectangles within a stage, with an optional gutter around HUD blocks.
 * Shared by the host's largest-area policy and SpaceScene's camera-fit policy. */
export function emptyStageRects(width: number, height: number, obstacles: readonly FreeStage[], gap = 0): FreeStage[] {
  const blocks = obstacles.filter(r => r.x1 > 0 && r.y1 > 0 && r.x0 < width && r.y0 < height)
    .map(r => ({x0:Math.max(gap,r.x0-gap),x1:Math.min(width-gap,r.x1+gap),y0:Math.max(gap,r.y0-gap),y1:Math.min(height-gap,r.y1+gap)}));
  const xs = [...new Set([gap,width-gap,...blocks.flatMap(r=>[r.x0,r.x1])])].sort((a,b)=>a-b);
  const out: FreeStage[] = [];
  for (let i=0; i<xs.length-1; i++) for (let j=i+1; j<xs.length; j++) {
    const x0=xs[i]!,x1=xs[j]!;
    let y0=gap;
    const consider = (y1: number) => { if (y1>=y0) out.push({x0,x1,y0,y1}); };
    for (const r of blocks.filter(r=>r.x0<x1 && r.x1>x0).sort((a,b)=>a.y0-b.y0)) {
      consider(r.y0);
      y0=Math.max(y0,r.y1);
    }
    consider(height-gap);
  }
  return out;
}

/** Largest unobstructed rectangle within a stage. Coordinates are stage-local. */
export function measureFreeStage(width: number, height: number, obstacles: readonly FreeStage[]): FreeStage {
  const area = (r: FreeStage) => (r.x1-r.x0)*(r.y1-r.y0);
  return emptyStageRects(width,height,obstacles).reduce<FreeStage | null>((best,r)=>!best || area(r)>area(best)?r:best,null)
    ?? {x0:0,y0:0,x1:0,y1:0};
}
