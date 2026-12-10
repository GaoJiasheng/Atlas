/** CPU-only comparison plates when sandbox policy prevents Chromium launching.
 * Product is projected in Web Mercator; right panel is a source scan or original vector.
 * Does not replace runtime GPU/layout acceptance.
 */
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { feature } from 'topojson-client';
import type { FeatureCollection } from 'geojson';
import { mapshaper } from '../lib/common';
import type { Sources } from '../lib/manifest';
const D='scripts/geo/central-asia-states';
const m=JSON.parse(readFileSync(`${D}/sources.json`,'utf8')) as Sources;
const control=JSON.parse(readFileSync('src/content/topics/central-asia-states/data/control.json','utf8'));
const W=950,H=650;
const esc=(x:unknown)=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!));
const merc=(lat:number)=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
const project=([x=0,y=0]:number[])=>[(x-44)/56*(W-30)+15,15+(merc(56)-merc(y))/(merc(56)-merc(24))*(H-30)];
const colour=(id:string)=>{let n=0;for(const c of id)n=((n*31+c.charCodeAt(0))>>>0);return `hsl(${n%360},45%,72%)`;};
const render=(fc:FeatureCollection,title:string)=>{
 const shapes:string[]=[];const labels:string[]=[];
 for(const f of fc.features){
  if(!f.geometry||!['Polygon','MultiPolygon'].includes(f.geometry.type))continue;
  const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[];
  const p=f.properties??{};const id=String(p.holder??p.ADMIN??p.name??p.Name??p.cntry_name??'land');
  const label=String(p.label?.en??p.name??p.ADMIN??p.Name??p.cntry_name??p.holder??'');
  let best:number[][]=[];let area=0;
  for(const poly of polys){
   const path=poly.map(r=>r.map((pt,i)=>`${i?'L':'M'}${project(pt).map(n=>n.toFixed(2)).join(',')}`).join(' ')+' Z').join(' ');
   shapes.push(`<path d="${path}" fill="${id==='land'?'#e9e7de':colour(id)}" fill-rule="evenodd" stroke="#555" stroke-width="0.55"${p.certainty==='approximate'?' stroke-dasharray="4 2"':''}/>`);
   const ring=poly[0]??[];let a=0;for(let i=1;i<ring.length;i++){a+=(ring[i-1]![0]??0)*(ring[i]![1]??0)-(ring[i]![0]??0)*(ring[i-1]![1]??0);}if(Math.abs(a)>area){area=Math.abs(a);best=ring;}
  }
  if(label&&best.length&&area>0.4){
   const xs=best.map(p=>p[0]!);const ys=best.map(p=>p[1]!);const mid=[(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...ys)+Math.max(...ys))/2];const [x,y]=project(mid);
   labels.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="11" stroke="#fff" stroke-width="3" paint-order="stroke">${esc(label.length>55?label.slice(0,52)+'…':label)}</text>`);
  }
 }
 return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H+40}"><rect width="100%" height="100%" fill="#f9f7ee"/><svg y="40" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${shapes.join('')}${labels.join('')}</svg><text x="12" y="25" font-family="sans-serif" font-size="16">${esc(title)}</text></svg>`);
};
mkdirSync('docs/screenshots/central-asia-states',{recursive:true});
const landRaw=JSON.parse(readFileSync('public/geo/central-asia-states-region.json','utf8'));
const land=(feature(landRaw,landRaw.objects['central-asia-states-region']) as unknown as FeatureCollection).features.filter(f=>f.properties?.kind==='land').map(f=>({...f,properties:{holder:'land'}}));
for(const k of m.keyframes){
 const fc=feature(control.topology,control.topology.objects[k.id]) as unknown as FeatureCollection;
 const left=await sharp(render({type:'FeatureCollection',features:[...land,...fc.features]},`${k.id} · ${k.t} · product (CPU comparison)`)).png().toBuffer();
 const src=m.datasets[k.checks[0]!.source!];let right:Buffer;
 const path=src?`${D}/raw/${src.file}`:'';
 if(path&&existsSync(path)&&!path.endsWith('.geojson')){
  const image=await sharp(path).resize(W,H,{fit:'inside',background:'#fff'}).png().toBuffer();
  right=await sharp({create:{width:W,height:H+40,channels:3,background:'#fff'}}).composite([{input:await sharp(image).extend({top:40,bottom:0,left:0,right:0,background:'#fff'}).toBuffer(),gravity:'centre'}]).png().toBuffer();
 }else{
  let raw=path&&existsSync(path)?JSON.parse(readFileSync(path,'utf8')) as FeatureCollection:{type:'FeatureCollection' as const,features:[]};
  raw=await mapshaper('-i a.json -clip bbox=44,24,100,56',{a:raw});
  right=await sharp(render(raw,src?.title??'Source unavailable')).png().toBuffer();
 }
 await sharp({create:{width:W*2,height:H+40,channels:3,background:'#fff'}}).composite([{input:left,left:0,top:0},{input:right,left:W,top:0}]).png().toFile(`docs/screenshots/central-asia-states/geo-${k.id}.png`);
 console.log(`geo-${k.id}.png: product vs ${src?.ref??'missing'} ${src?.title??''}`);
}
