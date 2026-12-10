/** Membership outlines and eastern Himalayan approximate line; no maritime claims.
 * Borders NE public domain / CShapes NC-SA. Dates S916–S919. Run after region build.
 */
import { readFileSync } from 'node:fs';
import type { FeatureCollection, Feature } from 'geojson';
import { mapshaperApi, writeJson } from '../lib/common';
import { isoDateToMs } from '../../../src/lib/time';
const DIR='scripts/geo/southeast-asia-states', RAW=`${DIR}/raw/`;
const read=(f:string)=>JSON.parse(readFileSync(RAW+f,'utf8')) as FeatureCollection;
const countries=read('ne_10m_admin_0_countries.geojson');
const memberships: [string,string][]=[['IDN','1967-08-08'],['MYS','1967-08-08'],['PHL','1967-08-08'],['SGP','1967-08-08'],['THA','1967-08-08'],['BRN','1984-01-07'],['VNM','1995-07-28'],['LAO','1997-07-23'],['MMR','1997-07-23'],['KHM','1999-04-30'],['TLS','2025-10-26']];
async function save(stem:string,features:Feature[],kind:'area'|'line'){
 const ms=mapshaperApi();
 const result=await ms.applyCommands(`-i input.json -clip bbox=90,-12,142,29 -simplify dp interval=${kind==='area'?1500:500} keep-shapes -clean -rename-layers ${stem} -o out.json format=topojson quantization=400000`,{'input.json':{type:'FeatureCollection',features}});
 writeJson(`public/geo/${stem}.json`,JSON.parse(result['out.json']!.toString()));
 console.log(`${stem}: ${features.length} features`);
}
await save('southeast-asia-states-asean',memberships.map(([code,t])=>{
 const f=countries.features.find(f=>f.properties?.ADM0_A3===code);if(!f)throw new Error(code);
 return {...f,properties:{f:isoDateToMs(t),name:f.properties?.NAME_EN,src:['S902','S916']}};
}),'area');
const csh=read('cshapes-2.0.geojson');
await save('southeast-asia-states-seato',csh.features.filter(f=>{
 const p=f.properties!; const day=19540908;
 return [800,840].includes(p.gwcode) && p.gwsyear*10000+p.gwsmonth*100+p.gwsday<=day && day<p.gweyear*10000+p.gwemonth*100+p.gweday;
}).map(f=>({...f,properties:{f:isoDateToMs('1954-09-08'),u:isoDateToMs('1977-06-30'),src:['S901','S917','S918','S919']}})),'area');
const boundaries=read('ne_10m_admin_0_boundary_lines_land.geojson');
await save('southeast-asia-states-lac',boundaries.features.filter(f=>{
 const p=f.properties!;
 return p.FEATURECLA==='Disputed (please verify)' && [p.ADM0_LEFT,p.ADM0_RIGHT].includes('China') && [p.ADM0_LEFT,p.ADM0_RIGHT].includes('India');
}).map(f=>({...f,properties:{f:isoDateToMs('1962-11-21'),certainty:'approximate',name:{en:'LAC (approximate; India administered / China claimed to south)',zh:'实控线（近似；南侧由印度管辖、中国主张）'},src:['S902','S905']}})),'line');
// This plate begins at 90E. Kashmir / Aksai Chin / LoC are outside it, not shifted into view.
