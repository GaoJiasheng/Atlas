/** Historical/dispute point checks supplement ring validity; fail on missing or wrongly attributed control. */
import {readFileSync} from 'node:fs';
import {feature} from 'topojson-client';
import type {FeatureCollection,Polygon,MultiPolygon} from 'geojson';
import {pointInPolygon,writeJson} from '../lib/common';
const D='scripts/geo/west-asia-states';
const c=JSON.parse(readFileSync('src/content/topics/west-asia-states/data/control.json','utf8'));
const checks:[string,string,[number,number],string][]=[
 ['K0','Nineveh',[43.15,36.36],'neo-assyria'],['K0','Susa',[48.26,32.19],'elam'],
 ['K1','Persepolis',[52.89,29.94],'achaemenid'],['K2','Antioch',[36.16,36.20],'seleucid'],
 ['K3','Babylon',[44.42,32.54],'roman-empire'],['K3','Basra',[47.78,30.51],'roman-empire'],
 ['K4','Ctesiphon',[44.58,33.09],'sasanian'],['K5','Baghdad',[44.37,33.32],'abbasid'],
 ['K7','Jerusalem',[35.23,31.78],'kingdom-of-jerusalem'],['K8','Jerusalem',[35.23,31.78],'ayyubids'],
 ['K9','Baghdad',[44.37,33.32],'ilkhanate'],['K10','Isfahan',[51.67,32.65],'timurids'],
 ['K11','Istanbul',[28.98,41.01],'ottoman-empire'],['K11','Tabriz',[46.29,38.08],'safavid'],
 ['K12','Baghdad',[44.37,33.32],'ottoman-empire'],['K13','Riyadh',[46.68,24.71],'diriyah'],
 ['K14','Kuwait',[47.98,29.37],'kuwait'],['K14','Riyadh',[46.68,24.71],'nejd'],['K14','Hail',[41.69,27.52],'jabal-shammar'],
 ['K15','Alexandretta',[36.17,36.58],'french-mandate'],
 ['K16','Ramallah',[35.20,31.90],'jordan'],['K16','Gaza',[34.45,31.50],'egypt'],
 ['K17','Ramallah',[35.20,31.90],'palestinian-territory'],['K17','Gaza',[34.45,31.50],'palestinian-territory'],['K17','Sinai',[33.8,29.5],'israel'],
 ['K18','Sinai',[33.8,29.5],'egypt'],['K18','Kyrenia',[33.31,35.33],'northern-cyprus'],
 ['K19','Stepanakert',[46.75,39.82],'artsakh'],['K19','Erbil',[44.01,36.19],'kurdistan-region'],
 ['K20','Stepanakert',[46.75,39.82],'azerbaijan'],['K20','Erbil',[44.01,36.19],'iraq'],['K20','Ramallah',[35.20,31.90],'palestinian-territory'],['K20','Gaza',[34.45,31.50],'palestinian-territory'],['K20','East Jerusalem',[35.24,31.78],'israel'],['K20','Quneitra',[35.82,33.13],'syria']
];
const frames=new Map<string,FeatureCollection<Polygon|MultiPolygon>>();
for(const k of c.keyframes)frames.set(k.object,feature(c.topology,c.topology.objects[k.object]) as unknown as FeatureCollection<Polygon|MultiPolygon>);
const results=checks.map(([id,place,at,expected])=>{
 const hits=frames.get(id)!.features.filter(f=>(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).some(p=>pointInPolygon(at,p))).map(f=>String(f.properties?.holder));
 return {frame:id,place,at,expected,actual:hits,pass:hits.includes(expected)};
});
const counts=[...frames].map(([id,fc])=>({id,holders:new Set(fc.features.map(f=>f.properties?.holder)).size,features:fc.features.length}));
const failed=results.filter(r=>!r.pass);
writeJson(`${D}/verification.json`,{counts,checks:results},true);
failed.forEach(r=>console.error(`${r.frame} ${r.place}: expected ${r.expected}; actual ${r.actual.join(',')||'blank'}`));
console.log(`${results.length-failed.length}/${results.length} geographic point checks; holders max ${Math.max(...counts.map(f=>f.holders))}`);
if(failed.length||counts.some(f=>f.holders>30))process.exitCode=1;
