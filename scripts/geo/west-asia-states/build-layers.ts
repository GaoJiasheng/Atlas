/** Dataset-derived optional claim masks, 1949 armistice line and historical joint zones. */
import {readFileSync,writeFileSync} from 'node:fs';
import type {Feature,FeatureCollection} from 'geojson';
import {mapshaper,mapshaperApi,writeJson} from '../lib/common';
import {toNumber} from '../../../src/engines/time-scene/lib/time';
const D='scripts/geo/west-asia-states';
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const ne=read(`${D}/raw/ne_10m_admin_0_disputed_areas.geojson`) as FeatureCollection;
const admin=read(`${D}/raw/ne_10m_admin_1_states_provinces.geojson`) as FeatureCollection;
const ohm=read(`${D}/raw/ohm-supplements.geojson`) as FeatureCollection;
const cs=read(`${D}/raw/cshapes-2.0.geojson`) as FeatureCollection;
const ms=mapshaperApi();
const defs:Record<string,unknown>[]=[];
async function output(id:string,kind:'area'|'line'|'point',features:Feature[],en:string,zh:string){
 const file=`west-asia-states-${id}`;
 const fc:FeatureCollection={type:'FeatureCollection',features};
 const out=await ms.applyCommands(`-i a.json name=${file} -clean -o out.json format=topojson quantization=400000`,{'a.json':fc});
 writeFileSync(`public/geo/${file}.json`,out['out.json']!.toString());
 defs.push({id,file,kind,color:'token:ink-2',label:{en,zh}});
 console.log(`${id}: ${features.length} features`);
}
const claims:[string,string[],string,string,string][]=[
 ['claim-east-jerusalem-wa',['East Jerusalem',"No Man's Land (Jerusalem)",'Mount Scopus'],'1967-06-11','East Jerusalem (Israel annexed; UNSC 478 does not recognise annexation)','东耶路撒冷（以色列兼并；安理会478号决议不承认）'],
 ['claim-golan-wa',['Golan Heights'],'1967-06-11','Golan Heights (Israeli administration; Syrian claim; UNSC 497; US recognition in 2019)','戈兰高地（以色列管辖；叙利亚主张；安理会497号决议不承认兼并，美国2019年承认）'],
 ['claim-undof-wa',['UNDOF Zone'],'1974-05-31','UNDOF separation zone (Syria; UN patrols; Israeli entry since December 2024)','联合国脱离接触观察区（叙利亚；联合国巡逻，2024年12月起以军进入）'],
 ['claim-shebaa-wa',['Shebaa Farms'],'2000-05-25','Shebaa Farms (Israeli administration; Lebanon claims the area)','谢巴农场（以色列管辖；黎巴嫩主张）'],
 ['claim-abu-musa-wa',['Abu Musa I.'],'1971-11-30','Abu Musa (Iranian administration; UAE claim)','阿布穆萨岛（伊朗管辖；阿联酋主张）'],
 ['claim-northern-cyprus-wa',['N. Cyprus'],'1974-09-01','Northern Cyprus (recognised only by Turkey; Republic of Cyprus claims the area)','北塞浦路斯（仅土耳其承认；塞浦路斯共和国主张）']
];
for(const [id,names,date,en,zh] of claims){
 const features=ne.features.filter(f=>names.includes(String(f.properties?.BRK_NAME))).map(f=>({...f,properties:{f:toNumber(date),src:['G4'],label:{en,zh}}}));
 if(!features.length)throw new Error(`Missing ${id}`);
 await output(id,'area',features,en,zh);
}
const kurd=await mapshaper('-i a.json -dissolve2',{a:{type:'FeatureCollection',features:admin.features.filter(f=>f.properties?.adm0_a3==='IRQ'&&f.properties?.region==='Kurdistan')}});
if(!kurd.features.length)throw new Error('No Iraqi Kurdistan provinces');
kurd.features.forEach(f=>{f.properties={f:2005.78,src:['G4'],certainty:'approximate',label:{en:'Kurdistan Region (Iraq; three-province approximation)',zh:'库尔德斯坦地区（伊拉克；按三省省界近似）'}};});
await output('kurdistan-region-outline','area',kurd.features,'Kurdistan Region (Iraq, constitutional autonomy since 2005; approximate outline)','库尔德斯坦地区（伊拉克；2005年宪法承认自治，轮廓近似）');
await output('neutral-zones','area',[[2849421,'1970-01-18'],[2849400,'1982-07-30']].flatMap(([id,to])=>ohm.features.filter(f=>Number(f.properties?.ohm)===id).map(f=>({...f,properties:{f:toNumber('1922-12-02'),u:toNumber(String(to)),src:['G3'],label:{en:id===2849421?'Saudi–Kuwaiti Neutral Zone':'Saudi–Iraqi Neutral Zone',zh:id===2849421?'沙特—科威特中立区':'沙特—伊拉克中立区'}}}))), 'Saudi–Kuwaiti and Saudi–Iraqi neutral zones (joint zones; historical dates)','沙特—科威特与沙特—伊拉克中立区（依历史日期显示）');
// Topology arcs shared by Israel and West Bank/Gaza; excludes Jordan/Egypt external borders and sea coasts.
const features=cs.features.filter(f=>[666,6631,6511].includes(Number(f.properties?.gwcode))&&Number(f.properties?.gwsyear)<=1949&&Number(f.properties?.gweyear)>=1949).map(f=>({...f,properties:{code:Number(f.properties?.gwcode)}}));
const topOut=await ms.applyCommands('-i a.json -o out.json format=topojson quantization=1000000',{'a.json':{type:'FeatureCollection',features}});
const top=JSON.parse(topOut['out.json']!.toString());
const users=new Map<number,Set<number>>();
const walk=(a:unknown,code:number)=>{if(typeof a==='number'){const i=a<0?~a:a;const set=users.get(i)??new Set<number>();set.add(code);users.set(i,set);}else if(Array.isArray(a))a.forEach(x=>walk(x,code));};
for(const g of Object.values(top.objects) as {geometries:{arcs:unknown;properties:{code:number}}[]}[])for(const g2 of g.geometries)walk(g2.arcs,g2.properties.code);
const arcs:number[][][]=[];
for(const [i,codes]of users){if(!codes.has(666)||(!codes.has(6631)&&!codes.has(6511)))continue;let x=0,y=0;arcs.push(top.arcs[i].map((p:number[])=>{x+=p[0]!;y+=p[1]!;return[x*top.transform.scale[0]+top.transform.translate[0],y*top.transform.scale[1]+top.transform.translate[1]];}));}
if(!arcs.length)throw new Error('No shared CShapes armistice arcs');
await output('green-line-1949','line',[{type:'Feature',geometry:{type:'MultiLineString',coordinates:arcs},properties:{f:toNumber('1949-07-20'),src:['G1']}}], '1949 armistice lines (Green Line; not a sovereignty boundary)','1949年停火线（绿线；不代表主权边界）');
const yaml='src/content/topics/west-asia-states/topic.yaml';let text=readFileSync(yaml,'utf8').split('\ndatedLayers:')[0]!;
text+='\ndatedLayers:\n'+defs.map(d=>'  - '+JSON.stringify(d)).join('\n')+'\n';writeFileSync(yaml,text);
writeJson(`${D}/layers-audit.json`,{definitions:defs,greenLineSharedArcs:arcs.length,kurdistanProvinces:admin.features.filter(f=>f.properties?.adm0_a3==='IRQ'&&f.properties?.region==='Kurdistan').map(f=>f.properties?.name)},true);
