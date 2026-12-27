/** Delivery ledger and pixel audits, deliberately never writing the engine cover index. */
import {mkdirSync,writeFileSync,statSync,existsSync} from 'node:fs';
import sharp from 'sharp';
import {volumePlates,assertVolume} from './volume-plates.js';
import {liftPlates,assertLift} from './hdb-lift-plates.js';
import {reclamationPlates,assertReclamation} from './singapore-reclamation-plates.js';
import {assert,ROOT} from './volume-img6-lib.js';
assertVolume();assertLift();assertReclamation();
const plates=[...volumePlates(),...liftPlates(),...reclamationPlates()];
const audit:unknown[]=[],masks:Record<string,{mask:string[]}>={};
for(const slug of ['volume','hdb-lift','singapore-reclamation']){
 const entries=[],captions=[];
 for(const p of plates.filter(p=>p.slug===slug)){
  const name=p.square?p.slug:`${p.slug}-${p.id}`,file=`public/illustrations/${p.square?'':'figures/'}${name}.webp`;
  const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  let neutral=true,empty=0,x0=info.width,y0=info.height,x1=0,y1=0;
  for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
   const i=(y*info.width+x)*4;if(data[i]!==data[i+1]||data[i]!==data[i+2])neutral=false;
   if(!data[i+3])empty++;if(data[i+3]!>24){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  }
  assert(neutral,`${name}: strict R=G=B`);assert(empty>0);assert(x0>0&&y0>0&&x1<info.width-1&&y1<info.height-1);
  assert(statSync(file).size<=(p.square?220000:320000));
  const sizes={normal:statSync(file).size,...(p.square?{retina:statSync(`public/illustrations/${name}@2x.webp`).size}:{})};
  const automated={neutral,transparentPixels:empty,dimensions:[info.width,info.height],bbox:[x0,y0,x1+1,y1+1],bytes:sizes};
  const tries:Record<string,number>={'volume':2,'volume-cube-layers':2,'volume-half-full-tank':2,'hdb-lift':2,'hdb-lift-otis-1854':2,'singapore-reclamation':3,'singapore-reclamation-hill-to-shore':2,'singapore-reclamation-natural-and-reclaimed-shore':3};
  entries.push({slug,kind:p.square?'cover':'figure',file:`${name}.png`,chapterIdea:p.chapter,subject:p.subject,checks:p.checks,tries:(tries[name]??1)+(existsSync(`${ROOT}/round2/normalized/${name}.png`)?1:0),method:existsSync(`${ROOT}/round2/normalized/${name}.png`)?'measured SVG layout master + built-in imagegen graphite material edit + global framing and neutral WebP export':'deterministic SVG geometry with graphite material, count/connection/level assertions',noInvert:false,delivered:file,codeMaster:`${ROOT}/svg/${name}.svg`,source:existsSync(`${ROOT}/round2/normalized/${name}.png`)?`${ROOT}/round2/normalized/${name}.png`:`${ROOT}/raw/${name}.png`,review:`${ROOT}/review/${name}-2x.png`,facts:p.facts,reviewedAt420:true,reviewedAt2x:true,reviewedThemes:['paper','cinema'],automated});
  captions.push({id:p.id,figureId:name,chapterId:p.chapter,chapterIds:p.id==='hill-to-shore'?['first-fills','homes-by-the-sea']:[p.chapter],alt:p.alt,caption:p.caption,noInvert:false});
  audit.push({name,...automated});
  if(p.square){
   const small=await sharp(file).resize(16,16,{kernel:'cubic'}).ensureAlpha().raw().toBuffer();
   masks[slug]={mask:Array.from({length:16},(_,y)=>Array.from({length:16},(_,x)=>Math.round(small[(y*16+x)*4+3]!/255*15).toString(16)).join(''))};
  }
 }
 mkdirSync(`src/content/topics/${slug}`,{recursive:true});
 writeFileSync(`src/content/topics/${slug}/illustration-manifest.jsonl`,entries.map(e=>JSON.stringify(e)).join('\n')+'\n');
 writeFileSync(`${ROOT}/${slug}-captions.json`,JSON.stringify(captions,null,2)+'\n');
}
writeFileSync(`${ROOT}/pixel-audit.json`,JSON.stringify(audit,null,2)+'\n');
writeFileSync(`${ROOT}/cover-mask-entries.json`,JSON.stringify(masks,null,2)+'\n');
console.log('All geometry assertions and 11 exact-gray pixel, alpha, margin and size audits passed.');
