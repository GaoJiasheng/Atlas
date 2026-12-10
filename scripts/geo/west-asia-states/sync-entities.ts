/** Map holders use first/last rendered frames; geometry-less narrative actors use dated upstream records. */
import {readFileSync} from 'node:fs';
import {writeJson} from '../lib/common';
const D='scripts/geo/west-asia-states';
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const c=read('src/content/topics/west-asia-states/data/control.json');
const entities=read('src/content/topics/west-asia-states/data/entities.json');
const rows=read(`${D}/raw/cliopatria/cliopatria.geojson`).features;
const unusedNames:Record<string,string>={
 babylonia:'Babylonia','neo-babylonia':'Neo-Babylonian Empire',media:'Median Kingdom',urartu:'Kingdom of Urartu','israel-kingdom':'Kingdom of Israel',judah:'Kingdom of Judah','phoenician-cities':'Phoenicia','neo-hittite-states':'Neo-Hittite states',phrygia:'Phrygia','macedon-alexander':'Macedonian Empire',nabataeans:'Nabataeans',judea:'Judea',osroene:'Kingdom of Osroene',palmyra:'Palmyrene Empire',rashidun:'Rashidun Caliphate',umayyad:'Umayyad Caliphate',samanids:'Samanid Empire',tulunids:'Tulunids','crusader-states':'Kingdom of Jerusalem',nicaea:'Nicaean Empire','latin-empire':'Latin Empire','mongol-empire':'Mongol Empire',jalayirids:'Jalayirid Sultanate','kara-koyunlu':'Qara Qoyunlu','ak-koyunlu':'Aq Qoyunlu',afsharid:'Afsharid Iran',zand:'Zand Dynasty','bani-khalid':'Bani Khalid Emirate',hotaki:'Hotaki Dynasty','caucasian-khanates':'Khanates of the Caucasus','egypt-muhammad-ali':'Muhammad Ali Dynasty','yemen-imamate':'Imamate of Yemen','south-yemen':"People's Democratic Republic of Yemen",uar:'United Arab Republic'
};
const iso=(y:number)=>`${y<0?'-':''}${Math.abs(y).toString().padStart(4,'0')}`;
const audit=[];
for(const e of entities){
 const indexes=c.keyframes.flatMap((k:{object:string},i:number)=>c.topology.objects[k.object].geometries.some((g:{properties?:{holder:string}})=>g.properties?.holder===e.id)?[i]:[]);
 if(indexes.length){
  const first=indexes[0]!;const last=indexes.at(-1)!;e.joined=c.keyframes[first].t;
  if(last<c.keyframes.length-1)e.left=c.keyframes[last+1].t;else delete e.left;
  audit.push({id:e.id,basis:'first/last rendered frame, not founding/dissolution dates',joined:e.joined,left:e.left,frames:indexes.map((i:number)=>c.keyframes[i].object)});
 }else{
  const name=unusedNames[e.id];if(!name)throw new Error(`Unmapped actor ${e.id}`);
  const matches=rows.filter((f:{properties:{Name:string;Type:string;FromYear:number}})=>f.properties.Name===name&&f.properties.Type==='POLITY'&&(e.id!=='macedon-alexander'||f.properties.FromYear>=-334&&f.properties.FromYear<=-323));
  if(!matches.length)throw new Error(`No source dates for ${e.id}`);
  const from=Math.max(-900,Math.min(...matches.map((f:any)=>f.properties.FromYear)));
  e.joined=iso(from);delete e.left;
  audit.push({id:e.id,basis:'geometry-less narrative actor; earliest dated Cliopatria record, clipped to topic start',sourceName:name,joined:e.joined,frames:[]});
 }
 e.bloc='neutral';
}
writeJson('src/content/topics/west-asia-states/data/entities.json',entities,true);
writeJson(`${D}/entity-dates.json`,audit,true);
writeJson(`${D}/registry.json`,{entityIds:entities.map((e:any)=>e.id),presetIds:read('src/content/topics/west-asia-states/data/presets.json').presets.map((p:any)=>p.id),builtInPresets:['world','theatre'],presetChanges:{straits:'straits-wa',mesopotamia:'mesopotamia-wa',cyprus:'cyprus-wa'}},true);
console.log(`${entities.length} entity dates synchronized; ${audit.filter((r:any)=>!r.frames.length).length} narrative actors without control geometry`);
