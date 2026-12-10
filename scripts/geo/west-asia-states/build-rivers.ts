/** Natural Earth 1:10m public-domain river centre lines; today's courses. */
import {readFileSync} from 'node:fs';
import type {FeatureCollection, LineString, MultiLineString} from 'geojson';
import {mapshaper, writeJson} from '../lib/common';
const dir='scripts/geo/west-asia-states';
const rivers=[
 ['tigris','Tigris','底格里斯河'],['euphrates','Euphrates','幼发拉底河'],
 ['shatt-al-arab','Shatt al Arab','阿拉伯河'],['jordan','Jordan','约旦河'],
 ['kizilirmak','Kizilirmak','克孜勒河'],
 ['sakarya','Sakarya','萨卡里亚河'],
 ['kura','Kura','库拉河'],['aras','Aras','阿拉斯河'],['nile','Nile','尼罗河下游']
];
const raw=JSON.parse(readFileSync(`${dir}/raw/ne-rivers.geojson`,'utf8')) as FeatureCollection;
const fc=await mapshaper('-i rivers.json -clip bbox=22,11,64,45 -simplify dp interval=500 keep-shapes', {rivers:raw});
const features=rivers.map(([id,en,zh])=>{
 const names:Record<string,string[]>={tigris:['Tigris','Dicle'],euphrates:['Euphrates','Firat','Al Furat'],'shatt-al-arab':['Shatt al Arab','Shatt al-Arab'],'kizilirmak':['Kizilirmak','Kızılırmak','Kiz?lirmak'],aras:['Aras','Araks']};
 const matches=fc.features.filter(f=>(names[id!]??[en]).includes(String(f.properties?.name_en??f.properties?.name)));
 if(!matches.length)throw new Error(`Missing NE river ${id}; candidates: ${fc.features.map(f=>f.properties?.name_en).join(',')}`);
 return {type:'Feature',properties:{id:`river-${id}`,name:{en,zh}},geometry:{type:'MultiLineString',coordinates:matches.flatMap(f=>f.geometry.type==='LineString'?[(f.geometry as LineString).coordinates]:(f.geometry as MultiLineString).coordinates)}};
});
const ohm=JSON.parse(readFileSync(`${dir}/raw/ohm-rivers.geojson`,'utf8')) as FeatureCollection;
const lines=await mapshaper('-i a.json -clip bbox=22,11,64,45 -simplify dp interval=500 keep-shapes',{a:ohm});
for(const [id,en,zh,ids] of [['orontes','Orontes','奥龙特斯河',[376743,1240469,1547019]],['karun','Karun','卡伦河',[2397367]]] as const){
 const parts=lines.features.filter(f=>(ids as readonly number[]).includes(Number(f.properties?.ohm))).flatMap(f=>f.geometry.type==='LineString'?[(f.geometry as LineString).coordinates]:(f.geometry as MultiLineString).coordinates);
 if(!parts.length) throw new Error(`Missing OHM river ${id}`);
 features.push({type:'Feature',properties:{id:`river-${id}`,name:{en,zh}},geometry:{type:'MultiLineString',coordinates:parts}});
}
writeJson('public/geo/west-asia-states-rivers.json',{type:'FeatureCollection',features});
console.log(`${features.length} named river systems`);
