/** Natural Earth default-view dispute masks and approximate reference lines.
 * No national POV variant, maritime area, or maritime claim line is used.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import type { FeatureCollection } from 'geojson';
import { mapshaper, mapshaperApi, writeJson } from '../lib/common';
const D='scripts/geo/central-asia-states';
const boundaries=JSON.parse(readFileSync(`${D}/raw/ne_10m_admin_0_boundary_lines_land.geojson`,'utf8')) as FeatureCollection;
const disputed=JSON.parse(readFileSync(`${D}/raw/ne_10m_admin_0_disputed_areas.geojson`,'utf8')) as FeatureCollection;
const specs=[
 {id:'loc-ca',file:'central-asia-states-loc',kind:'line',certainty:'approximate',color:'token:ink-2',label:{en:'Kashmir Line of Control (1972; approximate, Natural Earth)',zh:'克什米尔控制线（1972年；据Natural Earth，近似）'},from:1972.51,features:boundaries.features.filter(f=>f.properties?.FEATURECLA==='Line of control (please verify)'&&f.properties?.ADM0_A3_L==='IND'&&f.properties?.ADM0_A3_R==='PAK')},
 {id:'lac-ca',file:'central-asia-states-lac',kind:'line',certainty:'approximate',color:'token:ink-2',label:{en:'India–China Line of Actual Control (modern approximation, Natural Earth; not a surveyed line)',zh:'中印实际控制线（据Natural Earth的现代近似线，非勘定边界）'},from:1962.89,features:boundaries.features.filter(f=>f.properties?.FEATURECLA==='Disputed (please verify)'&&new Set([f.properties?.ADM0_A3_L,f.properties?.ADM0_A3_R]).has('IND')&&new Set([f.properties?.ADM0_A3_L,f.properties?.ADM0_A3_R]).has('CHN'))},
 {id:'durand-line-ca',file:'central-asia-states-durand',kind:'line',certainty:'approximate',color:'token:ink-2',label:{en:'Durand Line (1893; approximate modern boundary; disputed by Afghan governments)',zh:'杜兰德线（1893年；现代边界近似线，阿富汗历届政府有异议）'},from:1893.87,features:boundaries.features.filter(f=>new Set([f.properties?.ADM0_A3_L,f.properties?.ADM0_A3_R]).has('AFG')&&new Set([f.properties?.ADM0_A3_L,f.properties?.ADM0_A3_R]).has('PAK'))},
];
const claims: Record<string,[string,string,string]>={
 'Jammu and Kashmir':['india','Jammu and Kashmir (Indian-administered; claimed by Pakistan)','查谟和克什米尔（印度管辖；巴基斯坦主张）'],
 'Gilgit-Baltistan':['pakistan','Gilgit-Baltistan (Pakistan-administered; claimed by India)','吉尔吉特—巴尔蒂斯坦（巴基斯坦管辖；印度主张）'],
 'Azad Kashmir':['pakistan','Azad Kashmir (Pakistan-administered; claimed by India)','阿扎德克什米尔（巴基斯坦管辖；印度主张）'],
 'Aksai Chin':['china','Aksai Chin (China-administered; claimed by India)','阿克赛钦（中国管辖；印度主张）'],
 'Shaksgam Valley':['china','Shaksgam (China-administered; ceded by Pakistan; claimed by India)','沙克斯干（中国管辖；巴基斯坦移交，印度主张）'],
 'Arunachal Pradesh':['india','Arunachal Pradesh (Indian-administered; claimed by China)','阿鲁纳恰尔邦（印度管辖；中国主张）'],
 'Siachen Glacier':['india','Siachen (Indian military control since 1984; claimed by India and Pakistan)','锡亚琴（1984年起印度军事控制；印度、巴基斯坦均主张）'],
};
const masks: FeatureCollection={type:'FeatureCollection',features:[]};
const ms=mapshaperApi();
for(const s of specs){
 if(!s.features.length)throw new Error(`no line for ${s.id}`);
 const fc=await mapshaper('-i a.json -clip bbox=44,24,100,56 -simplify dp interval=500',{a:{type:'FeatureCollection',features:s.features}});
 fc.features=fc.features.map(f=>({...f,properties:{f:s.from,src:'G4'}}));
 const out=await ms.applyCommands(`-i a.json name=${s.file} -o out.json format=topojson quantization=100000`,{'a.json':fc});
 writeFileSync(`public/geo/${s.file}.json`,out['out.json']!.toString());
 console.log(`${s.id}: ${fc.features.length} original NE line features`);
}
// Separate hatching layer per claim label, so the map key exposes bilingual status.
const areas: Record<string,unknown>[]=[];
for(const f of disputed.features){
 const p=f.properties!;const n=String(p.BRK_NAME);let c=claims[n];
 if(!c&&String(p.NOTE_BRK).includes('Ceded to China'))c=['china','Shaksgam (China-administered; ceded by Pakistan; claimed by India)','沙克斯干（中国管辖；巴基斯坦移交，印度主张）'];
 if(!c)continue;
 const id=`claim-${n.toLowerCase().replace(/[^a-z0-9]+/g,'-')}-ca`;const file=`central-asia-states-${id}`;
 const fc=await mapshaper('-i a.json -clip bbox=44,24,100,56 -simplify dp interval=500 keep-shapes',{a:{type:'FeatureCollection',features:[f]}});
 fc.features=fc.features.map(x=>({...x,properties:{f:1992,certainty:'approximate',src:'G4',label:{en:c[1],zh:c[2]}}}));
 if(!fc.features.length)continue;
 const out=await ms.applyCommands(`-i a.json name=${file} -o out.json format=topojson quantization=100000`,{'a.json':fc});writeFileSync(`public/geo/${file}.json`,out['out.json']!.toString());
 areas.push({id,file,kind:'area',color:'token:ink-2',label:{en:c[1],zh:c[2]}});
 masks.features.push({...f,properties:{name:n,holder:c[0],label_en:c[1],label_zh:c[2]}});
}
writeJson(`${D}/raw/dispute-masks.geojson`,masks);
const yaml='src/content/topics/central-asia-states/topic.yaml';let text=readFileSync(yaml,'utf8').split('\ndatedLayers:')[0]!;
text+='\ndatedLayers:\n'+[...specs.map(({from,features,...s})=>s),...areas].map(s=>'  - '+JSON.stringify(s)).join('\n')+'\n';writeFileSync(yaml,text);
console.log(`${areas.length} disputed-area status labels; no South China Sea geometry`);
