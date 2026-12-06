/**
 * [G3] River layer of the China 1911–1949 plate, public/geo/china-1911-1949-rivers.json
 * (riversFile, docs/06 「区域底图」).
 *
 *   pnpm tsx scripts/geo/china-1911-1949/build-rivers.ts
 *
 * Only Natural Earth 1:10m `rivers_lake_centerlines` (public domain;
 * raw/ne/ne_10m_rivers_lake_centerlines.geojson, the GitHub GeoJSON release,
 * SHA-256 in SOURCES-GEO.md), picked by `name_en`, clipped to the plate,
 * simplified (mapshaper DP 500 m). Today's courses throughout, with one dated
 * change: the Yellow River downstream of the Huayuankou breach (113.68° E,
 * docs/84 §8 G3) did not carry the river from the breach on 9 June 1938 until
 * the dyke was closed on 15 March 1947, so that reach is written as two dated
 * features (`to` 1938-06-09, `from` 1947-03-15). The 1938–1947 course through
 * the Huai basin is not drawn here (no traced source yet).
 */
import { readFileSync } from 'node:fs';
import type { Feature, FeatureCollection, LineString, MultiLineString, Position } from 'geojson';
import { mapshaperApi, writeJson } from '../lib/common';

const DIR = 'scripts/geo/china-1911-1949';
const BOX = [73, 15, 146, 54];
/** Huayuankou, where the Nationalist army breached the Yellow River dyke on 9 June 1938. */
const HUAYUANKOU_LNG = 113.68;

/** Natural Earth `name_en` values → river id and bilingual name; `east` / `west` keep only the reach on that side of a meridian. */
const RIVERS: { id: string; ne: string[]; en: string; zh: string; west?: number; east?: number; from?: string; to?: string }[] = [
  { id: 'yangtze', ne: ['Yangtze', 'Tongtian'], en: 'Yangtze', zh: '长江' },
  { id: 'huang-upper', ne: ['Huang', 'Yellow'], en: 'Yellow River', zh: '黄河', west: HUAYUANKOU_LNG },
  { id: 'huang-lower-to-1938', ne: ['Yellow'], en: 'Yellow River', zh: '黄河', east: HUAYUANKOU_LNG, to: '1938-06-09' },
  { id: 'huang-lower-from-1947', ne: ['Yellow'], en: 'Yellow River', zh: '黄河', east: HUAYUANKOU_LNG, from: '1947-03-15' },
  { id: 'huai', ne: ['Huai'], en: 'Huai', zh: '淮河' },
  { id: 'han', ne: ['Han'], en: 'Han', zh: '汉江', west: 120 },
  { id: 'xiang', ne: ['Xiang'], en: 'Xiang', zh: '湘江' },
  { id: 'gan', ne: ['Gan'], en: 'Gan', zh: '赣江' },
  { id: 'jialing', ne: ['Jialing'], en: 'Jialing', zh: '嘉陵江' },
  { id: 'wei', ne: ['Wei'], en: 'Wei', zh: '渭河' },
  { id: 'fen', ne: ['Fen'], en: 'Fen', zh: '汾河' },
  { id: 'hai', ne: ['Hai'], en: 'Hai', zh: '海河' },
  { id: 'xi', ne: ['Xi', 'Xun', 'Hongshui'], en: 'Xi (West River)', zh: '西江' },
  { id: 'min-fujian', ne: ['Min'], en: 'Min', zh: '闽江', east: 116 },
  { id: 'liao', ne: ['Liao', 'Xiliao'], en: 'Liao', zh: '辽河' },
  { id: 'songhua', ne: ['Sungari', 'Di’er Songhua'], en: 'Songhua (Sungari)', zh: '松花江' },
  { id: 'nen', ne: ['Nen'], en: 'Nen', zh: '嫩江' },
  { id: 'amur', ne: ['Amur', 'Ergun'], en: 'Amur (Heilong)', zh: '黑龙江' },
  { id: 'ussuri', ne: ['Ussuri'], en: 'Ussuri', zh: '乌苏里江' },
  { id: 'yalu', ne: ['Yalu'], en: 'Yalu', zh: '鸭绿江' },
  { id: 'red', ne: ['Red'], en: 'Red River', zh: '红河' },
  { id: 'mekong', ne: ['Mekong'], en: 'Mekong (Lancang)', zh: '湄公河（澜沧江）' },
  { id: 'salween', ne: ['Salween', 'Nu'], en: 'Salween (Nu)', zh: '萨尔温江（怒江）' },
  { id: 'irrawaddy', ne: ['Irrawaddy'], en: 'Irrawaddy', zh: '伊洛瓦底江' },
  { id: 'brahmaputra', ne: ['Damqogkanbab', 'Brahmaputra', 'Dihang'], en: 'Yarlung Tsangpo (Brahmaputra)', zh: '雅鲁藏布江' },
  { id: 'tarim', ne: ['Tarim'], en: 'Tarim', zh: '塔里木河' },
];

const ms = mapshaperApi();
const out0 = await ms.applyCommands(
  `-i ${DIR}/raw/ne/ne_10m_rivers_lake_centerlines.geojson -clip bbox=${BOX.join(',')} -simplify dp interval=500 keep-shapes -o out.json format=geojson precision=0.00001`,
  {},
);
const centre = JSON.parse(out0['out.json']!.toString()) as FeatureCollection;

const lines = (g: LineString | MultiLineString): Position[][] => (g.type === 'LineString' ? [g.coordinates] : g.coordinates);
/** Runs of a line on one side of a meridian (a run leaving the side ends at its last vertex on it). */
function side(parts: Position[][], keep: (lng: number) => boolean): Position[][] {
  return parts.flatMap((p) => {
    const runs: Position[][] = [];
    let run: Position[] = [];
    for (const pt of p) {
      if (keep(pt[0]!)) run.push(pt);
      else if (run.length) (runs.push(run), (run = []));
    }
    if (run.length) runs.push(run);
    return runs.filter((x) => x.length >= 2);
  });
}

const out: Feature[] = [];
const counts: string[] = [];
for (const r of RIVERS) {
  let parts = centre.features
    .filter((f) => f.geometry && r.ne.includes(String(f.properties?.name_en ?? f.properties?.name)))
    .flatMap((f) => lines(f.geometry as LineString | MultiLineString));
  if (r.west !== undefined) parts = side(parts, (lng) => lng <= r.west!);
  if (r.east !== undefined) parts = side(parts, (lng) => lng >= r.east!);
  if (!parts.length) throw new Error(`no Natural Earth geometry for ${r.en} (${r.id})`);
  counts.push(`${r.id} ${parts.length}`);
  const properties: Record<string, unknown> = { id: `river-${r.id}`, name: { en: r.en, zh: r.zh } };
  if (r.from) properties.from = r.from;
  if (r.to) properties.to = r.to;
  out.push({ type: 'Feature', properties, geometry: { type: 'MultiLineString', coordinates: parts } });
}

const file = 'public/geo/china-1911-1949-rivers.json';
writeJson(file, { type: 'FeatureCollection', features: out });
console.log(`${file}: ${out.length} features (${counts.join(', ')}), ${(readFileSync(file).length / 1024).toFixed(0)} KB`);
