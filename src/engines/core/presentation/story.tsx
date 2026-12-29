/**
 * STORY (docs/101): in the iPad app an opened topic plays itself. The presentation starts with the page, turns its own
 * pages and reads aloud; the only controls are Next and Sound beside the caption, the way home, and Explore, which
 * opens the full page (HUD, reader, tools). The website never gets here: `data-world` and `data-story` are set on
 * <html> by an inline script that runs in the app only (src/play/WorldHead.astro), and the styles are in
 * src/play/topic.css, which only the app loads.
 */
import { localeHref } from '../../../i18n';
import { useT } from '../context';
import type { Locale } from '../types';

/** The topic whose full page was opened last (this tab): a reload or a language switch stays there. The home page clears it. */
export const EXPLORE_KEY = 'atlas:explore';
/** The home page's sound switch (src/play/play.ts): one switch for the whole app. */
export const MUTE_KEY = 'atlas:play:mute';
/** A touch on the stage holds the pages this long (ms) after the last one, then they go on by themselves. */
export const STORY_RESUME_MS = 6_000;

const root = () => document.documentElement;
/** A topic page of the app: its presentation is the story. */
export const inApp = (): boolean => typeof document !== 'undefined' && root().dataset.world !== undefined;
/** The page opens as a story (not on the full page the child had chosen). */
export const opensAsStory = (): boolean => typeof document !== 'undefined' && root().dataset.story !== undefined;

const awake = (on: boolean) =>
  (window as { Capacitor?: { Plugins?: { AtlasAwake?: { set(o: { on: boolean }): Promise<unknown> } } } }).Capacitor?.Plugins?.AtlasAwake?.set({ on }).catch(() => {});

/** The story starts (`topic` null) or gives way to the full page of `topic`. */
export function markStory(on: boolean, topic: string): void {
  if (on) root().dataset.story = '';
  else delete root().dataset.story;
  // No touch for minutes is normal while it plays: the screen stays on.
  void awake(on);
  try {
    if (on) sessionStorage.removeItem(EXPLORE_KEY);
    else sessionStorage.setItem(EXPLORE_KEY, topic);
  } catch {
    // Storage unavailable: a reload starts the story again.
  }
}

export function readSound(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) !== '1';
  } catch {
    return true;
  }
}
export function writeSound(on: boolean): void {
  try {
    if (on) localStorage.removeItem(MUTE_KEY);
    else localStorage.setItem(MUTE_KEY, '1');
  } catch {
    // Storage unavailable: the switch still works for this page.
  }
}

const ICONS = {
  home: 'M14.5 5 8 12l6.5 7',
  explore: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm4.8 11.3L20 20',
  next: 'M5 5.5v13L14 12Zm13 0v13',
  again: 'M5 12a7 7 0 1 0 2.4-5.3M5 4.5v4h4',
  sound: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15 9a4.2 4.2 0 0 1 0 6m2.6-8.6a8 8 0 0 1 0 11.2',
  mute: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5ZM15.5 9.5l5 5m0-5-5 5',
} as const;
const Icon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

export interface StoryControlsProps {
  locale: Locale;
  sound: boolean;
  /** The last page is on show: Next becomes "again". */
  last: boolean;
  onNext(): void;
  onAgain(): void;
  onSound(on: boolean): void;
  onExplore(): void;
}

/**
 * Everything a child needs while a topic plays. `data-story-control`: a tap here does not hold the pages.
 * `data-hud-panel`: the engines lay their labels and drawings clear of the corner buttons.
 */
export function StoryControls({ locale, sound, last, onNext, onAgain, onSound, onExplore }: StoryControlsProps) {
  const tr = useT();
  return (
    <div className="atlas-story" data-story-control="">
      <a className="atlas-story__home" data-hud-panel="present-home" href={localeHref(locale, '/')} aria-label={tr('story.home')}>
        <Icon name="home" />
      </a>
      <button type="button" className="atlas-story__explore" data-hud-panel="present-explore" onClick={onExplore}>
        <Icon name="explore" />
        <span>{tr('story.explore')}</span>
      </button>
      <div className="atlas-story__side">
        <button type="button" className="atlas-story__btn" aria-pressed={sound} onClick={() => onSound(!sound)}>
          <i>
            <Icon name={sound ? 'sound' : 'mute'} />
          </i>
          <span>{tr('story.sound')}</span>
        </button>
        <button type="button" className="atlas-story__btn atlas-story__btn--next" onClick={last ? onAgain : onNext}>
          <i>
            <Icon name={last ? 'again' : 'next'} />
          </i>
          <span>{tr(last ? 'story.again' : 'story.next')}</span>
        </button>
      </div>
    </div>
  );
}
