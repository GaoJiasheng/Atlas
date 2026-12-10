/** Browser-free fallback for the sandbox: runtime TopoJSON at Mercator view beside source image.
 * Not a GPU/layout verification. check.ts remains the release browser gate.
 */
import { readFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';
import {feature} from 'topojson-client';
import type {FeatureCollection, Geometry} from 'geojson';
const D='scripts/geo/south-asia-states';
const manifest=JSON.parse(readFileSync(`${D}/sources.json`,'utf8'));
const data=JSON.parse(readFileSync('src/content/topics/south-asia-states/data/control.json','utf8'));
const land=JSON.parse(readFileSync('public/geo/south-asia-plate.json','utf8'));
const lfc=feature(land,land.objects['south-asia-plate']) as unknown as FeatureCollection;
const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const colors=['#b5c9b0','#dfbf95','#bdc2db','#d5a8a0','#a9cbd0','#c3b5cc','#d8cc8e','#b8c0a3'];
const entities=JSON.parse(readFileSync('src/content/topics/south-asia-states/data/entities.json','utf8')) as {id:string;name:{en:string};color?:string}[];
function panel(fc:FeatureCollection,title:string){
 const W=880,H=660,pad=35;
 const merc=(lat:number)=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
 const [x0,x1,y0,y1]=[60,100,merc(-1),merc(39)];
 const scale=Math.min((W-2*pad)/(x1-x0),(H-2*pad)/((y1-y0)*180/Math.PI));
 const xy=(p:number[])=>[(W-(x1-x0)*scale)/2+(p[0]!-x0)*scale,H-pad-(merc(p[1]!)-y0)*180/Math.PI*scale];
 function path(g:Geometry):string{
  if(g.type==='GeometryCollection')return g.geometries.map(path).join('');
  const rings=g.type==='Polygon'?g.coordinates:g.type==='MultiPolygon'?g.coordinates.flat():[];
  return rings.map(r=>r.map((p,i)=>`${i?'L':'M'}${xy(p).map(n=>n.toFixed(2)).join(',')}`).join('')+'Z').join('');
 }
 let s=`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#f5f2e9"/><text x="20" y="24" font-family="sans-serif" font-size="16">${esc(title)}</text>`;
 for(const f of lfc.features.filter(f=>f.properties?.kind==='land'))s+=`<path d="${path(f.geometry)}" fill="#e1ded3" stroke="#a8a498" stroke-width="0.5"/>`;
 for(const f of fc.features){const e=entities.find(e=>e.id===f.properties?.holder);const ci=Number(e?.color?.match(/holder-(\d)/)?.[1]??1)-1;s+=`<path d="${path(f.geometry)}" fill="${colors[ci]}" fill-opacity="0.83" stroke="#58544b" stroke-width="0.5" fill-rule="evenodd"/>`;}
 // Labels are keyed below the map to keep small enclaves visible; native engine places leaders separately.
 s+='</svg>';return Buffer.from(s);
}
mkdirSync('docs/screenshots/south-asia-states',{recursive:true});
for(const k of manifest.keyframes){
 const fc=feature(data.topology,data.topology.objects[k.id]) as unknown as FeatureCollection;
 const atlas=k.checks.find((c:{source:string})=>c.source?.startsWith('atlas-'));
 const source=atlas?manifest.datasets[atlas.source]:undefined;
 const left=await sharp(panel(fc,`${k.id} ${k.t} · runtime control · static QA fallback`)).png().toBuffer();
 let right:Buffer;
 if(source)right=await sharp(`${D}/raw/${source.file}`).resize(880,660,{fit:'contain',background:'#fff'}).png().toBuffer();
 else {const raw=JSON.parse(readFileSync(`${D}/raw/check-${k.id}.geojson`,'utf8')) as FeatureCollection;right=await sharp(panel(raw,'Published primary source (not an independent check)')).png().toBuffer();}
 const holders=[...new Set(fc.features.map(f=>String(f.properties?.holder)))];
 const footer=`<svg width="1760" height="110" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="white"/><text x="15" y="22" font-family="sans-serif" font-size="13">${esc(source?source.title:'Primary-source comparison only')} · Browser blocked by sandbox; static render is not GPU validation</text>${[0,1,2].map(i=>`<text x="15" y="${45+i*20}" font-family="sans-serif" font-size="12">${esc(holders.slice(i*10,(i+1)*10).join(' · '))}</text>`).join('')}</svg>`;
 await sharp({create:{width:1760,height:770,channels:3,background:'#fff'}}).composite([{input:left,left:0,top:0},{input:right,left:880,top:0},{input:await sharp(Buffer.from(footer)).png().toBuffer(),left:0,top:660}]).png().toFile(`docs/screenshots/south-asia-states/geo-${k.id}.png`);
 console.log(`${k.id}: ${holders.length} holders static comparison`);
}
