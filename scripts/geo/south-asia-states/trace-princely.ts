/** Public-domain atlas colour tracing; see PRINCELY-TRACE.md. */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { candidates, evaluate } from '../lib/fit';
import { absorbSmall, fillUnknown, majority, readImage, vectorise } from '../lib/raster';
import { mapshaper, multiPolygonFeature, pointInPolygon, toFc, writeJson } from '../lib/common';
import type { ControlPoint } from '../lib/manifest';

const dir = resolve(import.meta.dirname);
const raw = resolve(dir, 'raw');
const work = resolve(dir, 'work');
mkdirSync(work, { recursive: true });
const cp = (lng: number, lat: number, x: number, y: number): ControlPoint => ({ name: `${lng}E ${lat}N graticule`, lnglat: [lng, lat], svg: [x, y] });
const sources = [
  {
    id: '1857', file: 'Map_BEIC_1837-1857.jpg', crop: { left: 625, top: 0, width: 624, height: 929 },
    points: [cp(72,36,148,60),cp(80,36,309,64),cp(88,36,469,64),cp(72,32,140,161),cp(80,32,309,167),cp(88,32,469,167),cp(72,28,133,260),cp(80,28,307,268),cp(88,28,470,270),cp(72,24,126,360),cp(80,24,305,369),cp(88,24,470,372),cp(72,20,119,458),cp(80,20,303,469),cp(72,16,114,557),cp(80,16,302,569),cp(72,12,109,656),cp(80,12,301,669),cp(72,8,104,755),cp(80,8,300,769)],
    excludes: [[379,516,624,929],[446,126,586,205],[0,0,624,28],[0,0,22,929],[0,874,624,929]],
  },
  {
    id: '1937', file: 'British_Indian_Empire_1909_Imperial_Gazetteer_of_India.jpg', crop: undefined,
    points: [cp(64,36,201,72),cp(72,36,446,91),cp(80,36,694,96),cp(88,36,946,90),cp(64,32,184,223),cp(72,32,437,233),cp(80,32,696,245),cp(88,32,953,240),cp(64,28,166,374),cp(72,28,426,385),cp(80,28,697,398),cp(88,28,959,389),cp(64,24,148,522),cp(72,24,417,538),cp(80,24,697,549),cp(88,24,965,542),cp(64,20,131,672),cp(72,20,406,689),cp(80,20,697,700),cp(88,20,970,693),cp(64,16,115,824),cp(72,16,397,839),cp(80,16,698,852),cp(88,16,976,844),cp(64,12,99,975),cp(72,12,387,991),cp(80,12,698,1002),cp(88,12,982,994),cp(64,8,84,1126),cp(72,8,379,1140),cp(80,8,699,1153),cp(88,8,988,1145)],
    excludes: [[0,1038,381,1223],[1115,0,1498,180],[0,0,1498,39],[0,1172,1498,1223],[0,0,57,1223],[1430,0,1498,1223]],
  },
] as const;

for (const src of sources) {
  const input = resolve(raw, 'atlas-checks', src.file);
  const processed = resolve(raw, `princely-${src.id}.png`);
  let decode = sharp(input);
  if (src.crop) decode = decode.extract(src.crop);
  await decode.png().toFile(processed);
  const img = await readImage(processed);
  const fitted = candidates('auto', [...src.points]).map(c => evaluate(c.proj, c.kind, [...src.points])).sort((a,b) => a.report.looRmsKm - b.report.looRmsKm);
  const { model, report } = fitted[0]!;
  writeJson(resolve(work, `princely-${src.id}-fit.json`), report, true);
  process.stdout.write(`${src.id}: ${report.model}, fit RMS/max ${report.rmsKm.toFixed(2)}/${report.maxKm.toFixed(2)} km; LOO RMS/max ${report.looRmsKm.toFixed(2)}/${report.looMaxKm.toFixed(2)} km\n`);
  if (report.maxKm > 60 || report.looMaxKm > 60) throw new Error(`Unacceptable atlas georeferencing residual: ${src.id}`);
  // Trust only light, chromatically unambiguous fill pixels. Dark labels,
  // rivers and contour ink are unknown and inherit the nearest real fill.
  // In the faded 1857 sheet native yellow/green have a large G-B gap;
  // in 1909 pale native yellow differs from pink by its smaller R-G gap.
  const names = ['native','other'];
  const grid = new Int16Array(img.width*img.height).fill(-1);
  for (let p=0;p<grid.length;p++) {
    const r=img.data[p*4]!,g=img.data[p*4+1]!,b=img.data[p*4+2]!;
    if (src.id === '1857') {
      if (r>175 && g>155 && b>45 && g-b>64 && r-g<34) grid[p]=0;
      else if ((r+g+b>500 && (g-b<58 || r-g>35)) || (r+g+b>460 && r-g>40) || (g-r>4 && r+g+b>440)) grid[p]=1;
    } else {
      if (r>210 && g>185 && b>95 && g-b>37 && r-g<34) grid[p]=0;
      else if (r+g+b>540 && (r-g>35 || g-b<28 || g-r>1)) grid[p]=1;
    }
  }
  fillUnknown(grid,img.width,img.height);
  let smooth = majority(grid,img.width,img.height,names.length);
  // Close gaps no wider than four pixels, primarily pale centres of letters
  // and river ink. The atlas cannot support enclave detail at this scale.
  const morph = (input: Int16Array, dilation: boolean) => {
    const out=new Int16Array(input);
    for(let y=2;y<img.height-2;y++) for(let x=2;x<img.width-2;x++) {
      let value=dilation?1:0;
      scan: for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++) {
        if(dx*dx+dy*dy>4) continue;
        const v=input[(y+dy)*img.width+x+dx]!;
        if (dilation && v===0) {value=0;break scan;}
        if (!dilation && v!==0) {value=1;break scan;}
      }
      out[y*img.width+x]=value;
    }
    return out;
  };
  smooth=morph(morph(smooth,true),false);
  absorbSmall(smooth,img.width,img.height,k => k===0?70:90);
  // Closed white/ink holes belong to the surrounding fill; pink enclosed
  // British districts (notably Ajmer-Merwara) retain their original colour.
  const seen=new Uint8Array(smooth.length);
  for (let seed=0;seed<smooth.length;seed++) {
    if (seen[seed] || smooth[seed]!==1) continue;
    const todo=[seed], component:number[]=[];seen[seed]=1;
    let edge=false,sumRG=0,count=0;
    while(todo.length) {
      const p=todo.pop()!;component.push(p);const x=p%img.width,y=Math.floor(p/img.width);
      if(!x || !y || x===img.width-1 || y===img.height-1) edge=true;
      const r=img.data[p*4]!,g=img.data[p*4+1]!,b=img.data[p*4+2]!;
      if(r+g+b>480) {sumRG+=r-g;count++;}
      for (const q of [x?p-1:-1,x<img.width-1?p+1:-1,y?p-img.width:-1,y<img.height-1?p+img.width:-1]) if(q>=0 && !seen[q] && smooth[q]===1) {seen[q]=1;todo.push(q);}
    }
    if(!edge && count && sumRG/count<28) for (const p of component) smooth[p]=0;
  }
  for (const [x0,y0,x1,y1] of src.excludes) for (let y=y0;y<Math.min(img.height,y1);y++) for(let x=x0;x<Math.min(img.width,x1);x++) smooth[y*img.width+x] = names.indexOf('other');
  const png = Buffer.alloc(img.width*img.height*3);
  for (let p=0;p<smooth.length;p++) { const native=smooth[p] === names.indexOf('native');png[p*3]=native?220:240;png[p*3+1]=native?80:240;png[p*3+2]=native?60:240; }
  await sharp(png,{raw:{width:img.width,height:img.height,channels:3}}).png().toFile(resolve(raw,`princely-${src.id}-classes.png`));
  const polys = await vectorise(smooth,img.width,img.height,names.indexOf('native'),12);
  const mapped = polys.map(p=>p.map(r=>r.map(([x=0,y=0])=>model.toLngLat(x,y))));
  const fc = toFc([multiPolygonFeature(mapped,{class:'princely-states',src:src.id === '1857' ? 'PD Oxford University Press 1907, 1857 panel' : 'PD Imperial Gazetteer Atlas 1909 plate 20; proxy for 1937'})]);
  const clean = await mapshaper('-i in.json -clean', {in:fc});
  writeJson(resolve(work,`princely-${src.id}.geojson`),clean);
  const mysore = mapped.filter(p => pointInPolygon([76.6,13],p));
  if (mysore.length) writeJson(resolve(work,`princely-mysore-${src.id}.geojson`),toFc([multiPolygonFeature(mysore,{class:'mysore',method:'Connected atlas native-fill component containing 76.6E,13N'})]));
}
