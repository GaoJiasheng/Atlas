/** Dated reference lines. No claimant outline is used as a control boundary. */
import {readFileSync} from 'node:fs';
import type {Feature,FeatureCollection} from 'geojson';
import {mapshaper,mapshaperApi,writeJson} from '../lib/common';
const D='scripts/geo/south-asia-states';
const lines=JSON.parse(readFileSync(`${D}/raw/ne-lines.geojson`,'utf8')) as FeatureCollection;
const decimal=(iso:string)=>{const [y=0,m=1,d=1]=iso.split('-').map(Number);return y+(Date.UTC(y,m-1,d)-Date.UTC(y,0,1))/(Date.UTC(y+1,0,1)-Date.UTC(y,0,1));};
const file=async(id:string,features:Feature[])=>{
 const name=`south-asia-states-${id}`;
 const fc:FeatureCollection={type:'FeatureCollection',features};
 const out=await mapshaperApi().applyCommands(`-i a.json name=${name} -o out.json format=topojson quantization=400000`,{'a.json':fc});
 writeJson(`public/geo/${name}.json`,JSON.parse(out['out.json']!.toString()));
 console.log(`${id}: ${features.length} features`);
};
const dated=(f:Feature,from:string,to='2026-01-01',src='S902')=>({...f,properties:{f:decimal(from),u:decimal(to),src}});
const loc=lines.features.filter(f=>String(f.properties?.FEATURECLA).startsWith('Line of control')&&[f.properties?.ADM0_LEFT,f.properties?.ADM0_RIGHT].includes('India')&&[f.properties?.ADM0_LEFT,f.properties?.ADM0_RIGHT].includes('Pakistan'));
await file('loc',loc.map(f=>dated(f,'1972-07-03')));
const lac=lines.features.filter(f=>String(f.properties?.FEATURECLA).startsWith('Disputed')&&[f.properties?.ADM0_LEFT,f.properties?.ADM0_RIGHT].includes('India')&&[f.properties?.ADM0_LEFT,f.properties?.ADM0_RIGHT].includes('China'));
await file('lac',lac.map(f=>dated(f,'1962-11-21')));
// The eastern segment is a contemporary geographic reference for the McMahon alignment, not a traced 1914 treaty map.
const east=await mapshaper('-i a.json -clip bbox=90,25,99,30',{a:{type:'FeatureCollection',features:lac}});
await file('mcmahon',east.features.map(f=>dated(f,'1914-07-03')));
// Extract only the shared 1949 CShapes border within the old Kashmir footprint. No modern LoC is backdated.
const k17=JSON.parse(readFileSync(`${D}/work/K17.geojson`,'utf8')) as FeatureCollection;
const pair:FeatureCollection={type:'FeatureCollection',features:k17.features.filter(f=>['india','pakistan'].includes(String(f.properties?.holder)))};
const inner=await mapshaper('-i a.json -dissolve2 holder -innerlines',{a:pair});
const ohm=JSON.parse(readFileSync(`${D}/work/overlays.geojson`,'utf8')) as FeatureCollection;
const kash:FeatureCollection={type:'FeatureCollection',features:ohm.features.filter(f=>f.properties?.id==='kashmir-1947')};
const ceasefire=await mapshaper('-i a.json b.json combine-files -clip target=a b',{a:inner,b:kash});
await file('ceasefire-1949',ceasefire.features.map(f=>dated(f,'1949-01-01','1972-07-03','S901')));
// Explicitly uncertain northern continuation is not manufactured into an AGPL.
// The island location remains visible even when NE land/generalisation omits small atolls.
await file('island-sites',[{type:'Feature',properties:{f:-600,u:2026,src:'S902',name:{en:'Maldives (island location only)',zh:'马尔代夫（仅标岛屿位置）'}},geometry:{type:'Point',coordinates:[73.51,4.17]}}]);
// Alliance is separate from sovereignty: the control polygons retain two rulers.
const clio=JSON.parse(readFileSync(`${D}/raw/cliopatria/cliopatria.geojson`,'utf8')) as FeatureCollection;
const alliance:FeatureCollection={type:'FeatureCollection',features:clio.features.filter(f=>f.properties?.Name==='(Alliance between Gupta Empire and Vakataka Kingdom)'&&Number(f.properties?.FromYear)<=400&&Number(f.properties?.ToYear)>=400)};
const clipped=await mapshaper('-i a.json -clip bbox=60,-1,100,39 -simplify dp interval=1500 keep-shapes -clean',{a:alliance});
await file('gupta-vakataka-alliance',clipped.features.map(f=>({...f,properties:{f:400,u:401,src:'S900',certainty:'approximate',label:{en:'Gupta–Vakataka alliance (not one state)',zh:'笈多—伐迦陀迦同盟（并非一国）'}}})));

const durand=lines.features.filter(f=>[f.properties?.ADM0_LEFT,f.properties?.ADM0_RIGHT].includes('Afghanistan')&&[f.properties?.ADM0_LEFT,f.properties?.ADM0_RIGHT].includes('Pakistan'));
await file('durand',durand.map(f=>dated(f,'1893-11-12')));
const k16=JSON.parse(readFileSync(`${D}/work/K16.geojson`,'utf8')) as FeatureCollection;
const partitionPair:FeatureCollection={type:'FeatureCollection',features:k16.features.filter(f=>['india','pakistan'].includes(String(f.properties?.holder)))};
const partition=await mapshaper('-i a.json -dissolve2 holder -innerlines',{a:partitionPair});
const punjab=await mapshaper('-i a.json -clip bbox=70,27,78,33',{a:partition});
const bengal=await mapshaper('-i a.json -clip bbox=85,20,94,27',{a:partition});
await file('radcliffe',[...punjab.features,...bengal.features].map(f=>dated(f,'1947-08-17','2026-01-01','S901')));
const disputed=JSON.parse(readFileSync(`${D}/raw/ne_10m_admin_0_disputed_areas.geojson`,'utf8')) as FeatureCollection;
const doklam=disputed.features.find(f=>f.properties?.BRK_NAME==='Bhutan (Chumbi salient)');
if(!doklam)throw new Error('No NE Doklam dispute feature');
const points:number[][]=[];
function collect(x:unknown):void{if(Array.isArray(x)&&typeof x[0]==='number')points.push(x as number[]);else if(Array.isArray(x))x.forEach(collect);}
if(doklam.geometry.type==='Polygon'||doklam.geometry.type==='MultiPolygon')collect(doklam.geometry.coordinates);
await file('doklam-site',[{type:'Feature',properties:{f:2017,u:2026,src:'S902'},geometry:{type:'Point',coordinates:[points.reduce((s,p)=>s+p[0]!,0)/points.length,points.reduce((s,p)=>s+p[1]!,0)/points.length]}}]);
