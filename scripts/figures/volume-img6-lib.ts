/** Image-only img6 production. Native geometry stays editable; no engine/index writes. */
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import sharp from 'sharp';
import {defs,path,line,ellipse,pts,random,f,type Point} from './graphite.js';
import {woodTexture} from './materials.js';
import {exactGrey} from './angles-img5-materials.js';
export {assert,path,line,ellipse,pts,random,f,type Point};
export const ROOT='art/img6';
export type Plate={slug:string;id:string;chapter:string;body:string;subject:string;checks:string[];facts:unknown;alt:{en:string;zh:string};caption:{en:string;zh:string};square?:boolean;width?:number;height?:number};
export const rect=(x:number,y:number,w:number,h:number,fill:string,stroke='#555555',sw=1.4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
export const poly=(p:readonly Point[])=>`M${pts(p)}Z`;
export const gradients=`<defs>
<linearGradient id="sand" x2=".15" y2="1"><stop stop-color="#e9e9e9"/><stop offset=".55" stop-color="#d9d9d9"/><stop offset="1" stop-color="#b2b2b2"/></linearGradient>
<linearGradient id="soil" x2="0" y2="1"><stop stop-color="#aaaaaa"/><stop offset="1" stop-color="#727272"/></linearGradient>
<linearGradient id="rock" x2=".7" y2="1"><stop stop-color="#b9b9b9"/><stop offset=".48" stop-color="#888888"/><stop offset="1" stop-color="#505050"/></linearGradient>
<linearGradient id="water" x2=".2" y2="1"><stop stop-color="#e7e7e7" stop-opacity=".8"/><stop offset="1" stop-color="#a3a3a3" stop-opacity=".88"/></linearGradient>
<linearGradient id="topwood" x2=".4" y2="1"><stop stop-color="#f0f0f0"/><stop offset="1" stop-color="#c9c9c9"/></linearGradient>
<linearGradient id="frontwood" x2=".2" y2="1"><stop stop-color="#d4d4d4"/><stop offset="1" stop-color="#9d9d9d"/></linearGradient>
<linearGradient id="sidewood" x2=".8" y2="1"><stop stop-color="#a6a6a6"/><stop offset="1" stop-color="#686868"/></linearGradient>
<pattern id="woodgrain" width="350" height="64" patternUnits="userSpaceOnUse"><image href="${woodTexture()}" width="350" height="64"/></pattern>
<pattern id="section45" width="15" height="15" patternUnits="userSpaceOnUse"><path d="M-2 2L2 -2M0 15L15 0M13 17L17 13" stroke="#666666" stroke-width="1.1" opacity=".62"/></pattern>
</defs>`;
let serial=0;
/** Marks never change a teaching boundary. Fine strokes, not wireframe geometry. */
export function surface(d:string,fill:string,kind:'wood'|'sand'|'soil'|'rock'|'metal'|'water'='soil',seed=1){
 const id=`s${serial++}`,r=random(seed);let marks='';
 if(kind==='wood')for(let i=0;i<110;i++){const y=r()*1250,x=r()*1100;marks+=path(`M${f(x)} ${f(y)}q55 -6 130 1t140 -2`,'none',i%3?'#555555':'#ffffff',.5+r()*.5,`opacity="${.12+r()*.14}"`);}
 else for(let i=0;i<(kind==='water'?80:1200);i++){const x=r()*1200,y=r()*1000;marks+=kind==='water'?line([[x,y],[x+10+r()*55,y]],'#777777',.6,'opacity=".3"'):ellipse(x,y,.4+r()*1.3,.3+r()*.6,i%3?'#555555':'#eeeeee','none',0,`opacity="${.12+r()*.18}"`);}
 return `<defs><clipPath id="${id}">${path(d,'white','none',0)}</clipPath></defs>`+path(d,fill,'#5e5e5e',1.5)+`<g clip-path="url(#${id})">`+path(d,'url(#hatch)','none',0,'opacity=".42"')+(kind==='wood'?path(d,'url(#woodgrain)','none',0,'opacity=".34"'):'')+marks+'</g>'+path(d,'none','#777777',.5,'transform="translate(.5 -.4)" opacity=".6"');
}
export function block(p:readonly Point[],fill:string,kind:'sand'|'soil'|'rock'|'water'|'metal'='soil',seed=1){return surface(poly(p),fill,kind,seed);}
export function stone(x:number,y:number,rx:number,ry:number,seed:number){const r=random(seed),p:Point[]=Array.from({length:7},(_,i)=>{const a=i*Math.PI*2/7,k=.78+r()*.22;return [x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k] as Point;});return block(p,'url(#rock)','rock',seed)+line([[x-rx*.45,y-ry*.25],[x+rx*.25,y-ry*.5],[x+rx*.57,y]],'#dddddd',1.5,'opacity=".65"');}
export function tree(x:number,y:number,size:number,seed:number){
 const r=random(seed);let b='';
 for(let i=0;i<7;i++){const dx=(i-3)*size*.12;b+=path(`M${x} ${y-size*.58}Q${x+dx*.5} ${y-size*.24} ${x+dx} ${y}l${dx*.22} ${size*.05}`,'none','#666666',size*.025);}
 b+=path(`M${x-size*.04} ${y-size*.1}Q${x-size*.025} ${y-size*.5} ${x-size*.09} ${y-size*.8}L${x+size*.025} ${y-size*.82}Q${x+size*.02} ${y-size*.35} ${x+size*.04} ${y-size*.1}Z`,'url(#soil)','#555555',1.1);
 for(let i=0;i<17;i++){
  const a=r()*Math.PI*2,rad=r()*size*.24,cx=x+Math.cos(a)*rad,cy=y-size*.85+Math.sin(a)*rad*.7,rx=size*(.1+r()*.05),ry=size*(.075+r()*.04),id=`leaves-${serial++}`;
  b+=ellipse(cx,cy,rx,ry,'url(#soil)','#727272',.7)+`<defs><clipPath id="${id}">${ellipse(cx,cy,rx,ry,'white','none',0)}</clipPath></defs><g clip-path="url(#${id})">`;
  for(let j=0;j<36;j++){const lx=cx+(r()-.5)*rx*2,ly=cy+(r()-.5)*ry*2,len=2+r()*size*.025;b+=path(`M${f(lx)} ${f(ly)}q${f(len*.5)} ${f(-len)} ${f(len)} 0q${f(-len*.45)} ${f(len*.35)} ${f(-len)} 0`,j%3?'#b5b5b5':'#606060','none',0,`opacity="${.3+r()*.5}"`);}
  b+='</g>';
 }
 return b;
}
export const wrap=(p:Plate)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${p.width??1200}" height="${p.height??(p.square?1200:900)}" viewBox="0 0 ${p.width??1200} ${p.height??(p.square?1200:900)}">${defs}${gradients}${p.body}</svg>`;
export async function render(p:Plate){
 const name=p.id==='cover'?p.slug:`${p.slug}-${p.id}`,w=p.width??1200,h=p.height??(p.square?1200:900);let s=wrap(p);
 assert(!/<text\b/.test(s));
 for(const dir of ['raw','svg','review'])mkdirSync(`${ROOT}/${dir}`,{recursive:true});
 writeFileSync(`${ROOT}/svg/${name}.svg`,s);
 for(const m of s.matchAll(/<pattern id="(hatch|cross)"[^>]*>([\s\S]*?)<\/pattern>/g)){
  const tile=await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120">${m[2]}</svg>`)).png().toBuffer();
  s=s.replace(m[0],`<pattern id="${m[1]}" width="120" height="120" patternUnits="userSpaceOnUse"><image href="data:image/png;base64,${tile.toString('base64')}" width="120" height="120"/></pattern>`);
 }
 const png=await sharp(Buffer.from(s)).png().toBuffer();writeFileSync(`${ROOT}/raw/${name}.png`,png);
 await sharp(Buffer.from(s)).resize(w*2,h*2).png().toFile(`${ROOT}/review/${name}-2x.png`);
 const sizes:Record<string,number>={};
 for(const v of p.square?[{suffix:'',width:800,budget:90000},{suffix:'@2x',width:1600,budget:260000}]:[{suffix:'',width:w,budget:120000}]){
  const raster=await sharp(png).resize(v.width,p.square?v.width:h).png().toBuffer(),out=await exactGrey(raster,v.budget);
  const file=`public/illustrations/${p.square?'':'figures/'}${name}${v.suffix}.webp`;writeFileSync(file,out.bytes);sizes[v.suffix||'1x']=out.bytes.length;
 }
 console.log(name,sizes);return {name,sizes};
}
