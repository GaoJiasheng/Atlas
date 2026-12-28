/**
 * The modules a map topic's plain visit loads beyond the shared chunks and its view, read from the topic and its data
 * (paths relative to this engine): its map, the kits its data selects (kits.ts) and the HUD of the deep-time maps.
 * The build preloads them from the topic page (scripts/lib/first-frame-preload.ts) and scripts/js-budget.ts counts
 * them. Runs in Node only.
 */
import type { TopicMeta } from '../core/types';
import { timeKits } from './kits';

type FrameTopic = Pick<TopicMeta, 'temporalMode' | 'basemap' | 'datedLayers' | 'readouts' | 'modernInset'>;

/** The engine view `engineView` mounts (core/loading.ts). */
export function timeView(topic: Pick<TopicMeta, 'temporalMode'>): string {
  return topic.temporalMode === 'climatology' ? 'ClimatologyView.tsx' : topic.temporalMode === 'geography' ? 'GeographyView.tsx' : 'View.tsx';
}

/** `figure`: the opening beat shows a figure (only the monthly view opens on a beat). */
export function firstFrameModules(topic: FrameTopic, { figure = false } = {}): string[] {
  if (topic.temporalMode === 'climatology' || topic.temporalMode === 'geography')
    return ['stages/geo/climatologyController.ts', ...(figure && topic.temporalMode === 'climatology' ? ['BeatFigure.tsx'] : [])];
  if (topic.basemap?.rotation) return ['kits.ts', 'rotation-map.ts', 'rotation-ui.tsx'];
  if (topic.basemap?.reconstruction) return ['kits.ts', 'reconstruction-map.ts', ...(topic.modernInset ? ['ModernInset.tsx', 'deep-time-transport.ts'] : [])];
  return ['kits.ts', 'stages/geo/controller.ts', ...timeKits(topic).map((kit) => `kits/${kit}.ts`)];
}
