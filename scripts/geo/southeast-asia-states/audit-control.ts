/** Final factual point probes, source/holder membership and ring/size summary. */
import { readFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import type { FeatureCollection, Polygon, MultiPolygon } from 'geojson';
import { pointInPolygon, mapshaper, writeJson } from '../lib/common';
const DIR='scripts/geo/southeast-asia-states';
const c=JSON.parse(readFileSync('src/content/topics/southeast-asia-states/data/control.json','utf8'));
const plan=JSON.parse(readFileSync(`${DIR}/sources.json`,'utf8'));
const decoded=new Map<string, FeatureCollection<Polygon|MultiPolygon>>();
for(const k of plan.keyframes)decoded.set(k.id,feature(c.topology,c.topology.objects[k.id]) as unknown as FeatureCollection<Polygon|MultiPolygon>);
const probes: [string,string,[number,number],string][]=[
 ['K0','Oc Eo',[105.15,10.25],'funan'],['K0','Hanoi',[105.83,21.03],'china'],
 ['K2','Palembang',[104.75,-2.99],'srivijaya'],['K2','Hanoi',[105.83,21.03],'china'],
 ['K3','Hanoi',[105.83,21.03],'dai-viet'],['K4','Angkor',[103.86,13.44],'khmer'],
 ['K5','Trowulan',[112.4,-7.55],'majapahit'],['K7','Melaka',[102.25,2.2],'melaka'],
 ['K8','Melaka',[102.25,2.2],'portugal'],['K13','Singapore',[103.83,1.35],'britain'],
 ['K14','Singapore',[103.83,1.35],'japan'],['K14','Fort Hertz',[97.42,27.33],'britain'],
 ['K17','Singapore',[103.83,1.35],'singapore'],['K17','Dili',[125.58,-8.56],'portugal'],
 ['K17','West Irian',[138,-5],'indonesia'],['K18','Dili',[125.58,-8.56],'indonesia'],
 ['K19','Dili',[125.58,-8.56],'timor-leste'],['K20','Dili',[125.58,-8.56],'timor-leste'],
];
// Audit source-covered plate edges across every applicable frame.
for (const k of plan.keyframes) {
 const y=Number(k.t.slice(0,4));
 probes.push([k.id,'Hainan',[110.3,19.4],k.id==='K14'?'japan':'china']);
 if(y>=1700)probes.push([k.id,'Taiwan',[120.9,23.7],y<1895?'china':y<1945?'japan':y<1949?'china':'taiwan-roc']);
 if(y>=1888){
  probes.push([k.id,'Andaman',[92.7,11.7],y<1947?(k.id==='K14'?'japan':'britain'):'india-sea']);
  probes.push([k.id,'Nicobar',[93.8,7.1],y<1947?'britain':'india-sea']);
  probes.push([k.id,'Eastern New Guinea',[141.5,-4],y<1914?'germany-sea':y<1975?'australia-sea':'papua-new-guinea-sea']);
 }
}
const results=probes.map(([id,name,point,expected])=>{
 const holders=decoded.get(id)!.features.filter(f=>(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).some(p=>pointInPolygon(point,p))).map(f=>f.properties?.holder);
 return {id,name,point,expected,holders,pass:holders.includes(expected)};
});
const frames=[...decoded].map(([id,fc])=>({id,t:plan.keyframes.find((f:{id:string})=>f.id===id).t,holders:[...new Set(fc.features.map(f=>f.properties?.holder))].sort(),features:fc.features.length}));
// The survey explicitly asks whether original 1200 Angkor / Champa overlap.
const subset=JSON.parse(readFileSync(`${DIR}/raw/cliopatria-subset.geojson`,'utf8')) as FeatureCollection;
const a={type:'FeatureCollection',features:subset.features.filter(f=>f.properties?.frame==='K4' && f.properties?.holder==='khmer')} as FeatureCollection;
const b={type:'FeatureCollection',features:subset.features.filter(f=>f.properties?.frame==='K4' && f.properties?.holder==='champa')} as FeatureCollection;
const intersection=await mapshaper('-i a.json b.json combine-files -clip target=a b -each "area_km2=$.area/1000000"',{a,b});
const overlapKm2=intersection.features.reduce((n,f)=>n+Number(f.properties?.area_km2??0),0);
writeJson(`${DIR}/work/audit.json`,{frames,probes:results,khmerChampa1200OverlapKm2:overlapKm2},true);
console.log(JSON.stringify({frames:frames.map(f=>[f.id,f.t,f.holders.length]),probes:results,khmerChampa1200OverlapKm2:overlapKm2},null,2));
if(results.some(p=>!p.pass))process.exitCode=1;
