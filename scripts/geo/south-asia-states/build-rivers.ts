/** Natural Earth 5.1.2 public-domain present river courses; no ancient-course reconstruction. */
import { readFileSync } from 'node:fs';
import type { FeatureCollection } from 'geojson';
import { mapshaper, writeJson } from '../lib/common';
const DIR = 'scripts/geo/south-asia-states';
const names: [string, string, string, string[]][] = [
 ['indus','Indus','印度河',['Indus','Shiquan']],
 ['ganges','Ganges','恒河',['Ganges']],
 ['yamuna','Yamuna','亚穆纳河',['Yamuna']],
 ['brahmaputra','Brahmaputra (Yarlung Tsangpo)','布拉马普特拉河（雅鲁藏布江）',['Brahmaputra','Damqogkanbab','Dihang']],
 ['sutlej','Sutlej','萨特莱杰河',['Sutlej']],
 ['ravi','Ravi','拉维河',['Ravi']],
 ['beas','Beas','比亚斯河',['Beas']],
 ['tungabhadra','Tungabhadra','栋格珀德拉河',['Tungabhadra']],
 ['chenab','Chenab','杰纳布河',['Chenab']],
 ['jhelum','Jhelum','杰赫勒姆河',['Jhelum']],
 ['narmada','Narmada','讷尔默达河',['Narmada']],
 ['godavari','Godavari','戈达瓦里河',['Godävari']],
 ['krishna','Krishna','克里希纳河',['Krishna']],
 ['kaveri','Kaveri','高韦里河',['Cauvery','Kolidam']],
 ['mahaweli','Mahaweli','马哈韦利河',['Mahaweli']],
 ['irrawaddy','Irrawaddy','伊洛瓦底江',['Irrawaddy','Irrawaddy Delta']],
];
const fc = JSON.parse(readFileSync(`${DIR}/raw/ne-rivers.geojson`, 'utf8')) as FeatureCollection;
const selected: FeatureCollection = { type:'FeatureCollection', features: names.flatMap(([id,en,zh,ne]) => fc.features.filter(f => ne.includes(String(f.properties?.name_en))).map(f => ({...f, properties:{id:`river-${id}-sa`,name:{en,zh}}}))) };
const result = await mapshaper('-i rivers.json -clip bbox=60,-1,100,39 -simplify dp interval=500 keep-shapes', {rivers:selected}, 'precision=0.00001');
const grouped: FeatureCollection = {type:'FeatureCollection', features:[]};
for (const f of result.features) {
  const id = String(f.properties?.id);
  let out = grouped.features.find(x => x.properties?.id === id);
  if (!out) {out = {type:'Feature',properties:f.properties,geometry:{type:'MultiLineString',coordinates:[]}}; grouped.features.push(out);}
  if (out.geometry.type === 'MultiLineString') {
    if (f.geometry.type === 'LineString') out.geometry.coordinates.push(f.geometry.coordinates);
    else if (f.geometry.type === 'MultiLineString') out.geometry.coordinates.push(...f.geometry.coordinates);
  }
}
writeJson('public/geo/south-asia-plate-rivers.json', grouped);
console.log(`${result.features.length} river reaches, ${Buffer.byteLength(JSON.stringify(result))} bytes`);
