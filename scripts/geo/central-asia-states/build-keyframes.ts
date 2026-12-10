/** Rebuild reproducible frame recipes and an unchanged-record Cliopatria extract.
 * --endpoints builds K0 and K22 first; no nearest-year substitutions are permitted.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { Feature, FeatureCollection } from 'geojson';
import { writeJson } from '../lib/common';
import type { Sources, Step, Dataset } from '../lib/manifest';
const DIR = 'scripts/geo/central-asia-states';
interface Frame { id: string; t: string; approximate?: boolean; holders?: { holder: string; names: string[] }[]; cshapes?: boolean; ne?: boolean; ssr?: boolean; etr?: boolean; check?: string; note: string }
const plan = JSON.parse(readFileSync(`${DIR}/keyframes.json`, 'utf8')) as { release: string; frames: Frame[] };
const manifest = JSON.parse(readFileSync(`${DIR}/sources.json`, 'utf8')) as Sources;
const dataset = (ref: string, title: string, file: string, license: string, url: string, role: string): Dataset => ({ ref, title, file, license, url, page: url, role });
manifest.datasets = {
 cshapes: dataset('G2', 'CShapes 2.0, Schvitz et al. (2022)', 'cshapes-2.0.geojson', 'CC BY-NC-SA 4.0', 'https://icr.ethz.ch/data/cshapes/', 'Dated national and protectorate boundaries'),
 cliopatria: dataset('G1', 'Cliopatria v0.2.2, Seshat Global History Databank', 'cliopatria-subset.geojson', 'CC BY 4.0', 'https://github.com/Seshat-Global-History-Databank/cliopatria', 'Exact-year POLITY records, clipped and simplified; no relationship envelopes'),
 disputes: dataset('G4', 'Natural Earth default-view disputed area masks', 'dispute-masks.geojson', 'Public domain', 'https://www.naturalearthdata.com/', 'Same NE default polygons on both regional topics; actual administration and claims'),
 ne: dataset('G3', 'Natural Earth 1:10m Admin 0 countries, default de facto view', 'ne_10m_admin_0_countries.geojson', 'Public domain', 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/', 'Modern national envelopes'),
};
const clip = { bbox: [43.75, 23.75, 100.25, 56.25] as [number, number, number, number] };
const clio = JSON.parse(readFileSync(`${DIR}/raw/cliopatria/cliopatria.geojson`, 'utf8')) as FeatureCollection;
const subset: Feature[] = [];
const table = ['# Cliopatria v0.2.2 inventory', '', 'Exact inclusive FromYear ≤ frame year ≤ ToYear; no temporal borrowing. Geometry unchanged in the extract; compose crops to the plate.', '', '| Frame | Holder | Name | From–to | Source area km² |', '|---|---|---|---|---|'];
const selected = process.argv.includes('--endpoints') ? plan.frames.filter(f => ['K0', 'K22'].includes(f.id)) : plan.frames;
const names = new Map((JSON.parse(readFileSync('src/content/topics/central-asia-states/data/entities.json', 'utf8')) as {id:string;name:{en:string;zh:string}}[]).map(e => [e.id,e.name]));
const label = (en: string, zh: string) => ({en,zh});
const historicalLabels: Record<string, {en:string;zh:string}> = {
 'K3/western-turks': label('Western Turks (including Sogdian cities; approximate sphere)', '西突厥（含粟特城邦；势力范围示意）'),
 'K7/qara-khitai': label('Qara Khitai (Kuchlug’s Naiman rule; approximate)', '西辽（屈出律的乃蛮统治；示意）'),
 'K9/moghulistan': label('Moghulistan (eastern Chagatai polity; approximate)', '蒙兀儿斯坦（东察合台政权；示意）'),
 'K10/yarkent-khanate': label('Yarkent Khanate (Moghulistan records grouped; approximate)', '叶尔羌汗国（合并蒙兀儿斯坦记录；示意）'),
 'K11/russian-empire': label('Tsardom of Russia', '沙皇俄国'),
 'K17/etr-1944': label('East Turkestan Republic (Ili government; PRC historiography: Three Districts Revolution)', '东突厥斯坦共和国（伊宁政权；中华人民共和国史学称三区革命）'),
 'K13/afghanistan': label('Afghanistan (British-backed Shah Shuja; national envelope)', '阿富汗（英国支持的沙阿·舒贾；国家外框）'),
};
const cshapes = (date: string, frame: Frame): Step[] => {
 const mapping: Record<string,string> = {365: Number(date.slice(0,4))<1917?'russian-empire':Number(date.slice(0,4))<1922?'russia':Number(date.slice(0,4))<1991?'soviet-union':'russia',630:'iran',700:frame.id==='K19'?'afghan-govt-1992':'afghanistan',710:Number(date.slice(0,4))<1949?'republic-of-china':Number(date.slice(0,4))<1991?'prc':'china',711:'tibet-ca',712:'mongolia',750:Number(date.slice(0,4))<1947?'british-india':'india',770:'pakistan',701:'turkmenistan',702:'tajikistan',703:'kyrgyzstan',704:'uzbekistan',705:'kazakhstan',7020:'bukhara',7030:'khiva'};
 const raw=JSON.parse(readFileSync(`${DIR}/raw/cshapes-2.0.geojson`,'utf8')) as FeatureCollection;
 const day=Number(date.replaceAll('-',''));
 const valid=new Set(raw.features.filter(f=>{const p=f.properties!;return p.gwsyear*10000+p.gwsmonth*100+p.gwsday<=day&&day<p.gweyear*10000+p.gwemonth*100+p.gweday;}).map(f=>Number(f.properties?.gwcode)));
 return Object.entries(mapping).filter(([code])=>valid.has(Number(code))).map(([code,holder])=>({ note:`CShapes GW ${code} on ${date}`,holder,src:['G2'],from:{cshapes:[Number(code)],at:date},clip,
 ...(holder==='russia'&&Number(date.slice(0,4))<1922?{label:label('Russia (civil war; national outline)','俄国（内战时期；国家外界）')}:{}),
 ...(holder==='soviet-union'?{label:label('Soviet Union','苏联')}:{}),
 ...(holder==='afghanistan'&&['K18a','K18b','K18c'].includes(frame.id)?{label:label(frame.id==='K18a'?'Republic of Afghanistan':frame.id==='K18b'?'Afghanistan (Democratic Republic; Soviet troops present)':'Republic of Afghanistan (after Soviet withdrawal)',frame.id==='K18a'?'阿富汗共和国':frame.id==='K18b'?'阿富汗（民主共和国；苏军驻留）':'阿富汗共和国（苏军撤出后）')}:{}),
 ...(holder==='bukhara'||holder==='khiva'?{label:label(`${names.get(holder)!.en} (Russian protectorate)`,`${names.get(holder)!.zh}（俄国保护国）`)}:{}),
 ...(holder==='british-india'?{label:label('British India (southern edge; mapped boundaries include claims)','英属印度（图版南缘；源图边界包含主张）')}:{}),
 ...(holder==='afghan-govt-1992'?{label:label('Afghan government (national envelope; factional control unresolved)','阿富汗政府（国家外框；未细分各派控制区）')}:{}),
 ...(holder==='afghanistan'&&frame.id==='K21'?{label:label('Afghanistan (Transitional Administration; national envelope)','阿富汗（过渡行政当局；国家外框）')}:{}),
 }));
};
const neMapping: Record<string,string> = {Russia:'russia',China:'china',Iran:'iran',Afghanistan:'taliban',Pakistan:'pakistan',India:'india',Mongolia:'mongolia',Kazakhstan:'kazakhstan',Kyrgyzstan:'kyrgyzstan',Tajikistan:'tajikistan',Turkmenistan:'turkmenistan',Uzbekistan:'uzbekistan','Siachen Glacier':'india'};
const neSteps: Step[] = Object.entries(neMapping).map(([admin,holder])=>({note:`NE default control: ${admin}`,holder,from:{geojson:'ne',where:{ADMIN:admin}},clip,src:['G3'],
 ...(admin==='Afghanistan'?{label:label('Afghanistan (Taliban authorities; recognised by few states as of 2025)','阿富汗（塔利班当局；截至2025年底只获少数国家承认）')}:{}),
 ...(admin==='Siachen Glacier'?{label:label('Siachen (Indian military control since 1984; claimed by India and Pakistan)','锡亚琴（1984年起印度军事控制；印度、巴基斯坦均主张）')}:{}),
 ...(admin==='China'?{label:label('China (Xinjiang; post-1949 history outside this topic)','中国（新疆；1949年后的历史不在本主题范围内）')}:{}),
}));
const ssrs: Record<string,[number,string]> = JSON.parse(existsSync(`${DIR}/ohm-relations.json`)?readFileSync(`${DIR}/ohm-relations.json`,'utf8'):'{}');
manifest.keyframes = selected.map(f=>{
 const steps: Step[]=[];
 const checkFeatures: Feature[]=[];
 const year=Number(f.t.slice(0,f.t.startsWith('-')?5:4));
 const holders=[...(f.holders??[]),...(f.etr?[{holder:'etr-1944',names:['East Turkestan Republic']}]:[])];
 if(f.cshapes) steps.push(...cshapes(f.t.length===4?`${f.t}-01-01`:f.t,f));
 if(f.ne) steps.push(...neSteps);
 if(f.id==='K18'){
  for(const step of steps.filter(s=>['prc','india'].includes(s.holder))){
   step.minus={geojson:'disputes',where:{name:'Aksai Chin'}};
   if(step.holder==='india')step.label=label('India (CShapes outline; Tawang administration before 1951 unresolved)', '印度（CShapes外框；未细分1951年前达旺管辖范围）');
  }
 }
 if(['K19','K21','K22'].includes(f.id)){
  const masks=JSON.parse(readFileSync(`${DIR}/raw/dispute-masks.geojson`,'utf8')) as FeatureCollection;
  for(const x of masks.features){const p=x.properties!;steps.push({note:`NE modern default control corrects CShapes dispute view: ${p.name}`,holder:String(p.holder),label:label(String(p.label_en),String(p.label_zh)),src:['G3','G4'],from:{geojson:'disputes',where:{name:String(p.name)}},clip});}
 }

 for(const h of holders){
  for(const n of h.names){
   const hits=clio.features.filter(r=>r.properties?.Name===n&&Number(r.properties.FromYear)<=year&&year<=Number(r.properties.ToYear)&&r.geometry);
   if(!hits.length) throw new Error(`${f.id} no exact-year record for ${n}`);
   for(const r of hits){
    if(r.properties?.Type==='RELATION'&&n!=='(Delhi Sultanate)') throw new Error(`relation envelope ${n}`);
    subset.push({...r,properties:{frame:f.id,holder:h.holder,name:n,src:'G1'}});checkFeatures.push(r);
    table.push(`| ${f.id} | ${h.holder} | ${n} | ${r.properties?.FromYear}–${r.properties?.ToYear} | ${Math.round(Number(r.properties?.Area))} |`);
   }
  }
  steps.push({note:`${f.id}: ${h.names.join(' + ')} exact-year Cliopatria ${plan.release}`,holder:h.holder,src:['G1'],from:{geojson:'cliopatria',where:{frame:f.id,holder:h.holder}},clip,...(historicalLabels[`${f.id}/${h.holder}`]?{label:historicalLabels[`${f.id}/${h.holder}`]}:{})});
 }
 if(['K15d','K15e'].includes(f.id)){
  for(const [holder,rel] of [['bukhara-prs',2851359],['khorezm-prs',2851346]] as const)steps.push({note:`Dated OHM ${names.get(holder)!.en}; approximate, no geometry source tag`,holder,label:holder==='khorezm-prs'?label('Khorezm People’s Soviet Republic — part shown', '花剌子模人民苏维埃共和国（部分范围）'):names.get(holder),src:['G5'],from:{ohm:rel,set:'peoples-republics'},clip});
 }
 if(['K15b','K15c'].includes(f.id)){
  steps.push({note:'OHM r2697967, Turkmen SSR 1924–1936; approximate, no source tags',holder:'turkmen-ssr',label:label('Turkmen SSR (Soviet Union)', '土库曼苏维埃社会主义共和国（苏联）'),src:['G5'],from:{ohm:2697967,set:'early-ssr'},clip});
  if(f.id==='K15c')steps.push({note:'OHM r2851591, partial northern Kazakh ASSR outline; southern 1924 additions absent; no source tags',holder:'kazakh-assr-ca',label:label('Kazakh ASSR — northern portion (Soviet Russia; source omits southern additions)', '哈萨克自治共和国北部（苏俄；源图缺南部新增地区）'),src:['G5'],from:{ohm:2851591,set:'early-ssr'},clip});
 }
 if(f.ssr){
  for(const [holder,[rel,name]] of Object.entries(ssrs).filter(([h])=>h.endsWith('-ssr'))){
   steps.push({note:`Dated OHM ${name}, ${f.t}`,holder,label:names.get(holder),src:['G5'],from:{ohm:rel,set:'ssr'},clip});
  }
 }
 if(f.id==='K14'){
  for(const holder of ['bukhara','khiva']){
   const hit=ssrs[holder];if(!hit) continue;
   steps.push({note:`OHM ${hit[1]} Russian protectorate`,holder,label:label(`${names.get(holder)!.en} (Russian protectorate)`,`${names.get(holder)!.zh}（俄国保护国）`),src:['G5'],from:{ohm:hit[0],set:'protectorates'},clip});
  }
 }
 // Paint the nested Ili polygon last: mapshaper overlays can otherwise discard its interior ring when rebuilding topology with the larger Kazakh layer.
 if(f.etr){const i=steps.findIndex(s=>s.holder==='etr-1944');if(i>=0)steps.push(...steps.splice(i,1));}
 writeJson(`${DIR}/raw/check-${f.id}.geojson`,{type:'FeatureCollection',features:checkFeatures});
 manifest.datasets[`raw-${f.id}`]=dataset('G1',`Unmodified Cliopatria records for ${f.id}`,`check-${f.id}.geojson`,'CC BY 4.0','https://github.com/Seshat-Global-History-Databank/cliopatria','Input/output check, not independent corroboration');
 const check=f.check&&manifest.datasets[f.check]?f.check:f.ne?'check-cshapes':f.cshapes?'check-ne':`raw-${f.id}`;
 return {id:f.id,t:f.t,method:`${f.ne?'Natural Earth default control view':f.cshapes?'Exact-date CShapes 2.0 + dated OHM SSRs/protectorates where applicable':`Cliopatria ${plan.release}, exact inclusive-year records`}; cropped to regional plate; ${f.approximate?'all boundaries approximate; ':''}${f.note}`,steps,checks:[{name:'Regional overview',center:[72,41],zoom:3.35,source:check}]};
});
// Independent dataset check views; source envelopes retain original attributes.
for(const [key,file,ref,title] of [['check-ne','ne_10m_admin_0_countries.geojson','G3','Natural Earth default countries'],['check-cshapes','check-cshapes.geojson','G2','CShapes 2019-12-30 (comparison only)']]) manifest.datasets[key!]=dataset(ref!,title!,file!,ref==='G3'?'Public domain':'CC BY-NC-SA 4.0',ref==='G3'?'https://www.naturalearthdata.com/':'https://icr.ethz.ch/data/cshapes/','Cross-check');
const cs=JSON.parse(readFileSync(`${DIR}/raw/cshapes-2.0.geojson`,'utf8')) as FeatureCollection;
writeJson(`${DIR}/raw/check-cshapes.geojson`,{type:'FeatureCollection',features:cs.features.filter(x=>{const p=x.properties!;return Number(p.gwsyear)<=2019&&Number(p.gweyear)>=2019;}).map(x=>({...x,properties:{...x.properties,name:x.properties?.cntry_name}}))});
writeJson(`${DIR}/raw/cliopatria-subset.geojson`,{type:'FeatureCollection',features:subset});
writeFileSync(`${DIR}/INVENTORY.md`,table.join('\n')+'\n');
// Re-add downloaded check plates without changing their licences.
if(existsSync(`${DIR}/check-images.json`)) Object.assign(manifest.datasets,JSON.parse(readFileSync(`${DIR}/check-images.json`,'utf8')));
for(const k of manifest.keyframes){const f=selected.find(f=>f.id===k.id)!;if(f.check&&manifest.datasets[f.check]) k.checks[0]!.source=f.check;}
writeJson(`${DIR}/sources.json`,manifest,true);
console.log(`${selected.length} frame recipes; ${subset.length} selected Cliopatria records`);
