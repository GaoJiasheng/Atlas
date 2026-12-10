/** Per-frame geometry, retention and point-probe audit. Deviation is numerical
 * simplification error, not historical accuracy. Coast-adjacent and tiny island
 * vertices are excluded by the same rules as simplify.ts.
 */
import { readFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import type { FeatureCollection, Position } from 'geojson';
import { pointInPolygon, writeJson } from '../lib/common';
import { ringIssues } from '../lib/rings';
const D='scripts/geo/central-asia-states';
const data=JSON.parse(readFileSync('src/content/topics/central-asia-states/data/control.json','utf8'));
const manifest=JSON.parse(readFileSync(`${D}/sources.json`,'utf8')) as {keyframes:{id:string;t:string;steps:{holder:string}[]}[]};
const polygons=(fc:FeatureCollection)=>fc.features.flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[]);
const rings=(fc:FeatureCollection)=>polygons(fc).flatMap(p=>p);
type Seg=[number,number,number,number];
function grid(rs:Position[][]){const g=new Map<string,Seg[]>();for(const r of rs)for(let i=1;i<r.length;i++){const a=r[i-1]!,b=r[i]!;for(let x=Math.floor(Math.min(a[0]!,b[0]!)*2);x<=Math.floor(Math.max(a[0]!,b[0]!)*2);x++)for(let y=Math.floor(Math.min(a[1]!,b[1]!)*2);y<=Math.floor(Math.max(a[1]!,b[1]!)*2);y++){const k=`${x},${y}`;if(!g.has(k))g.set(k,[]);g.get(k)!.push([a[0]!,a[1]!,b[0]!,b[1]!]);}}return g;}
function near(g:Map<string,Seg[]>,x:number,y:number){let best=Infinity;const kx=Math.cos(y*Math.PI/180)*111.195;for(let dx=-3;dx<=3;dx++)for(let dy=-3;dy<=3;dy++)for(const s of g.get(`${Math.floor(x*2)+dx},${Math.floor(y*2)+dy}`)??[]){const ax=(s[0]-x)*kx,ay=(s[1]-y)*111.195,bx=(s[2]-x)*kx,by=(s[3]-y)*111.195;const vx=bx-ax,vy=by-ay;const u=Math.max(0,Math.min(1,-(ax*vx+ay*vy)/(vx*vx+vy*vy||1)));best=Math.min(best,Math.hypot(ax+u*vx,ay+u*vy));}return best;}
const lt=JSON.parse(readFileSync('public/geo/central-asia-states-region.json','utf8'));
const lf=feature(lt,lt.objects['central-asia-states-region']) as unknown as FeatureCollection;
const land={type:'FeatureCollection' as const,features:lf.features.filter(f=>f.properties?.kind==='land')};const coastGrid=grid(rings(land));const landPolys=polygons(land);
const report=[];
for(const k of manifest.keyframes){
 const fc=feature(data.topology,data.topology.objects[k.id]) as unknown as FeatureCollection;
 const ps=polygons(fc);const issues=ringIssues(ps);if(issues.zeroArea||issues.selfCrossing)throw new Error(`${k.id} bad rings`);
 const holders=[...new Set(fc.features.map(f=>String(f.properties?.holder)))].sort();
 const work=JSON.parse(readFileSync(`${D}/work/${k.id}.geojson`,'utf8')) as FeatureCollection;
 const missing=[...new Set(work.features.map(f=>String(f.properties?.holder)))].filter(h=>!holders.includes(h));if(missing.length)throw new Error(`${k.id} simplify dropped holders ${missing}`);
 const gs=grid(rings(fc));const dev:number[]=[];const worst:{km:number;at:number[]}[]=[];
 for(const p of polygons(work)){
  const r=p[0]!;let area=0,lat=0;for(let i=1;i<r.length;i++)area+=r[i-1]![0]!*r[i]![1]!-r[i]![0]!*r[i-1]![1]!;for(const q of r)lat+=q[1]!;
  if(Math.abs(area)*0.5*111.195**2*Math.cos(lat/r.length*Math.PI/180)<6)continue;
  for(let i=0;i<r.length;i+=2){const [x=0,y=0]=r[i]!;if(x<44||x>100||y<24||y>56||near(coastGrid,x,y)<15||!landPolys.some(p=>pointInPolygon([x,y],p)))continue;const d=near(gs,x,y);if(Number.isFinite(d)){dev.push(d);if(d>10)worst.push({km:Math.round(d*100)/100,at:[x,y]});}}
 }
 dev.sort((a,b)=>a-b);const q=(p:number)=>Math.round((dev[Math.min(dev.length-1,Math.floor(p*dev.length))]??0)*100)/100;
 report.push({...k,steps:undefined,holders:holders.length,ids:holders,features:fc.features.length,rings:issues,method:'Nearest boundary distance of retained interior source vertices (km); source uncertainty is additional',deviation:{n:dev.length,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1)},over10km:worst});
 console.log(`${k.id} ${k.t}: ${holders.length} holders; deviation p95 ${q(.95)}, max ${q(1)} km`);
}
// Named-place invariants protect against coding errors and lost nested areas.
const probes:[string,number[],string][]=[['K15c',[69.24,41.3],'soviet-union'],['K15c',[58.38,37.96],'turkmen-ssr'],['K15c',[71.45,51.17],'kazakh-assr-ca'],['K15d',[64.43,39.77],'bukhara-prs'],['K15e',[59.166,42.333],'khorezm-prs'],['K0',[66.97,39.65],'achaemenid'],['K10',[66.97,39.65],'bukhara'],['K17',[81.33,43.91],'etr-1944'],['K18',[69.24,41.3],'uzbek-ssr'],['K19',[71.5,51.1],'kazakhstan'],['K19',[68.78,38.56],'tajikistan'],['K22',[69.17,34.53],'taliban']];
for(const [id,pt,want] of probes){const fc=feature(data.topology,data.topology.objects[id]) as unknown as FeatureCollection;const hit=fc.features.filter(f=>polygons({type:'FeatureCollection',features:[f]}).some(p=>pointInPolygon(pt,p))).map(f=>f.properties?.holder);if(!hit.includes(want))throw new Error(`${id} probe ${pt}: expected ${want}, got ${hit}`);}
for(const k of manifest.keyframes.filter(k=>Number(k.t.slice(0,4))>1917)){
 const gs=data.topology.objects[k.id].geometries;
 if(gs.some((g:any)=>g.properties?.holder==='russian-empire'||g.properties?.label?.en==='Russian Empire'))throw new Error(`${k.id}: imperial label after 1917`);
 if(Number(k.t.slice(0,4))>1922&&gs.some((g:any)=>['bukhara','khiva'].includes(g.properties?.holder)))throw new Error(`${k.id}: monarchy after 1922`);
}
writeJson(`${D}/AUDIT.json`,{frames:report,probes:probes.length},true);console.log(`${probes.length} named-place probes passed`);
