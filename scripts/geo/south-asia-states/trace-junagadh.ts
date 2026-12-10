/** PD 1879 Bombay Gazette map, approximate 1947 mainland proxy. */
import {resolve} from 'node:path';
import sharp from 'sharp';
import {readImage,fillUnknown,majority,vectorise} from '../lib/raster';
import {candidates,evaluate} from '../lib/fit';
import {multiPolygonFeature,mapshaper,toFc,writeJson} from '../lib/common';
import {ringIssues} from '../lib/rings';
import type {ControlPoint} from '../lib/manifest';
const dir=resolve(import.meta.dirname),raw=resolve(dir,'raw'),work=resolve(dir,'work');
const cp=(lng:number,lat:number,x:number,y:number):ControlPoint=>({name:`${lng}E ${lat}N graticule`,lnglat:[lng,lat],svg:[x,y]});
const points=[cp(70,21.75,149,105),cp(70.5,21.75,384,105),cp(71,21.75,622,105),cp(71.5,21.75,863,105),cp(70,21.5,149,237),cp(70.5,21.5,384,237),cp(71,21.5,622,237),cp(71.5,21.5,863,237),cp(70,21,149,499),cp(70.5,21,384,499),cp(71,21,622,499),cp(71.5,21,863,499)];
const fits=candidates('auto',points).map(c=>evaluate(c.proj,c.kind,points)).sort((a,b)=>a.report.looRmsKm-b.report.looRmsKm);
const {model,report}=fits[0]!;writeJson(resolve(work,'junagadh-1879-fit.json'),report,true);
process.stdout.write(`fit ${report.rmsKm}/${report.maxKm}, LOO ${report.looRmsKm}/${report.looMaxKm} km\n`);
if(report.maxKm>60||report.looMaxKm>60)throw new Error('Registration exceeds60km');
const img=await readImage(resolve(raw,'junagadh-geographicus-1879.jpg'));
const grid=new Int16Array(img.width*img.height).fill(-1);
for(let p=0;p<grid.length;p++){
 const r=img.data[p*4]!,g=img.data[p*4+1]!,b=img.data[p*4+2]!;
 if(r+g+b>410 && r-g<19 && g-b>24)grid[p]=0;
 else if(r+g+b>440 && r-g>24)grid[p]=1;
}
fillUnknown(grid,img.width,img.height);
let smooth=majority(grid,img.width,img.height,2);
const radius=4;
const morph=(a:Int16Array,dilate:boolean)=>{const out=new Int16Array(a);for(let y=radius;y<img.height-radius;y++)for(let x=radius;x<img.width-radius;x++){let native=!dilate;scan:for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++)if(dx*dx+dy*dy<=radius*radius){const hit=a[(y+dy)*img.width+x+dx]===0;if(dilate&&hit){native=true;break scan;}if(!dilate&&!hit){native=false;break scan;}}out[y*img.width+x]=native?0:1;}return out;};
smooth=morph(morph(smooth,true),false);
const outside=new Uint8Array(grid.length),queue=[0];
while(queue.length){const p=queue.pop()!;if(outside[p]||smooth[p]===0)continue;outside[p]=1;const x=p%img.width,y=Math.floor(p/img.width);for(const q of[x?p-1:-1,x<img.width-1?p+1:-1,y?p-img.width:-1,y<img.height-1?p+img.width:-1])if(q>=0&&!outside[q])queue.push(q);}
for(let p=0;p<grid.length;p++)if(!outside[p])smooth[p]=0;
const selected=new Int16Array(grid.length).fill(1),seen=new Uint8Array(grid.length),todo=[400*img.width+500];
while(todo.length){const p=todo.pop()!;if(seen[p])continue;seen[p]=1;if(smooth[p]!==0)continue;selected[p]=0;const x=p%img.width,y=Math.floor(p/img.width);for(const q of[x?p-1:-1,x<img.width-1?p+1:-1,y?p-img.width:-1,y<img.height-1?p+img.width:-1])if(q>=0&&!seen[q])todo.push(q);}
const png=Buffer.alloc(img.width*img.height*4);
for(let p=0;p<grid.length;p++){png[p*4]=selected[p]===0?220:img.data[p*4]!;png[p*4+1]=selected[p]===0?80:img.data[p*4+1]!;png[p*4+2]=selected[p]===0?60:img.data[p*4+2]!;png[p*4+3]=255;}
await sharp(png,{raw:{width:img.width,height:img.height,channels:4}}).png().toFile(resolve(raw,'junagadh-selected-preview.png'));
const polys=await vectorise(selected,img.width,img.height,0,8);
if(!polys.length)throw new Error('No closed Junagadh main component available from colour boundary');
const mapped=polys.map(poly=>poly.map(r=>r.map(([x=0,y=0])=>model.toLngLat(x,y))));
process.stdout.write(`${JSON.stringify(ringIssues(mapped))}\n`);
const cleaned=await mapshaper('-i in.json -clean',{in:toFc([multiPolygonFeature(mapped,{holder:'junagadh',certainty:'approximate',src:'S907',method:'1879 printed map boundary; 68-year proxy, mainland component only'})])});
writeJson(resolve(work,'junagadh-1947.geojson'),cleaned);
