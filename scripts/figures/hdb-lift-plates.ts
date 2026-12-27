import {pathToFileURL} from 'node:url';
import {assert,poly,surface,block,line,path,ellipse,type Point,type Plate,render} from './volume-img6-lib.js';
import {screw} from './graphite.js';
export const ROPES=6;
/** Add the sixth inner groove; the five accepted rope planes stay fixed. */
export const ROPE_OFFSETS=[0,5.5,11,16.5,22,25.5] as const;
export function hoistingRope(index:number){
 const d=ROPE_OFFSETS[index]!,nx=.17862,ny=-Math.sqrt(1-nx*nx),r1=52-d,r2=39-d;
 return {offset:d,carX:475+d,counterweightX:760-d,r1,r2,
  d:`M${475+d} 720V157 A${r1} ${r1} 0 0 1 ${527+r1*nx} ${157+r1*ny} L${721+r2*nx} ${179+r2*ny} A${r2} ${r2} 0 0 1 ${760-d} 179V320`};
}
export const LIFT_LAYOUT={landings:[460,730,1000],rails:[390,670,722,828],shaftTop:235,shaftBottom:1070,carCrosshead:720,counterweightCrosshead:320} as const;
// Measured outer bounds include the half-unit contour stroke. The car stays
// at its accepted height; shortening the buffer creates normal-running space.
export const OIL_BUFFER={top:1044,bottom:1070,carUnderside:1025.75,bodyTop:1052,bodyBottom:1066,bodyRadius:13,plungerRadius:4.5,capRadius:9,baseRadius:26} as const;
export const BUFFER_GAP=OIL_BUFFER.top-OIL_BUFFER.carUnderside;
export function oilBuffers(colour=false){
 const ink=colour?'#405967':'#555555',light=colour?'#e7fcff':'#eeeeee',mid=colour?'#72b5c7':'#b9b9b9',dark=colour?'#355360':'#686868';
 let b=`<defs><linearGradient id="oil-cylinder"><stop stop-color="${mid}"/><stop offset=".27" stop-color="${light}"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>`;
 for(const [name,x,scale] of [['car',532,1],['counterweight',777,.82]] as const){
  const r=OIL_BUFFER.bodyRadius*scale,pr=OIL_BUFFER.plungerRadius*scale,br=OIL_BUFFER.baseRadius*scale,cr=OIL_BUFFER.capRadius*scale;
  const capY=OIL_BUFFER.top+1,bodyY=OIL_BUFFER.bodyTop,baseY=OIL_BUFFER.bottom-3,bodyEnd=OIL_BUFFER.bodyBottom-1;
  // Round plate, plain oil cylinder, slender polished plunger and flat cap.
  // No helical texture or repeated horizontal bands on either cylinder.
  b+=`<g data-oil-buffer="${name}" stroke="${ink}" stroke-width="1">`;
  b+=`<path data-part="round-base" d="M${x-br} ${baseY}Q${x} ${baseY-4} ${x+br} ${baseY}V${baseY+1}Q${x} ${baseY+4} ${x-br} ${baseY+1}Z" fill="url(#oil-cylinder)"/>`;
  b+=ellipse(x,baseY,br,1.8,mid,ink,1);
  b+=`<path data-part="cylinder" d="M${x-r} ${bodyY}H${x+r}V${bodyEnd}Q${x} ${bodyEnd+3} ${x-r} ${bodyEnd}Z" fill="url(#oil-cylinder)"/>`;
  b+=ellipse(x,bodyY,r,1.8,mid,ink,1);
  b+=`<rect data-part="plunger" x="${x-pr}" y="${capY+1}" width="${pr*2}" height="${bodyY-capY}" fill="url(#oil-cylinder)"/>`;
  b+=`<path data-part="flat-cap" d="M${x-cr} ${capY}H${x+cr}V${capY+2}H${x-cr}Z" fill="${ink}"/>`;
  b+=ellipse(x,capY,cr,.5,ink,ink,1)+'</g>';
 }
 return b;
}
const bar=(x:number,y:number,w:number,h:number,tone='url(#metal)')=>surface(`M${x} ${y}h${w}v${h}h${-w}Z`,tone,'metal',x+y);
export function traction(){
 let b='';
 // Continuous shaft and three real landings; no drafting omissions.
 for(const x of [315,855])b+=bar(x,220,30,850,'url(#sand)');
 b+=bar(170,1070,735,34,'url(#soil)')+bar(290,205,620,28,'url(#sand)')+bar(290,90,620,18,'url(#sand)');
 b+=bar(290,90,20,115,'url(#sand)')+bar(890,90,20,115,'url(#sand)');
 for(const x of LIFT_LAYOUT.rails)b+=bar(x,235,10,830);
 // Landing doors are in a narrow building section beside the cut-open shaft.
 for(const y of LIFT_LAYOUT.landings){
  b+=bar(170,y,205,20,'url(#sand)')+bar(177,y-231,145,231,'url(#sand)');
  b+=bar(194,y-210,112,210,'url(#metal)')+line([[250,y-207],[250,y-3]],'#777777',2);
  b+=bar(180,y-231,140,14,'url(#rock)');
 }
 // Flat round motor behind the grooved drive wheel, bolted to its bed.
 b+=bar(414,201,186,16,'url(#rock)')+ellipse(506,157,76,63,'url(#rock)','#555555',2);
 for(let a=0;a<10;a++){const ang=a*Math.PI/5;b+=line([[506+Math.cos(ang)*50,157+Math.sin(ang)*44],[506+Math.cos(ang)*66,157+Math.sin(ang)*56]],'#595959',2);}
 b+=ellipse(527,157,52,52,'url(#metal)','#555555',2)+ellipse(527,157,32,32,'url(#rock)','#555555',1.2)+screw(527,157,9);
 // Six continuous 1:1 rope paths over both sheaves, in parallel planes.
 b+=ellipse(721,179,39,39,'url(#metal)','#555555',1.7)+ellipse(721,179,19,19,'url(#rock)','#555555',1)+screw(721,179,6);
 for(let i=0;i<ROPES;i++)b+=path(hoistingRope(i).d,'none','#444444',1.7,`data-hoisting-rope="${i+1}"`);
 // One car with its cabin doors visibly retracted to either side.
 b+=bar(395,713,275,20,'url(#rock)')+bar(405,733,18,273,'url(#rock)')+bar(645,733,18,273,'url(#rock)')+bar(395,1005,275,20,'url(#rock)');
 b+=bar(423,749,220,245,'url(#metal)')+bar(445,770,176,210,'url(#sand)');
 b+=block([[445,770],[465,787],[465,958],[445,980]],'url(#metal)','metal',12);
 b+=block([[621,770],[601,787],[601,958],[621,980]],'url(#metal)','metal',13);
 b+=block([[445,980],[465,958],[601,958],[621,980]],'url(#rock)','metal',14);
 b+=bar(425,767,20,215,'url(#metal)')+bar(621,767,20,215,'url(#metal)');
 b+=line([[467,900],[599,900]],'#777777',3)+bar(423,738,220,11,'url(#rock)');
 // Counterweight: one frame containing a stack, not a second car.
 b+=bar(725,316,105,13,'url(#metal)')+bar(725,329,10,185)+bar(820,329,10,185)+bar(725,514,105,13);
 for(let i=0;i<9;i++)b+=bar(737,333+i*19,80,16,'url(#rock)');
 // Oil buffers stand clear of both suspended objects in normal running.
 b+=oilBuffers();
 return b;
}
export const GEAR={flange:90,webDepth:75,webThickness:16,freeGap:32,lift:96,slope:1/3,freeTop:390,height:200};
export function gear(active:boolean,cx:number){
 const half=16,gap=active?0:GEAR.freeGap,top=GEAR.freeTop-(active?GEAR.lift:0),bottom=top+GEAR.height;let b='';
 // Rail top section: 90-wide flange; 75-deep by 16-wide web. Side face extruded down.
 const t:Point[]=[[-90,145],[90,145],[90,165],[16,165],[16,240],[-16,240],[-16,165],[-90,165]];
 const move=(ps:Point[]):Point[]=>ps.map(([x,y])=>[cx+x,y]);
 b+=bar(cx-90,165,180,540,'url(#metal)')+bar(cx-16,240,32,465,'url(#metal)');
 b+=block(move(t),'#d6d6d6','rock',25)+path(poly(move(t)),'url(#section45)','#555555',1.2);
 // Identical housing on both panels. Sloped cavity is narrower above.
 for(const side of [-1,1]){
  const p=(x:number,y:number):Point=>[cx+side*x,y];
  const inner=(y:number)=>116+(y-390)/3;
  const housing=[p(inner(260),260),p(220,260),p(220,650),p(inner(650),650)];
  b+=block(housing,'url(#metal)','rock',side+30)+path(poly(housing),'url(#section45)','#555555',1);
  const wedge=[p(half+gap,top),p(half+gap+68,top),p(half+gap+68+200/3,bottom),p(half+gap,bottom)];
  b+=block(wedge,'url(#rock)','metal',side+40)+line([p(half+gap+5,top+9),p(half+gap+5,bottom-9)],'#d5d5d5',2);
  b+=line([p(half+gap+20,bottom),p(half+gap+20,bottom+45),p(145,bottom+45)],'#777777',7)+ellipse(cx+side*145,bottom+45,10,10,'url(#metal)','#555555',1.3);
  for(const y of [288,622])b+=screw(cx+side*192,y,7);
 }
 return b;
}
const rack=(x:number,y:number,height:number,inward:1|-1,scale=1)=>{
 let b=bar(x,y,22*scale,height,'url(#metal)');for(let yy=y;yy<y+height-20*scale;yy+=27*scale)b+=block([[x+(inward===1?22:0)*scale,yy],[x+(inward===1?22:0)*scale+inward*19*scale,yy+9*scale],[x+(inward===1?22:0)*scale,yy+24*scale]],'url(#rock)','metal',yy);return b;
};
export function otis(){
 let b='';
 b+=bar(210,125,45,580,'url(#frontwood)')+bar(680,125,45,580,'url(#frontwood)')+bar(210,112,515,36,'url(#frontwood)');
 b+=rack(255,165,510,1)+rack(658,165,510,-1);
 // Empty wooden platform and suspended frame. Rope intact to the spring crown.
 b+=bar(286,655,343,30,'url(#frontwood)')+block([[286,655],[330,616],[671,616],[629,655]],'url(#topwood)','soil',70)+bar(302,361,18,278,'url(#frontwood)')+bar(613,361,18,278,'url(#frontwood)');
 for(let i=0;i<6;i++)b+=line([[330+i*55,617],[286+i*55,654]],'#777777',1);
 b+=ellipse(513,184,46,46,'url(#metal)','#555555',2)+ellipse(513,184,24,24,'url(#rock)','#555555',1.2)+screw(513,184,8);
 b+=path('M467 325V184A46 46 0 0 1 513 138H680','none','#555555',4);
 b+=path('M294 402Q464 305 632 402L629 412Q464 328 297 412Z','url(#metal)','#555555',1.6);
 b+=line([[467,325],[467,362]],'#555555',6)+bar(454,355,27,21,'url(#metal)');
 // Catches attached to spring ends, facing rack teeth, with small clearance at rest.
 b+=block([[299,400],[325,416],[321,441],[288,438],[285,429]],'url(#rock)','metal',80)+block([[628,400],[602,416],[606,441],[639,438],[642,429]],'url(#rock)','metal',81);
 b+=screw(310,422,6)+screw(617,422,6);
 // Separate local magnification: one catch explicitly engaged between teeth.
 b+=ellipse(930,454,153,153,'#f1f1f1','#777777',1.6)+rack(1010,337,234,-1,1.7);
 b+=block([[840,435],[925,435],[982,461],[993,472],[973,487],[924,474],[840,474]],'url(#metal)','metal',91)+screw(868,454,13);
 return b;
}
export function assertLift(){
 assert(BUFFER_GAP>=(OIL_BUFFER.bottom-OIL_BUFFER.top)/3,'car-to-buffer empty gap is at least one third of the full buffer height');
 assert(BUFFER_GAP*240/1200>=3,'gap geometry projects to at least three pixels at native pencil sticker size');
 assert(OIL_BUFFER.plungerRadius<OIL_BUFFER.bodyRadius&&OIL_BUFFER.capRadius<OIL_BUFFER.bodyRadius&&OIL_BUFFER.bodyRadius<OIL_BUFFER.baseRadius);
 assert.equal((oilBuffers().match(/data-oil-buffer=/g)??[]).length,2);
 assert.equal(ROPES,6);
 const ropes=Array.from({length:ROPES},(_,i)=>hoistingRope(i));
 assert.equal(new Set(ropes.map(r=>r.carX)).size,6);
 assert.equal(new Set(ropes.map(r=>r.counterweightX)).size,6);
 assert.equal((traction().match(/data-hoisting-rope=/g)??[]).length,6);
 for(let i=0;i<ropes.length;i++){
  const r=ropes[i]!;
  assert(r.d.startsWith(`M${r.carX} 720V157`)&&r.d.endsWith(`${r.counterweightX} 179V320`),'each rope joins both crossheads over both sheaves');
  assert(r.r2>0&&r.r1-r.r2===13);
  if(i){const gap=r.carX-ropes[i-1]!.carX;assert(gap>=3.5);assert.equal(ropes[i-1]!.counterweightX-r.counterweightX,gap);}
 }
 assert((3.5-1.7)*(1600/1200)>2,'separate ropes have >2 px clear gaps in the 2x cover');
 assert(ropes.at(-1)!.counterweightX-1.7/2>732,'innermost rope clears the counterweight guide rail');assert.equal(new Set(LIFT_LAYOUT.rails).size,4);
 assert.equal(LIFT_LAYOUT.landings.length,3);assert.equal(LIFT_LAYOUT.landings[1]-LIFT_LAYOUT.landings[0],270);assert.equal(LIFT_LAYOUT.landings[2]-LIFT_LAYOUT.landings[1],270);
 assert(LIFT_LAYOUT.counterweightCrosshead<LIFT_LAYOUT.carCrosshead);assert(LIFT_LAYOUT.shaftTop<LIFT_LAYOUT.counterweightCrosshead&&LIFT_LAYOUT.carCrosshead<LIFT_LAYOUT.shaftBottom);
 assert.equal(GEAR.freeGap-GEAR.lift*GEAR.slope,0);assert(GEAR.freeGap>0);
 assert.equal(GEAR.webDepth/GEAR.flange,75/90);assert.equal(GEAR.webThickness/GEAR.flange,16/90);
 for(const active of [false,true]){const top=GEAR.freeTop-(active?GEAR.lift:0),gap=active?0:32;assert(Math.abs(16+gap+68-(116+(top-390)/3))<1e-10);}
 assert(993>1010-19*1.7&&993<1010,'inset catch tip lies inside a tooth valley');
}
export function liftPlates():Plate[]{return [
 {slug:'hdb-lift',id:'cover',chapter:'whole-lift',square:true,body:traction(),subject:'A continuous generic traction lift cutaway with three landings, open car doors, one car, one counterweight, six ropes, two sheaves, four rails and two oil buffers clear of the suspended objects.',checks:['One car lower down, one stacked counterweight higher up; each has exactly two guide rails.','Six individually countable continuous ropes attach at car crosshead, pass round drive and deflector sheaves, and end at counterweight crosshead.','Flat round motor behind grooved drive sheave in roof machine room; exactly two oil buffers centered under suspended objects, each with a plain cylinder, thinner plunger, flat cap and round base; car gap 18.25 units exceeds one third of the 26-unit buffer height.','One continuous shaft and four continuous rails, three landings with blank lift doors, and open cabin doors; no break lines.','No people, floor numbers, button writing, display digits, brand, background buildings or ground shadow.'],facts:{cars:1,counterweights:1,ropes:6,sheaves:2,rails:4,buffers:2,bufferType:'oil',bufferHeight:OIL_BUFFER.bottom-OIL_BUFFER.top,carBufferGap:BUFFER_GAP,method:'code: connectivity takes precedence over suggested AI'},alt:{en:'A continuous lift shaft has three landings, an open cabin below, and a higher counterweight suspended from six ropes over two wheels. Two oil buffers stand in the pit, clear of the car and counterweight.',zh:'连续电梯井道中有三处层站、下方开门的轿厢，以及由六根绳绕过两只轮悬挂的高处对重。底坑中有两只油压缓冲器，与轿厢及对重留有空隙。'},caption:{en:'The car and counterweight hang from the same six steel ropes over a grooved wheel in the machine room. Neither touches its oil buffer during normal running.',zh:'轿厢和对重挂在同一组六根钢丝绳两端，绳绕过机房里带槽的轮子。正常运行时，两者都不接触底坑的油压缓冲器。'}},
 {slug:'hdb-lift',id:'otis-1854',chapter:'otis-to-every-floor',body:otis(),subject:'An empty 1850s-style wooden hoisting platform with intact rope, bow spring, paired catches and toothed guide posts; separate engaged-catch inset.',checks:['Two wooden guide posts each have an inward-facing vertical toothed rack; a pulley and intact rope are above the empty platform.','One bow spring spans above the platform; its ends join two catches facing their racks.','Main platform is static and empty; local circular inset shows a catch tip inserted between rack teeth.','Schematic mechanism informed by US31128A, not a claim to reproduce the 1854 exhibition apparatus exactly.','No people, cargo, severed rope, axe, audience, exhibition hall, text or date in image.'],facts:{posts:2,racks:2,springs:1,platforms:1,inset:'engaged catch',source:'https://patents.google.com/patent/US31128A/en'},alt:{en:'A wooden lifting platform hangs under an intact rope. A bowed spring joins catches beside two toothed posts; an inset shows one catch engaging.',zh:'木制平台由完好的吊绳悬挂。弓形板簧连接两侧齿条旁的卡爪，圆形局部图显示卡爪咬入齿间。'},caption:{en:'A schematic of the safety idea Otis demonstrated in 1854: a spring can push catches into teeth on the guide posts.',zh:'奥的斯 1854 年演示的安全原理示意：弹簧可将卡爪推进导柱的齿间。'}},
 {slug:'hdb-lift',id:'safety-gear',chapter:'stopping-safely',body:gear(false,300)+gear(true,900),subject:'Two matching cutaway safety-gear assemblies around T rails: free left, raised inward wedges gripping right.',checks:['Both rails have the same T cap: flange:depth:web thickness=90:75:16, as the illustrative proportions specified in §3.2 #31.','Housing ramps taper upward; both wedges are raised 96 units and move 32 units inward in the right panel.','Left wedge-to-web clearance is 32 units per side; right clearance is exactly zero.','Two panels share the same housing, rail, scale and wedge shape; only wedge and attached pull-rod positions differ.','Cut metal uses 45° section hatching; no arrows, movement lines, sparks, numerals or text.'],facts:GEAR,alt:{en:'Matching cutaways of safety gear show lowered wedges clear of the T rail on the left and raised wedges gripping it on the right.',zh:'两幅相同安全钳剖面：左侧楔块较低，与 T 形导轨留有间隙；右侧楔块上提后贴紧导轨。'},caption:{en:'Safety gear on its guide rail: free (left) and gripping (right) after the wedges are pulled up.',zh:'导轨上的安全钳：左边是松开的，右边是楔块被提起后夹紧导轨。'}}
 ];}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){assertLift();if(!process.argv.includes('--check'))for(const p of liftPlates())await render(p);console.log('lift assertions passed');}
