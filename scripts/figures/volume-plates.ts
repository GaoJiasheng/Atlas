import {pathToFileURL} from 'node:url';
import {assert,block,poly,surface,line,path,type Point,type Plate,render} from './volume-img6-lib.js';
export const CAMERA={x:[Math.sqrt(3)/2,.5],y:[-Math.sqrt(3)/2,.5],z:[0,-1]} as const;
export const project=(x:number,y:number,z:number,u:number,ox:number,oy:number):Point=>[ox+(x-y)*u*Math.sqrt(3)/2,oy+(x+y)*u*.5-z*u];
const face=(ps:Point[],tone:string,seed:number)=>surface(poly(ps),`url(#${tone}wood)`,'wood',seed);
export const CUBE_LAYERS={width:1000,height:1800,unit:120,originX:448,originY:[170,740,1310],drawOrder:[2,1,0]} as const;
export function cubeLayers(){
 return CUBE_LAYERS.drawOrder.map(i=>`<g data-layer="${i}" data-depth="${2-i}">${cuboid(4,3,1,CUBE_LAYERS.unit,CUBE_LAYERS.originX,CUBE_LAYERS.originY[i],1+i*300)}</g>`).join('');
}
export function cuboid(l:number,b:number,h:number,u:number,ox:number,oy:number,seed=1){
 const p=(x:number,y:number,z:number)=>project(x,y,z,u,ox,oy);let out='';
 // Only exposed faces: independent exact unit squares share every seam.
 for(let z=0;z<h;z++)for(let x=0;x<l;x++)out+=face([p(x,b,z+1),p(x+1,b,z+1),p(x+1,b,z),p(x,b,z)],'front',seed+x+z*17);
 for(let z=0;z<h;z++)for(let y=0;y<b;y++)out+=face([p(l,y,z+1),p(l,y+1,z+1),p(l,y+1,z),p(l,y,z)],'side',seed+50+y+z*17);
 for(let x=0;x<l;x++)for(let y=0;y<b;y++)out+=face([p(x,y,h),p(x+1,y,h),p(x+1,y+1,h),p(x,y+1,h)],'top',seed+100+x+y*17);
 // Tiny double contour gives the separate blocks a planed, bevelled edge.
 for(let x=0;x<l;x++)for(let y=0;y<b;y++){const a=p(x+.035,y+.035,h),c=p(x+.965,y+.035,h),d=p(x+.965,y+.965,h);out+=line([a,c,d],'#f2f2f2',1.3,'opacity=".8"');}
 return out;
}
export function tank(){
 const l=4,b=2.5,h=3,u=120,ox=522,oy=435,p=(x:number,y:number,z:number)=>project(x,y,z,u,ox,oy);
 const A=p(0,0,0),B=p(l,0,0),C=p(l,b,0),D=p(0,b,0),a=p(0,0,h),bb=p(l,0,h),c=p(l,b,h),d=p(0,b,h);
 const w=[p(0,0,h/2),p(l,0,h/2),p(l,b,h/2),p(0,b,h/2)];
 let out=block([a,bb,B,A],'#eeeeee','water',10)+block([a,d,D,A],'#e5e5e5','water',11);
 out+=block([w[0]!,w[1]!,B,A],'url(#water)','water',12)+block([w[0]!,w[3]!,D,A],'url(#water)','water',13);
 out+=block([w[1]!,w[2]!,C,B],'url(#water)','water',14)+block([w[3]!,w[2]!,C,D],'url(#water)','water',15);
 out+=block(w,'#dedede','water',16);
 out+=path(poly([bb,c,C,B]),'#f9f9f9','#666666',1.5,'fill-opacity=".06"')+path(poly([d,c,C,D]),'#ffffff','#666666',1.5,'fill-opacity=".04"');
 for(const edge of [[a,bb,c,d,a],[a,A,D,d],[bb,B,C,c],[D,C]])out+=line(edge,'#666666',2.2);
 out+=line([...w,w[0]!],'#555555',2)+line([[d[0]+18,d[1]+22],[D[0]+18,D[1]-24]],'#ffffff',4,'opacity=".85"')+line([[c[0]-20,c[1]+22],[C[0]-20,C[1]-24]],'#ffffff',3,'opacity=".65"');
 return out;
}
export function assertVolume(){
 assert.equal(3*2*2,12);assert.equal(4*3*3,36);
 const axes=Object.values(CAMERA);for(const a of axes)assert(Math.abs(Math.hypot(...a)-1)<1e-12);
 const dirs=axes.map(a=>Math.atan2(a[1],a[0]));assert.equal(new Set(dirs).size,3);
 for(const u of [48,160])for(const axis of [[1,0,0],[0,1,0],[0,0,1]]){const p=project(axis[0]!,axis[1]!,axis[2]!,u,0,0);assert(Math.abs(Math.hypot(...p)-u)<1e-9);}
 const {originY:origins,unit:u,drawOrder,width,height}=CUBE_LAYERS;
 assert.equal(origins[1]-origins[0],origins[2]-origins[1]);
 assert.deepEqual(drawOrder,[2,1,0],'bottom layer must be drawn first; top last');
 const bounds=origins.map(oy=>{
  const faces:Point[][]=[];
  const p=(x:number,y:number,z:number)=>project(x,y,z,u,CUBE_LAYERS.originX,oy);
  for(let x=0;x<4;x++)for(let y=0;y<3;y++)faces.push([p(x,y,1),p(x+1,y,1),p(x+1,y+1,1),p(x,y+1,1)]);
  assert.equal(faces.length,12,'all twelve top faces exist in every layer');
  for(let x=0;x<4;x++)faces.push([p(x,3,1),p(x+1,3,1),p(x+1,3,0),p(x,3,0)]);
  for(let y=0;y<3;y++)faces.push([p(4,y,1),p(4,y+1,1),p(4,y+1,0),p(4,y,0)]);
  return {minY:Math.min(...faces.flat().map(p=>p[1])),maxY:Math.max(...faces.flat().map(p=>p[1]))};
 });
 for(let upper=0;upper<3;upper++)for(let lower=upper+1;lower<3;lower++){
  assert(bounds[upper]!.maxY+29<bounds[lower]!.minY,'no lower-layer face covers any upper-layer face, including full front faces');
  assert(drawOrder.indexOf(lower as 0|1|2)<drawOrder.indexOf(upper as 0|1|2));
 }
 assert(7*u*Math.sqrt(3)/2>=width*.6,'layers fill the portrait frame width');
 assert(bounds[0]!.minY>0&&bounds[2]!.maxY<height,'all layers retain clear margins');
 for(const x of [0,4])for(const y of [0,2.5]){const z=[0,1.5,3].map(v=>project(x,y,v,120,522,435)[1]);assert.equal((z[0]!-z[1]!)/(z[0]!-z[2]!),.5);}
}
export function volumePlates():Plate[]{return [
 {slug:'volume',id:'cover',chapter:'cover',square:true,body:cuboid(3,2,2,180,522,655),subject:'Twelve equal wooden cubes in an exact 3 by 2 by 2 isometric cuboid.',checks:['Exactly 12 cubes; top 3×2, front 3×2, right 2×2 exposed squares.','True isometric projection: all three unit axes have equal projected lengths; each family of edges is exactly parallel.','Every exposed face is a translated congruent unit rhombus; no perspective scaling or scattered blocks.','Planed wood grain, shaded solid faces, fine graphite contours; no text, arrows, hands, table or ground shadow.'],facts:{dimensions:[3,2,2],count:12,projection:CAMERA},alt:{en:'Twelve wooden cubes form a cuboid three long, two wide and two high.',zh:'12 个木制单位立方体拼成长 3、宽 2、高 2 的长方体。'},caption:{en:'Twelve unit cubes make a cuboid 3 long, 2 wide and 2 high.',zh:'12 个单位立方体拼成长 3、宽 2、高 2 的长方体。'}},
 {slug:'volume',id:'cube-layers',chapter:'cuboid-volume',width:CUBE_LAYERS.width,height:CUBE_LAYERS.height,body:cubeLayers(),subject:'Three vertically aligned, fully separated isometric layers, each exactly four by three unit cubes.',checks:['Exactly three layers, each with twelve unobscured top squares in a 4×3 grid, giving 36 cubes in total.','Bottom layer is drawn first, middle second, top last; no lower-layer face covers an upper-layer face.','All top, front and right faces of every layer are fully visible, with 30-unit screen gaps and equal 450-unit physical vertical gaps.','Layers share x/y coordinates and one true isometric camera; vertical translations are exactly 570 units.','Shaded wooden solids fill a portrait frame; no arrows, text, numerals, hands or loose cubes.'],facts:{layers:3,perLayer:12,total:36,...CUBE_LAYERS,physicalGap:450,screenGap:30,allTwelveTopFacesVisible:true,wholeFrontFacesVisible:true},alt:{en:'Three aligned layers are separated vertically. Each layer has a fully visible grid four cubes long and three cubes wide, with its front and right faces unobscured.',zh:'三层方块上下拉开并对齐，每层长 4 块、宽 3 块，12 个顶面及完整的前面和右面均清晰可见。'},caption:{en:'Three equal layers of 12 cubes each.',zh:'三层，每层 12 块。'}},
 {slug:'volume',id:'half-full-tank',chapter:'water-in-a-tank',body:tank(),subject:'One open rectangular glass tank containing an exact half-height cuboid of still water.',checks:['Water height is exactly 1.5 of a 3-unit tank on all four vertical walls, with a planar horizontal top.','Every edge is projected with the same parallel isometric camera; water and tank share footprint.','Single open top; no lid, fish, bubbles, plants, graduations or rack.','Glass has clean double edges and highlights; the water cuboid is distinct in both paper and cinema.'],facts:{tank:[4,2.5,3],waterHeight:1.5,fillRatio:.5,projection:CAMERA},alt:{en:'An open glass tank is exactly half full; its flat water surface is parallel to the tank base.',zh:'开口玻璃水箱正好装了一半水，平坦水面与箱底平行。'},caption:{en:'The water in the tank is itself a cuboid.',zh:'水箱里的水本身就是一个长方体。'}}
 ];}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){assertVolume();if(!process.argv.includes('--check'))for(const p of volumePlates())await render(p);console.log('volume assertions passed');}
