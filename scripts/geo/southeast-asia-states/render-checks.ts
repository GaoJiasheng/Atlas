/** Static comparison fallback when sandbox prevents Chromium launch.
 * Same decoded control, source dataset/atlas scan and basemap as check.ts;
 * SVG → sharp, Mercator regional plate. Does not verify GPU triangulation.
 * pnpm tsx scripts/geo/southeast-asia-states/render-checks.ts
 */
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import sharp, { type OverlayOptions } from 'sharp';
import { feature } from 'topojson-client';
import type { FeatureCollection, Geometry, Position } from 'geojson';
const DIR = 'scripts/geo/southeast-asia-states';
const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
const control = read('src/content/topics/southeast-asia-states/data/control.json');
const manifest = read(`${DIR}/sources.json`);
const land = read('public/geo/southeast-asia-states-region.json');
const fcLand = feature(land, land.objects['southeast-asia-states-region']) as unknown as FeatureCollection;
const W = 810, H = 650, TOP = 64;
const my = (y: number) => Math.log(Math.tan(Math.PI/4 + y*Math.PI/360));
const north = my(29), south = my(-12);
const xy = ([x,y]: Position) => [(x!-90)/52*(W-35)+18, (north-my(y!))/(north-south)*(H-65)+35];
const path = (g: Geometry): string => {
  if (g.type !== 'Polygon' && g.type !== 'MultiPolygon') return '';
  return (g.type==='Polygon' ? [g.coordinates] : g.coordinates).flatMap(p => p.map(r => r.map((pt,i) => `${i?'L':'M'}${xy(pt).map(n=>n.toFixed(1)).join(',')}`).join('')+'Z')).join('');
};
const esc = (s: string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const colors = ['#dfa970','#8cc6c4','#a2b8d5','#c7bd76','#d59d9d','#b1c690','#c6a7c9','#a7b2b8'];
function render(fc: FeatureCollection, title: string, source=false): Buffer {
  const holders = [...new Set(fc.features.map(f=>String(f.properties?.holder ?? f.properties?.name ?? f.properties?.NAME ?? 'source')))];
  let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#e2edf1"/><text x="18" y="22" font-family="sans-serif" font-size="15" font-weight="bold">${esc(title)}</text><defs><clipPath id="plate"><rect x="0" y="35" width="810" height="615"/></clipPath></defs><g clip-path="url(#plate)">`;
  for(const f of fcLand.features.filter(f=>f.properties?.kind==='land')) svg+=`<path d="${path(f.geometry)}" fill="#f4f0e5" stroke="#8499a3" stroke-width=".5" fill-rule="evenodd"/>`;
  const seen=new Set<string>();
  for (const f of fc.features) {
    const id=String(f.properties?.holder ?? f.properties?.name ?? f.properties?.NAME ?? 'source');
    svg+=`<path d="${path(f.geometry)}" fill="${source?'#cebfa7':colors[holders.indexOf(id)%8]}" stroke="#47555e" stroke-width=".65" fill-opacity=".8" fill-rule="evenodd"/>`;
    if(seen.has(id))continue;
    const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[];
    let best: number[] | null=null, area=0;
    for(const poly of polys){let a=0,cx=0,cy=0;const r=poly[0]!;for(let i=0,j=r.length-1;i<r.length;j=i++){const q=r[j]!,p=r[i]!,v=q[0]!*p[1]!-p[0]!*q[1]!;a+=v;cx+=(q[0]!+p[0]!)*v;cy+=(q[1]!+p[1]!)*v;}if(Math.abs(a)>area){area=Math.abs(a);best=[cx/(3*a),cy/(3*a)];}}
    if(best && best[0]!>=90 && best[0]!<=142 && best[1]!>=-12 && best[1]!<=29){const [x,y]=xy(best);svg+=`<text x="${x}" y="${y}" font-family="sans-serif" font-size="10" text-anchor="middle" fill="#102631" stroke="#fff" stroke-width="2.5" paint-order="stroke">${esc(id)}</text>`;seen.add(id);}
  }
  return Buffer.from(svg+'</g></svg>');
}
const OUT = 'docs/screenshots/southeast-asia-states';mkdirSync(OUT,{recursive:true});
for(const frame of manifest.keyframes){
 const object=control.topology.objects[frame.id];if(!object)continue;
 const fc=feature(control.topology,object) as unknown as FeatureCollection;
 const comparisons=frame.checks?.length?frame.checks:[{name:'No independent comparison available'}];
 const composite: OverlayOptions[]=[];
 for(const [i,check] of comparisons.entries()){
  composite.push({input:await sharp(render(fc,`${frame.id} · ${frame.t} · product (${new Set(fc.features.map(f=>f.properties?.holder)).size} holders)`)).png().toBuffer(),left:0,top:TOP+i*H});
  const ds=manifest.datasets[check.source];const file=ds?`${DIR}/raw/${ds.file}`:'';
  let right: Buffer;
  if(file && existsSync(file) && /\.(geojson|json)$/.test(file))right=await sharp(render(read(file),check.name,true)).png().toBuffer();
  else if(file && existsSync(file))right=await sharp(file).resize(W,H,{fit:'contain',background:'#fff'}).png().toBuffer();
  else right=await sharp(Buffer.from(`<svg width="${W}" height="${H}"><rect width="100%" height="100%" fill="#fff"/><text x="20" y="40" font-family="sans-serif">No independent image for this frame.</text></svg>`)).png().toBuffer();
  composite.push({input:right,left:W,top:TOP+i*H});
 }
 const header=Buffer.from(`<svg width="${2*W}" height="${TOP}"><rect width="100%" height="100%" fill="#fff"/><text x="18" y="24" font-family="sans-serif" font-size="15">Static Mercator QA fallback · Chromium unavailable in sandbox · ${esc(frame.id)} ${frame.t}</text><text x="18" y="46" font-family="sans-serif" font-size="12">Approximate historical control; blank = unmapped communities. Atlas scans check named places / dates only; see SOURCES-GEO.md.</text></svg>`);
 composite.push({input:header,left:0,top:0});
 await sharp({create:{width:2*W,height:TOP+comparisons.length*H,channels:3,background:'#fff'}}).composite(composite).png().toFile(`${OUT}/geo-${frame.id}.png`);
 console.log(`${OUT}/geo-${frame.id}.png`);
}
