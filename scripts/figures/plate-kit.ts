/** Shared drawing helpers of the plates in *-plates.ts from round img7; masters go to art/img7 (not in git). */
import {mkdirSync,writeFileSync} from 'node:fs';
import sharp from 'sharp';
import {svg,etched,path,line,ellipse,random} from './graphite.js';
export {svg,etched,path,line,ellipse,random};
export type Plate={slug:string,id:string,chapter:string,width:number,height:number,body:string,checks:string[],facts:unknown,alt:{en:string,zh:string},caption:{en:string,zh:string},method?:string,noInvert?:boolean};
export const materialDefs=`<defs>
<linearGradient id="ivory" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fafafa"/><stop offset=".35" stop-color="#eeeeee"/><stop offset=".7" stop-color="#d6d6d6"/><stop offset="1" stop-color="#999999"/></linearGradient>
<linearGradient id="cut"><stop stop-color="#d0d0d0"/><stop offset=".6" stop-color="#ededed"/><stop offset="1" stop-color="#bababa"/></linearGradient>
<linearGradient id="ribbon" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#999999"/><stop offset=".12" stop-color="#eeeeee"/><stop offset=".36" stop-color="#cccccc"/><stop offset=".72" stop-color="#aaaaaa"/><stop offset=".9" stop-color="#dddddd"/><stop offset="1" stop-color="#777777"/></linearGradient>
<pattern id="fine" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#555" stroke-width=".45" opacity=".3"/></pattern>
</defs>`;
export const shape=(d:string,fill='url(#ivory)',ink='#555',w=1.5)=>etched(d,fill,ink,w);
export const rect=(x:number,y:number,w:number,h:number,fill='url(#ivory)',r=0)=>shape(`M${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h-r}Q${x+w} ${y+h} ${x+w-r} ${y+h}H${x+r}Q${x} ${y+h} ${x} ${y+h-r}V${y+r}Q${x} ${y} ${x+r} ${y}Z`,fill);
export async function render(p:Plate){
 const name=p.id==='cover'?p.slug:`${p.slug}-${p.id}`;
 const master=svg(p.body,p.width,p.height,materialDefs);
 writeFileSync(`art/img7/svg/${name}.svg`,master);
 const raw=await sharp(Buffer.from(master)).png().toBuffer();writeFileSync(`art/img7/raw/${name}.png`,raw);
 for(const v of p.id==='cover'?[{s:'',w:800,h:800,b:90*1024},{s:'@2x',w:1600,h:1600,b:260*1024}]:[{s:'',w:p.width,h:p.height,b:120000}]){
  const file=`public/illustrations/${p.id==='cover'?'':'figures/'}${name}${v.s}.webp`;
  mkdirSync('public/illustrations/figures',{recursive:true});let out=Buffer.alloc(0);
  for(const quality of [88,82,76,70,64,58,52,46]){out=await sharp(raw).resize(v.w,v.h).webp({quality,effort:6,alphaQuality:100}).toBuffer();if(out.length<=v.b)break;}
  if(out.length>v.b)throw Error(`${file} over budget: ${out.length}`);writeFileSync(file,out);console.log(file,out.length);
 }
 return {...p,body:undefined,name,source:`art/img7/raw/${name}.png`,codeMaster:`art/img7/svg/${name}.svg`,delivered:`public/illustrations/${p.id==='cover'?'':'figures/'}${name}.webp`,method:p.method??'deterministic SVG with graphite.ts material; geometry assertions'};
}
