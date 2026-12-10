/** Attach uncertainty and actual-control labels; preserve story entities required by §4.1. */
import {readFileSync} from 'node:fs';
import {feature} from 'topojson-client';
import type {FeatureCollection,MultiPolygon,Polygon,Position} from 'geojson';
import {writeJson} from '../lib/common';
import {ringIssues} from '../lib/rings';
const D='scripts/geo/south-asia-states', FILE='src/content/topics/south-asia-states/data/control.json';
const control=JSON.parse(readFileSync(FILE,'utf8'));
const plan=JSON.parse(readFileSync(`${D}/keyframes.json`,'utf8'));
const polys:Position[][][]=[];
const rows:string[]=[];
for(const f of plan.frames){
 const obj=control.topology.objects[f.id];
 if(!obj)throw new Error(`missing ${f.id}`);
 for(const g of obj.geometries){
  const p=g.properties;
  if(p.holder==='junagadh' || p.holder==='sikkim' || p.label?.en?.includes('Siachen Glacier') || f.year<1800 || f.id==='K13' || (f.id==='K15'&&['princely-states','mysore','kashmir','hyderabad','travancore','baroda','gwalior','kalat'].includes(p.holder)) || (['K16','K17'].includes(f.id)&&p.holder==='tibet-sa') || (['K18','K19','K20'].includes(f.id)&&p.label?.en?.includes('(')))p.certainty='approximate';
  else delete p.certainty;
  if(p.holder==='goa-portuguese')p.label={en:'Portuguese India (Goa, Daman and Diu)',zh:'葡属印度（果阿、达曼与第乌）'};
  if(p.holder==='sikh')p.label={en:'Sikh misls (approximate collective outline)',zh:'锡克诸米斯尔（合并范围，示意）'};
  if(p.holder==='company-india')p.label=f.year<1858?{en:'British East India Company (direct territories)',zh:'英国东印度公司（直辖领地）'}:{en:'British India (directly administered provinces)',zh:'英属印度（直辖省份）'};
  if(p.holder==='myanmar'&&f.year===2025)p.label={en:'Myanmar (international outline; internal control not mapped)',zh:'缅甸（国际边界；未绘国内各方控制区）'};
  if(p.holder==='sri-lanka'&&f.year<1972)p.label={en:'Ceylon',zh:'锡兰'};
 }
 const fc=feature(control.topology,obj) as unknown as FeatureCollection<Polygon|MultiPolygon>;
 for(const x of fc.features)polys.push(...(x.geometry.type==='Polygon'?[x.geometry.coordinates]:x.geometry.coordinates));
 rows.push(`| ${f.id} | ${f.t} | ${new Set(obj.geometries.map((g:{properties:{holder:string}})=>g.properties.holder)).size} | ${obj.geometries.length} |`);
}
const rings=ringIssues(polys);
if(rings.zeroArea||rings.selfCrossing)throw new Error(JSON.stringify(rings));
writeJson(FILE,control);
const ENT='src/content/topics/south-asia-states/data/entities.json';
const entities=JSON.parse(readFileSync(ENT,'utf8'));
// joined means entry in this story. For control holders it is their first displayed frame,
// not a claim to be the state's founding date. Other required entities remain available for events.
const era:Record<string,string>={mahajanapadas:'-0600',magadha:'-0600',nanda:'-0345',kalinga:'-0500',achaemenid:'-0550',shunga:'-0185','indo-greeks':'-0200','indo-parthians':'0026','alchon-huns':'0380',hephthalites:'0440',rashtrakuta:'0753','umayyad-sindh':'0712',sena:'1097',polonnaruwa:'1056',ghurid:'1175',kakatiya:'1163',yadava:'1187','pandya-empire':'1216',mewar:'1330',kotte:'1415','maldives-sultanate':'1153',sur:'1540','sikh-misls':'1707','sikh-empire':'1799',gorkha:'1559','kingdom-of-nepal':'1768',ahom:'1228','danish-india':'1620',bhopal:'1723','jammu-kashmir':'1846',junagadh:'1947-08-17','maldives-protectorate':'1887-12-16','burma-province':'1886-01-01','goa-portuguese':'1510',pandya:'0600','other-rajput-states':'0800'};
for(const e of entities){
 const shown=plan.frames.filter((f:{id:string})=>control.topology.objects[f.id].geometries.some((g:{properties:{holder:string}})=>g.properties.holder===e.id));
 if(shown.length){e.joined=shown[0].t;const last=plan.frames.indexOf(shown[shown.length-1]);if(last+1<plan.frames.length)e.left=plan.frames[last+1].t;else delete e.left;}
 else {e.joined=era[e.id]??e.joined;delete e.left;}
 // Event-only entities still get a theme token without contributing to the map graph.
 if(!e.color)e.color='token:holder-8';
}
writeJson(ENT,entities,true);
const report=`# Map contract and frame counts\n\nJoined/left indicate first/last display in this topic, not founding/extinction dates. Required event-only entities may have no control polygon. Whole plate is the engine's built-in preset; custom views below supplement it.\n\n| K | Date | Holders | Labelled areas |\n|---|---|---|---|\n${rows.join('\n')}\n\n## Entity ids (${entities.length})\n\n${entities.map((e:{id:string})=>'`'+e.id+'`').join(', ')}\n\n## Preset ids\n\n${JSON.parse(readFileSync('src/content/topics/south-asia-states/data/presets.json','utf8')).presets.map((p:{id:string})=>'`'+p.id+'`').join(', ')}\n\n## Dated layers\n\n\`kashmir-ceasefire-1949\`, \`line-of-control\`, \`lac-china-india\`, \`mcmahon-line\`, \`maldives-sites-sa\`, \`gupta-vakataka-alliance-sa\`, \`durand-line\`, \`radcliffe-line\`, \`doklam-site-sa\`. Chapter jobs must include relevant ids in state.layers to show them.\n`;
writeJson(`${D}/work/frame-counts.json`,rows,true);
await import('node:fs').then(fs=>fs.writeFileSync(`${D}/MAP-CONTRACT.md`,report));
console.log(`rings: ${rings.rings}, zero-area ${rings.zeroArea}, self-crossing ${rings.selfCrossing}`);
console.log(rows.join('\n'));
