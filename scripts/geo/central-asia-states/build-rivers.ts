/** Natural Earth 1:10m modern river centrelines; schematic geographical context, not historical channels. */
import { readFileSync } from 'node:fs';
import type { FeatureCollection, LineString, MultiLineString } from 'geojson';
import { mapshaper, writeJson } from '../lib/common';
const DIR = 'scripts/geo/central-asia-states';
const raw = JSON.parse(readFileSync(`${DIR}/raw/ne_10m_rivers_lake_centerlines.geojson`, 'utf8')) as FeatureCollection;
const rivers: [string, string[], string, string][] = [
 ['amu-darya', ['Amu Darya'], 'Amu Darya', '阿姆河'],
 ['syr-darya', ['Syr Darya'], 'Syr Darya', '锡尔河'],
 ['irtysh', ['Irtysh'], 'Irtysh', '额尔齐斯河'],
 ['tarim', ['Tarim'], 'Tarim', '塔里木河'],
 ['indus', ['Indus'], 'Indus', '印度河'],
 ['ural', ['Ural'], 'Ural', '乌拉尔河'],
 ['volga', ['Volga'], 'Volga', '伏尔加河'],
];
const out: FeatureCollection = { type: 'FeatureCollection', features: [] };
for (const [id, names, en, zh] of rivers) {
 const selected: FeatureCollection = { type: 'FeatureCollection', features: raw.features.filter(f => names.includes(String(f.properties?.name_en ?? f.properties?.name).replace(/\s+/g, ' '))) };
 if (!selected.features.length) throw new Error(`missing NE river ${id}`);
 const clipped = await mapshaper('-i a.json -clip bbox=44,24,100,56 -simplify dp interval=500 keep-shapes', { a: selected });
 const coordinates = clipped.features.flatMap(f => f.geometry.type === 'LineString' ? [(f.geometry as LineString).coordinates] : (f.geometry as MultiLineString).coordinates);
 if (!coordinates.length) throw new Error(`no reach inside plate: ${id}`);
 out.features.push({ type: 'Feature', properties: { id: `river-${id}-ca`, name: { en, zh } }, geometry: { type: 'MultiLineString', coordinates } });
}
writeJson('public/geo/central-asia-states-rivers.json', out);
console.log(`${out.features.length} rivers; modern courses throughout; no reconstructed Aral lake outlines`);
