/** Exact-record recipes; overlays use only source geometries, clipped to the regional plate. */
import {existsSync, readFileSync} from 'node:fs';
import type {FeatureCollection} from 'geojson';
import {mapshaper,writeJson} from '../lib/common';
import type {Dataset, Keyframe, Sources, Step} from '../lib/manifest';
const dir='scripts/geo/west-asia-states';
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const manifest=read(`${dir}/sources.json`) as Sources;
const box:[number,number,number,number]=[21.75,10.75,64.25,45.25];
const dataset=(ref:string,title:string,file:string,license:string,url:string,role:string):Dataset=>({ref,title,file,license,url,page:url,role});
manifest.datasets={
 cshapes:{...manifest.datasets.cshapes!,ref:'G1'},
 cliopatria:dataset('G2','Cliopatria v0.2.2, exact dated POLITY records','cliopatria-subset.geojson','CC BY 4.0','https://github.com/Seshat-Global-History-Databank/cliopatria','Pre-1886 historical control; record-year uncertainty unquantified'),
 'cliopatria-full':dataset('G2','Cliopatria v0.2.2 full release (1914 Arabia gaps)','cliopatria/cliopatria.geojson','CC BY 4.0','https://github.com/Seshat-Global-History-Databank/cliopatria','1914 Arabian interior only; selected exact dated records'),
 ohm:dataset('G3','OpenHistoricalMap CC0 supplements (recursive member licence audit)','ohm-supplements.geojson','CC0 1.0','https://www.openhistoricalmap.org/copyright','Historical gulf polities, occupied areas, Hatay, neutral zones and 1994 Artsakh'),
 'ne-countries':dataset('G4','Natural Earth 1:10m admin-0 countries','ne_10m_admin_0_countries.geojson','Public domain','https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/','Modern country geometry; ignore SOVEREIGNT attributes'),
 'ne-disputed':dataset('G4','Natural Earth 1:10m disputed areas','ne_10m_admin_0_disputed_areas.geojson','Public domain','https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-breakaway-disputed-areas/','Actual control and recognition overlays'),
 'ne-admin1':dataset('G4','Natural Earth 1:10m administrative provinces','ne_10m_admin_1_states_provinces.geojson','Public domain','https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/','Kurdistan three-province approximation and Artsakh cross-check'),
};
const inventory=read(`${dir}/inventory.json`) as {id:string;t:string;holders:string[];records:{holder:string;Area:number;Name:string}[]}[];
const names=read('src/content/topics/west-asia-states/data/entities.json') as {id:string;name:{en:string;zh:string}}[];
const label=(id:string)=>names.find(e=>e.id===id)!.name;
const pre=inventory.map(f=>{
 const steps:Step[]=[...f.holders].sort((a,b)=>Math.max(...f.records.filter(r=>r.holder===b).map(r=>r.Area))-Math.max(...f.records.filter(r=>r.holder===a).map(r=>r.Area))).map(holder=>({holder,label:label(holder),src:['G2'],note:f.records.filter(r=>r.holder===holder).map(r=>r.Name).join(' + '),from:{geojson:'cliopatria',where:{frame:f.id,holder}},clip:{bbox:box}}));
 if(f.id==='K3'){
  const roman=steps.splice(steps.findIndex(s=>s.holder==='roman-empire'),1)[0]!;
  roman.label={en:'Roman Empire (Trajan’s Mesopotamian conquests, 116–117)',zh:'罗马帝国（图拉真于116—117年占领两河流域）'};
  steps.push(roman);
 }
 if(f.id==='K3')steps.find(s=>s.holder==='colchis-lazica')!.label={en:'Lazica',zh:'拉齐卡'};
 if(f.id==='K6'){steps.find(s=>s.holder==='armenia-kingdom')!.label={en:'Vaspurakan (Armenian kingdom)',zh:'瓦斯普拉坎（亚美尼亚王国）'};steps.find(s=>s.holder==='great-seljuk')!.label={en:'Seljuk domains (before the Great Seljuk Empire)',zh:'塞尔柱领地（大塞尔柱帝国建立前）'};}
 if(f.id==='K12')steps.find(s=>s.holder==='oman')!.label={en:'Oman (Yarubid dynasty)',zh:'阿曼（亚鲁巴王朝）'};
 if(f.id==='K13')steps.find(s=>s.holder==='afghanistan')!.label={en:'Durrani Empire',zh:'杜兰尼帝国'};
 if(f.id==='K5')steps.find(s=>s.holder==='cyprus-lusignan')!.label={en:'Cyprus (Roman–Abbasid condominium)',zh:'塞浦路斯（东罗马与阿拔斯共管）'};
 if(['K11','K12','K13'].includes(f.id))steps.push({holder:'ottoman-empire',label:label('ottoman-empire'),src:['G2','G4'],note:'Istanbul province (NE) fills a source coastal omission after 1453; entire province Ottoman on these dates',from:{geojson:'ne-admin1',where:{adm0_a3:'TUR',name:'Istanbul'}},clip:{bbox:box}});
 if(f.id==='K11')steps.find(s=>s.holder==='portuguese-empire')!.label={en:'Portugal (coastal outposts; extent approximate)',zh:'葡萄牙沿海据点（范围近似）'};
 return {id:f.id,t:f.t,steps,method:'Cliopatria v0.2.2: exact FromYear ≤ frame year ≤ ToYear POLITY records; larger envelopes first, smaller states overlaid. Clipped to the plate, coast aligned to Natural Earth. Approximate historical frontiers; no fitted raster or measured registration residual.',checks:[{name:'Regional control; compare source records',center:[43,29] as [number,number],zoom:3.5,source:`check-${f.id}`}]} as Keyframe;
});
const subset=read(`${dir}/raw/cliopatria-subset.geojson`) as FeatureCollection;
for(const f of pre){
 const fc=await mapshaper(`-i a.json -clip bbox=${box.join(',')}`,{a:{type:'FeatureCollection',features:subset.features.filter(x=>x.properties?.frame===f.id).map(x=>({...x,properties:{name:x.properties?.Name}}))}});
 writeJson(`${dir}/raw/check-${f.id}.geojson`,fc);
 manifest.datasets[`check-${f.id}`]=dataset('G2',`Cliopatria source records, ${f.t}`,`check-${f.id}.geojson`,'CC BY 4.0','https://github.com/Seshat-Global-History-Databank/cliopatria','Source geometry comparison, not independent evidence');
}
const modernMap:Record<string,string>={Turkey:'turkey',Iran:'persia',Iraq:'iraq',Syria:'syria',Lebanon:'lebanon',Jordan:'jordan',Israel:'israel',Palestine:'palestinian-territory','Saudi Arabia':'saudi-arabia',Yemen:'yemen',Oman:'oman','United Arab Emirates':'uae',Qatar:'qatar',Bahrain:'bahrain',Kuwait:'kuwait',Egypt:'egypt',Cyprus:'cyprus','Northern Cyprus':'northern-cyprus',Georgia:'georgia',Armenia:'armenia',Azerbaijan:'azerbaijan',Russia:'russia',Turkmenistan:'turkmenistan',Afghanistan:'afghanistan',Greece:'greece'};
const todaySteps:Step[]=Object.entries(modernMap).map(([admin,holder])=>({holder,label:label(holder),src:['G4'],note:`Natural Earth ADMIN=${admin}; SOVEREIGNT ignored`,from:{geojson:'ne-countries',where:{ADMIN:admin}},clip:{bbox:box}}));
todaySteps.push({holder:'cyprus',label:label('cyprus'),src:['G4'],note:'UN buffer zone left with Cyprus, matching europe-states convention',from:{geojson:'ne-disputed',where:{BRK_NAME:'Cyprus U.N. Buffer Zone'}},clip:{bbox:box}});
todaySteps.push({holder:'british-empire',label:{en:'Akrotiri and Dhekelia (British sovereign base areas)',zh:'亚克罗提利与德凯利亚（英国主权基地区）'},src:['G4'],note:'British bases retained after Cyprus independence; not Cypriot control',from:{geojson:'ne-countries',where:{ADMIN:['Dhekelia Sovereign Base Area','Akrotiri Sovereign Base Area']}},clip:{bbox:box}});
todaySteps.find(s=>s.holder==='northern-cyprus')!.label={en:'Northern Cyprus (recognised only by Türkiye)',zh:'北塞浦路斯（仅土耳其承认）'};
todaySteps.find(s=>s.holder==='palestinian-territory')!.label={en:'Palestinian territory (Israeli occupation; PA civil jurisdiction in Areas A/B, about 40%; full Israeli control in Area C, about 60%)',zh:'巴勒斯坦领土（以色列占领；西岸A、B区约四成由巴勒斯坦权力机构民事管辖，C区约六成由以色列完全控制）'};
todaySteps.find(s=>s.holder==='syria')!.label={en:'Syria (since December 2024: transitional authorities and other forces; internal lines omitted)',zh:'叙利亚（2024年12月后：过渡当局与其他力量；未分画内部控制线）'};
todaySteps.find(s=>s.holder==='yemen')!.label={en:'Yemen (Houthi, government and southern forces; internal lines omitted)',zh:'也门（胡塞武装、政府与南方各方；未分画内部控制线）'};
for(const [brk,holder,en,zh] of [
 ['Abkhazia','abkhazia','Abkhazia (breakaway from Georgia; recognised by Russia and a few other states)','阿布哈兹（脱离格鲁吉亚；仅俄罗斯等少数国家承认）'],
 ['South Ossetia','south-ossetia','South Ossetia (breakaway from Georgia; recognised by Russia and a few other states)','南奥塞梯（脱离格鲁吉亚；仅俄罗斯等少数国家承认）'],
 ['East Jerusalem','israel','East Jerusalem (annexed by Israel; UNSC 478 does not recognise annexation)','东耶路撒冷（以色列兼并；安理会478号决议不承认）'],
 ['Golan Heights','israel','Golan Heights (annexed by Israel; UNSC 497 rejects it; US recognition in 2019)','戈兰高地（以色列兼并；安理会497号决议不承认；美国2019年承认）'],
 ['Gaza','palestinian-territory','Gaza (Hamas administration since 2007; war since 2023; mixed control after October 2025 ceasefire)','加沙（2007年起哈马斯管治；2023年起战争；2025年10月停火后控制分割）'],
 ['Artsakh','azerbaijan','Azerbaijan (Karabakh under Azerbaijani control since September 2023)','阿塞拜疆（2023年9月起控制卡拉巴赫全境）'],
 ['Abu Musa I.','persia','Abu Musa (Iranian administration; UAE claim)','阿布穆萨岛（伊朗管辖；阿联酋主张）'],
 ['Tiran and Sanafir Is.','saudi-arabia','Tiran and Sanafir (transferred to Saudi Arabia in 2017)','蒂朗与塞纳菲尔岛（2017年移交沙特阿拉伯）']
])todaySteps.push({holder:holder!,label:{en:en!,zh:zh!},src:['G4'],note:`NE disputed geometry ${brk}; control attribution corrected to 2025`,from:{geojson:'ne-disputed',where:{BRK_NAME:brk!}},clip:{bbox:box}});
const last:Keyframe={id:'K20',t:'2025-12-31',method:'Natural Earth 1:10m country and disputed-area geometry; Palestinian territory separate; East Jerusalem and Golan Israeli colour with recognition labels; Abkhazia / South Ossetia / Northern Cyprus separate. Karabakh reunited under Azerbaijan after September 2023. No contemporary intra-state front lines digitised. Modern dataset precision, not a measured historical registration residual.',steps:todaySteps,checks:[{name:'Whole region, modern country and control geometry',center:[43,29],zoom:3.5,source:'check-K20'},{name:'Levant, compare CShapes 2019 before corrections',center:[35.3,32.5],zoom:6,source:'check-K20'}]};
// Independent CShapes last-day comparison, not inherited into K20 geometry.
const cs=read(`${dir}/raw/cshapes-2.0.geojson`) as FeatureCollection;
const ccheck=await mapshaper(`-i a.json -clip bbox=${box.join(',')}`,{a:{type:'FeatureCollection',features:cs.features.filter(f=>{const p=f.properties!;return +p.gwsyear<=2019&&+p.gweyear>=2019;}).map(f=>({...f,properties:{name:f.properties?.cntry_name}}))}});
writeJson(`${dir}/raw/check-K20.geojson`,ccheck);
manifest.datasets['check-K20']=dataset('G1','CShapes last-day borders (2019), independent modern cross-check','check-K20.geojson','CC BY-NC-SA 4.0','https://icr.ethz.ch/data/cshapes/','Check only; known occupied-territory / breakaway traps left visible');
let modern:Keyframe[]=[];
if(!process.argv.includes('--ends')) modern=(await import('./modern-frames')).modernFrames();
if(pre.find(f=>f.id==='K12'))pre.find(f=>f.id==='K12')!.method+=' Ottoman and Safavid records are selected at1640: upstream1636–1639 still assigns Baghdad to Safavids, despite the1638 Ottoman conquest. The adjacent1640 records supply the post-Zuhab boundary without drawing a new line.';
manifest.keyframes=process.argv.includes('--ends')?[pre[0]!,last]:[...pre,...modern,last];
// Atlas source images are cross-checks only; never geometry input.
if(existsSync(`${dir}/atlas-crosschecks.json`)){
 const audit=read(`${dir}/atlas-crosschecks.json`);
 const rows=Array.isArray(audit)?audit:(audit.frames??audit.crosschecks??[]);
 for(const row of rows){
  const id=row.id??row.frame;
  const f=manifest.keyframes.find(k=>k.id===id);
  const plate=audit.plates?.[row.plates?.[0]]??row;
  const file=String(plate.file??'').replace(`${dir}/raw/`,'');
  if(f&&typeof file==='string'&&existsSync(`${dir}/raw/${file}`)){
   const ds=`atlas-${id}`;
   manifest.datasets[ds]=dataset('G5',plate.title??`Shepherd atlas cross-check ${id}`,file,'Public domain',plate.url??'https://archive.org/details/historicalatlas00shep_0','Cross-check only; no tracing');
   f.checks.push({name:'Public-domain atlas cross-check (different dates explicitly noted)',center:[43,29],zoom:3.5,source:ds});
  }
 }
}
if(existsSync(`${dir}/modern-map-crosschecks.json`)){
 const audit=read(`${dir}/modern-map-crosschecks.json`);
 for(const row of audit.frames){
  const f=manifest.keyframes.find(k=>k.id===row.frame);
  if(!f)continue;
  const map=audit.maps.find((m:{id:string})=>m.id===row.mapIds[0]);
  if(!map)continue;
  const id=`published-${row.frame}`;
  manifest.datasets[id]=dataset('G6',`${map.author}: ${map.title} (${map.publicationDate})`,map.localPath.replace(/^raw\//,''),'Public domain',map.downloadUrl,'Dated published-map cross-check only; no tracing');
  f.checks.push({name:row.checkScope,center:row.frame==='K19'?[45,40.5]:[35,32],zoom:row.frame==='K19'?5.8:5.5,source:id});
 }
}
writeJson(`${dir}/sources.json`,manifest,true);
console.log(`Wrote ${manifest.keyframes.length} frame recipes`);
