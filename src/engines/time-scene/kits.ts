/**
 * Parts of the chronological map that only some topics' data select, fetched with the topic data before the view
 * renders (core/loading-data.ts), so the view and the map controller call them synchronously and nothing appears late:
 * dated layers and PLATE readouts (`dated`), selectable catalogues over them (`catalogue`) and a regional plate's
 * rivers (`rivers`). The page preloads the topic's kits and scripts/js-budget.ts counts them (first-frame.ts).
 */
import type { TopicMeta } from '../core/types';

type DatedKit = typeof import('./kits/dated');
type CatalogueKit = typeof import('./kits/catalogue');
type RiversKit = typeof import('./kits/rivers');
export type TimeKitName = 'dated' | 'catalogue' | 'rivers';
type KitTopic = Pick<TopicMeta, 'temporalMode' | 'basemap' | 'datedLayers' | 'readouts'>;

export const kits: { dated: DatedKit | null; catalogue: CatalogueKit | null; rivers: RiversKit | null } = { dated: null, catalogue: null, rivers: null };

const loaders: Record<TimeKitName, () => Promise<unknown>> = {
  dated: () => import('./kits/dated').then((m) => { kits.dated = m; }),
  catalogue: () => import('./kits/catalogue').then((m) => { kits.catalogue = m; }),
  rivers: () => import('./kits/rivers').then((m) => { kits.rivers = m; }),
};

/** The kits this topic's map and HUD are drawn with. */
export function timeKits(topic: KitTopic): TimeKitName[] {
  if (topic.temporalMode === 'climatology' || topic.temporalMode === 'geography') return [];
  const needs: Record<TimeKitName, boolean> = {
    dated: !!topic.datedLayers?.length || !!topic.readouts,
    catalogue: !!topic.datedLayers?.some((layer) => layer.catalogue),
    rivers: !!topic.basemap?.region?.rivers,
  };
  return (Object.keys(needs) as TimeKitName[]).filter((kit) => needs[kit]);
}

export async function loadTimeKits(topic: KitTopic): Promise<void> {
  await Promise.all(timeKits(topic).filter((kit) => !kits[kit]).map((kit) => loaders[kit]()));
}
