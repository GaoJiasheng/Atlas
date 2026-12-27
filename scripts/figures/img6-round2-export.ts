/** Imagegen material renders over measured SVG masters. Only round-2 replacements. */
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import sharp from 'sharp';

const root='art/img6/round2';mkdirSync(`${root}/normalized`,{recursive:true});
const names=['singapore-reclamation','singapore-reclamation-hill-to-shore','singapore-reclamation-polder-section','singapore-reclamation-reclamation-fill','singapore-reclamation-natural-and-reclaimed-shore','hdb-lift','hdb-lift-otis-1854'];
const results=[];
for(const name of names){
 const input=name==='hdb-lift'?`${root}/hdb-lift-registered.png`:`${root}/generated/${name}.png`;if(!existsSync(input))continue;
 const square=['singapore-reclamation','hdb-lift'].includes(name),w=1600,h=square?1600:1200;
 // Global crop/scale only; relative geometric levels and scale remain shared.
 const source=await sharp(input).ensureAlpha().png().toBuffer();
 const {data,info}=await sharp(source).raw().toBuffer({resolveWithObject:true});
 let x0=info.width,y0=info.height,x1=0,y1=0;
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){const i=(y*info.width+x)*4;if(data[i+3]!>32){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}}
 const framed=await sharp(source).extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).resize(Math.round(w*.92),Math.round(h*.92),{fit:'inside'}).extend({top:Math.round(h*.04),bottom:Math.round(h*.04),left:Math.round(w*.04),right:Math.round(w*.04),background:{r:0,g:0,b:0,alpha:0}}).resize(w,h,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).greyscale().toColourspace('srgb').png().toBuffer();
 const normalized=name==='hdb-lift'?await sharp(source).resize(1600,1600).greyscale().toColourspace('srgb').png().toBuffer():framed;
 writeFileSync(`${root}/normalized/${name}.png`,normalized);
 writeFileSync(`art/img6/review/${name}-2x.png`,normalized);
 const files=[];
 for(const v of square?[{suffix:'',width:800,budget:90000},{suffix:'@2x',width:1600,budget:260000}]:[{suffix:'',width:1200,budget:120000}]){
  const sized=await sharp(normalized).resize(v.width,square?v.width:900).png().toBuffer();
  // Exact neutral 32-tone palette; retain fine material marks and soft alpha.
  const {data,info}=await sharp(sized).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  for(let i=0;i<data.length;i+=4){const g=data[i+3]?Math.min(255,Math.round((data[i]!+data[i+1]!+data[i+2]!)/3/8)*8):0;data[i]=data[i+1]=data[i+2]=g;data[i+3]=Math.min(255,Math.round(data[i+3]!/4)*4);}
  const encoded={bytes:await sharp(data,{raw:info}).webp({lossless:true,effort:3}).toBuffer(),step:8};const quality='lossless';
  const file=`public/illustrations/${square?'':'figures/'}${name}${v.suffix}.webp`;writeFileSync(file,encoded.bytes);files.push({file,bytes:encoded.bytes.length,quality,greyStep:encoded.step});
 }
 results.push({name,input,normalized:`${root}/normalized/${name}.png`,sourceBounds:[x0,y0,x1+1,y1+1],files});console.log(name,files);
}
writeFileSync(`${root}/exports.json`,JSON.stringify(results,null,2)+'\n');
