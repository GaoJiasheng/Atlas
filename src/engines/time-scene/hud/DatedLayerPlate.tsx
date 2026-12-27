/** Map counts, area totals and official yearly figures belong in the left PLATE block (docs/08 §2). */
import { useMemo, useSyncExternalStore } from 'react';
import type { DatedLayerDef, ReadoutDef } from '../../../content/schema/topic';
import type { Locale } from '../../core/types';
import { t, tx } from '../../../i18n';
import { SourceRefs } from '../../widgets/SourcePopover';
import { HudFold } from './HudFold';
import { formatTime } from '../lib/format';
import { toNumber } from '../lib/time';
import { datedLayerState, datedLayerSum, lastAtOrBefore, type DatedLayerIndex } from '../lib/datedLayers';
import type { Playhead } from '../lib/playhead';

const plateNumber = (value: number, decimals: number, locale: Locale) =>
  value.toLocaleString(locale === 'zh' ? 'zh-SG' : 'en-SG', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export function DatedLayerPlate({ readouts = [], definitions, indexes, layers, playhead, locale, catalogueLayers, selectedSummary }: {
  selectedSummary?: import('../../../i18n').BilingualText;
  readouts?: readonly ReadoutDef[];
  catalogueLayers?: readonly import('../lib/catalogue').CatalogueLayer[];
  definitions: readonly DatedLayerDef[];
  indexes: readonly { id: string; index: DatedLayerIndex }[];
  layers: readonly string[];
  playhead: Playhead;
  locale: Locale;
}) {
  const counted = definitions.filter((layer) => layer.count || layer.sum);
  // Only re-render on a count boundary, rather than every frame of an eased playhead.
  const snapshot = () => counted.map((layer) => {
    if (!layers.includes(layer.id)) return '0';
    const loaded = indexes.find((entry) => entry.id === layer.id);
    if (catalogueLayers?.some((entry) => entry.id === layer.id && entry.status === 'error' && entry.geometryStatus !== 'ready')) return 'error';
    if (!loaded) return '—';
    return layer.sum ? datedLayerSum(loaded.index, playhead.get()).toFixed(layer.sum.decimals) : String(datedLayerState(loaded.index, playhead.get()).visible);
  }).join('|');
  const values = useSyncExternalStore(playhead.subscribe, snapshot, snapshot).split('|');
  const dates = useMemo(() => readouts.map((row) => row.series.map((point) => toNumber(point.t))), [readouts]);
  const readoutSnapshot = () => dates.map((row) => lastAtOrBefore(row, playhead.get())).join('|');
  const points = useSyncExternalStore(playhead.subscribe, readoutSnapshot, readoutSnapshot).split('|').map(Number);
  // A run of reference layers with the same release and note (PB2002's four classes) states them once.
  const refKey = (layer: DatedLayerDef | undefined) => layer?.temporal?.mode === 'reference' ? `${layer.temporal.release}|${layer.temporal.note.en}` : null;
  return (
    <HudFold className="ts-plate" panel="plate" kind="plate" headClassName="ts-plate__head" title={<>{t('en', 'hud.plate').toLocaleUpperCase('en')} <small lang="zh-Hans">{t('zh', 'hud.plate')}</small></>}>
      <dl className="ts-plate__rows">
        {readouts.map((row, i) => {
          const point = row.series[points[i]!];
          return <div key={row.id} className="ts-plate__row" data-readout={row.id} data-enabled="true">
            <dt>{tx(row.label, locale)}<small className="ts-plate__ref">{point && formatTime(point.t, locale, 'month')}<SourceRefs ids={row.sources} locale={locale} /></small></dt>
            <dd>{point ? `${plateNumber(point.v, row.decimals, locale)} ${tx(row.unit, locale)}` : '—'}</dd>
          </div>;
        })}
        {counted.map((layer, i) => <div key={layer.id} className="ts-plate__row" data-dated-count={layer.id} data-enabled={layers.includes(layer.id)}>
          <dt>{tx(layer.countLabel ?? layer.label, locale)}{layer.temporal?.mode === 'reference' && refKey(layer) !== refKey(counted[i - 1]) && <small className="ts-plate__ref">REF. · {layer.temporal.release} · {tx(layer.temporal.note, locale)}</small>}</dt>
          <dd>{values[i] === 'error' ? (locale === 'en' ? 'Layer could not be loaded' : '图层未能载入') : values[i] === '—' ? '—' : layer.sum ? `${plateNumber(Number(values[i]), layer.sum.decimals, locale)} ${tx(layer.sum.unit, locale)}` : Number(values[i]).toLocaleString(locale === 'zh' ? 'zh-SG' : 'en-SG')}</dd>
        </div>)}
        {selectedSummary && <div className="ts-plate__row"><dt>{locale === 'en' ? 'Selected' : '已选'}</dt><dd>{tx(selectedSummary, locale)}</dd></div>}
      </dl>
    </HudFold>
  );
}
