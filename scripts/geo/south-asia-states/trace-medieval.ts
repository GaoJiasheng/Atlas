/** Reproducible same-year PD Joppen 1398 colour tracing. */
import { resolve } from 'node:path';
import sharp from 'sharp';
import { candidates, evaluate } from '../lib/fit';
import { classify, fillUnknown, majority, absorbSmall, readImage, vectorise } from '../lib/raster';
import { mapshaper, multiPolygonFeature, toFc, writeJson } from '../lib/common';
import { ringIssues } from '../lib/rings';
import type { ControlPoint } from '../lib/manifest';
const dir=resolve(import.meta.dirname),raw=resolve(dir,'raw'),work=resolve(dir,'work');
const cp=(lng:number,lat:number,x:number,y:number):ControlPoint=>({name:`${lng}E ${lat}N graticule`,lnglat:[lng,lat],svg:[x,y]});
const points=[cp(70,35,209,216),cp(75,35,353,224),cp(80,35,497,225),cp(85,35,640,224),cp(70,30,197,385),cp(75,30,341,394),cp(80,30,497,397),cp(85,30,646,394),cp(70,25,183,562),cp(75,25,334,571),cp(80,25,497,574),cp(85,25,651,572),cp(70,20,169,731),cp(75,20,328,743),cp(80,20,497,748),cp(85,20,656,746),cp(70,15,156,905),cp(75,15,321,916),cp(80,15,496,922),cp(85,15,666,920),cp(70,10,143,1077),cp(75,10,318,1093),cp(80,10,495,1095)];
const fits=candidates('auto',points).map(c=>evaluate(c.proj,c.kind,points)).sort((a,b)=>a.report.looRmsKm-b.report.looRmsKm);
const {model,report}=fits[0]!;
writeJson(resolve(work,'medieval-1398-fit.json'),report,true);
process.stdout.write(`${JSON.stringify(report)}\n`);
if(report.maxKm>60 || report.looMaxKm>60) throw new Error('Georeferencing exceeds 60km');
const path=resolve(raw,'atlas-checks/preview-India_in_1398_Joppen.jpg');
const img=await readImage(path);
const palette={
  '#d8caab':'malwa','#ddcfae':'malwa','#dfcda3':'malwa','#e3cfa9':'malwa',
  '#b6b48b':'khandesh-sa','#b5b58d':'khandesh-sa','#b1b584':'khandesh-sa','#c1bf8e':'khandesh-sa','#bbc07d':'khandesh-sa','#a7a572':'khandesh-sa',
  '#c2b191':'other','#c9b893':'other','#bdb083':'other','#bcb6ae':'other','#bebdb0':'other','#bbc4b0':'other','#a59b8b':'other','#b4bfb0':'other',
};
const {grid,names}=classify(img,palette,22);
// Dark label and river ink are unclassified and inherit neighbouring fill.
for(let p=0;p<grid.length;p++) if(img.data[p*4]!+img.data[p*4+1]!+img.data[p*4+2]!<460) grid[p]=-1;
fillUnknown(grid,img.width,img.height);
const smooth=majority(grid,img.width,img.height,names.length);
absorbSmall(smooth,img.width,img.height,()=>15);
const outputs=[];
for(const [holder,seed] of [['malwa',[380,600]],['khandesh-sa',[300,716]]] as const) {
  // Close short print gaps in the colour band before retaining its component.
  const k0=names.indexOf(holder);
  const radius=holder==='khandesh-sa'?4:2;
  const morph=(a:Int16Array,dilate:boolean)=>{
    const out=new Int16Array(a);
    for(let y=radius;y<img.height-radius;y++) for(let x=radius;x<img.width-radius;x++) {
      let native=!dilate;
      scan:for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++)if(dx*dx+dy*dy<=radius*radius){const hit=a[(y+dy)*img.width+x+dx]===k0;if(dilate&&hit){native=true;break scan;}if(!dilate&&!hit){native=false;break scan;}}
      out[y*img.width+x]=native?k0:names.indexOf('other');
    }
    return out;
  };
  const ready=morph(morph(smooth,true),false);
  const k=names.indexOf(holder),selected=new Int16Array(grid.length).fill(1),seen=new Uint8Array(grid.length),todo=[seed[1]*img.width+seed[0]];
  while(todo.length) { const p=todo.pop()!;if(seen[p])continue;seen[p]=1;if(ready[p]!==k)continue;selected[p]=0;const x=p%img.width,y=Math.floor(p/img.width);for(const q of [x?p-1:-1,x<img.width-1?p+1:-1,y?p-img.width:-1,y<img.height-1?p+img.width:-1])if(q>=0&&!seen[q])todo.push(q); }
  // Any enclosed holes are lettering or relief inside this single polity.
  const outside=new Uint8Array(grid.length),queue=[0];
  while(queue.length){const p=queue.pop()!;if(outside[p]||selected[p]===0)continue;outside[p]=1;const x=p%img.width,y=Math.floor(p/img.width);for(const q of[x?p-1:-1,x<img.width-1?p+1:-1,y?p-img.width:-1,y<img.height-1?p+img.width:-1])if(q>=0&&!outside[q])queue.push(q);}
  for(let p=0;p<grid.length;p++)if(!outside[p])selected[p]=0;
  const png=Buffer.alloc(img.width*img.height*4);
  for(let p=0;p<grid.length;p++){png[p*4]=selected[p]===0?220:img.data[p*4]!;png[p*4+1]=selected[p]===0?80:img.data[p*4+1]!;png[p*4+2]=selected[p]===0?60:img.data[p*4+2]!;png[p*4+3]=255;}
  await sharp(png,{raw:{width:img.width,height:img.height,channels:4}}).png().toFile(resolve(raw,`medieval-${holder}-preview.png`));
  const polys=await vectorise(selected,img.width,img.height,0,8);
  if(!polys.length) throw new Error(`No colour component extracted for ${holder}`);
  const mapped=polys.map(poly=>poly.map(r=>r.map(([x=0,y=0])=>model.toLngLat(x,y))));
  const cleaned=await mapshaper('-i in.json -clean',{in:toFc([multiPolygonFeature(mapped,{holder,certainty:'approximate',src:'PD Charles Joppen 1907, India in1398'})])});
  writeJson(resolve(work,`medieval-${holder}-1398.geojson`),cleaned);outputs.push(...cleaned.features);
  process.stdout.write(`${holder}: ${JSON.stringify(ringIssues(mapped))}\n`);
}
writeJson(resolve(work,'medieval-1398.geojson'),toFc(outputs));
