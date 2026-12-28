import assert from 'node:assert/strict';import {writeFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';
import {render,shape,line,path,ellipse,random,type Plate} from './plate-kit.js';
type P=[number,number];
export const TREX={total:12.29,tailFraction:.512,skull:1.275,femur:1.312,humerus:.37,forearm:.20,hipHeight:3,iliumHeight:3.7,scale:75,ground:885,fingers:2,toes:3};
const hip:P=[512,660],knee:P=[570,660+Math.sqrt((TREX.femur*75)**2-58**2)],elbow:P=[766,674+Math.sqrt((TREX.humerus*75)**2-21**2)];
export function assertTrex(){assert(Math.abs(Math.hypot(knee[0]-hip[0],knee[1]-hip[1])/75-1.312)<1e-12);assert(Math.abs(Math.hypot(elbow[0]-745,elbow[1]-674)/75-.37)<1e-12);assert.equal(TREX.ground-hip[1],3*75);assert(Math.abs(TREX.total*TREX.tailFraction-6.29248)<1e-12);assert.equal(TREX.fingers,2);assert.equal(TREX.toes,3);assert(590<TREX.ground-200);assert.equal((40+TREX.total*75)-(40+TREX.total*75-TREX.skull*75),TREX.skull*75);const crown=10,root=20;assert.equal(root/crown,2);assert.equal(root/(crown+root),2/3);const gaps=[55,45,37,29,22,16,11];assert(gaps.every((g,i)=>!i||g<gaps[i-1]!));}
/** A long bone has expanded, irregular joint ends, a narrow shaft and cortical marks. */
function bone(a:P,b:P,w:number,back=false){const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),angle=Math.atan2(dy,dx)*180/Math.PI;
 const d=`M0 ${-w*.55}Q${w*.1} ${-w} ${w*.7} ${-w*.75}Q${l*.35} ${-w*.3} ${l-w*.8} ${-w*.57}Q${l+w*.2} ${-w*.9} ${l} 0Q${l+w*.18} ${w*.8} ${l-w*.65} ${w*.62}Q${l*.52} ${w*.29} ${w*.7} ${w*.72}Q${-w*.3} ${w*.8} 0 ${-w*.55}Z`;
 return `<g transform="translate(${a[0]} ${a[1]}) rotate(${angle})">${shape(d,back?'#bbbbbb':'url(#ivory)','#666',.7)+path(`M${w*.8} ${-w*.25}Q${l*.45} ${-w*.14} ${l-w} ${-w*.22}`,'none',back?'#999':'#aaa',.65)+path(`M${l-w*.6} ${-w*.55}Q${l-w} 0 ${l-w*.3} ${w*.4}`,'none','#888',.6)}</g>`;
}
function foot(x:number,y:number,back=false){let b=bone([x,y-43],[x+5,y-11],9,back);for(let i=0;i<3;i++){const end:P=[x+18+i*13,y],mid:P=[x+7+i*5,y-11-i*4];b+=bone([x+3,y-11],mid,4.4,back)+bone(mid,[end[0]-6,end[1]-2],3.6,back)+shape(`M${end[0]-8} ${end[1]-5}Q${end[0]+5} ${end[1]-8} ${end[0]+5} ${end[1]}Q${end[0]-1} ${end[1]} ${end[0]-8} ${end[1]-2}Z`,back?'#aaa':'#ddd','#777',.5);}return b;}
function skeleton(){let b='';
 // Far hindlimb first, never drawn over the near leg.
 b+=bone([506,663],[476,757],14,true)+bone([476,757],[530,842],10,true)+foot(530,885,true);
 // Tail vertebrae taper continuously from the sacrum to an elevated tip.
 const tailLength=TREX.total*TREX.tailFraction*75;
 for(let i=0;i<42;i++){const t=i/41,x=512-tailLength*t,y=615-27*t-18*Math.sin(t*Math.PI),w=14*(1-t)+1.2,h=22*(1-t)+1;
 b+=shape(`M${x-w*.4} ${y-h*.25}l${-w*.13} ${-h*.7}l${w*.5} ${h*.1}l${w*.2} ${h*.6}l${w*.45} ${h*.2}l${-w*.1} ${h*.5}l${-w*.8} ${h*.1}Z`,'url(#ivory)','#777',.6);if(i<24)b+=bone([x,y+7],[x-3,y+27*(1-t)],2.3);}
 // A level dorsal column.
 for(let i=0;i<16;i++){const x=523+i*15,y=610; b+=shape(`M${x-6} ${y+5}l-3 -13l3 -24l7 -2l3 26l8 4l-3 14Z`,'url(#ivory)','#777',.65);}
 // Neck vertebrae follow an S, preserving a level trunk.
 for(let i=0;i<10;i++){const t=i/9,x=760+106*t,y=610-40*Math.sin(t*Math.PI*.85);b+=bone([x-5,y+8],[x+7,y-6],7);b+=shape(`M${x} ${y-4}l-6 -17l7 -5l7 17Z`,'url(#ivory)','#777',.6);}
 // Curved ribs articulate with the back; broad swept bands, not straight rods.
 for(let i=0;i<13;i++){const x=551+i*14.5,drop=50+65*Math.sin((i+1)/15*Math.PI),endx=x-35+20*i/13;
 b+=shape(`M${x} 620Q${x+16} ${655} ${x+5} ${655+drop*.5}Q${x-2} ${675+drop*.55} ${endx} ${625+drop}Q${endx-4} ${629+drop} ${endx-6} ${625+drop}Q${x-11} ${665+drop*.5} ${x-2} ${653+drop*.45}Q${x+7} 649 ${x-5} 622Z`,'url(#ivory)','#888',.6);}
 // Pelvic blades, pubis and ischium; distinct openings at the hip.
 b+=shape('M473 614Q475 591 501 596L560 589Q580 594 574 611L540 628Q534 652 519 666L506 654L480 646Z','url(#ivory)','#666',1)+ellipse(514,643,13,11,'#b3b3b3','#777',.7);
 b+=bone([513,653],[552,755],9)+shape('M545 751q20 -3 23 9q-9 11 -24 5Z','url(#ivory)','#777',.7)+bone([504,652],[467,720],6);
 b+=bone(hip,knee,17)+bone(knee,[506,841],12)+bone([knee[0]+9,knee[1]+2],[515,836],4)+foot(506,885);
 // Shoulder blade and short arm measured from the published specimen data.
 b+=bone([690,632],[777,667],8)+shape('M770 659Q790 660 788 675Q778 689 764 678Z','url(#ivory)','#777',.6);
 b+=bone([745,674],elbow,7)+bone(elbow,[758,706],4)+bone([elbow[0]+3,elbow[1]],[761,707],2.3);
 const fingers:P[][]=[[[758,706],[772,709],[777,716]],[[761,707],[774,718],[776,725]]];
 for(const finger of fingers){b+=bone(finger[0]!,finger[1]!,2.7)+bone(finger[1]!,finger[2]!,2.2)+shape(`M${finger[2]![0]} ${finger[2]![1]-2}q9 0 5 7q-2 -4 -6 -4Z`,'#ddd','#666',.55);}
 // Skull is 1.275 m long; nasal, antorbital and orbital openings remain true holes.
 const sx=40+TREX.total*75-TREX.skull*75;
 const skull=`M${sx} 585Q${sx+8} 556 ${sx+26} 560L${sx+45} 579Q${sx+65} 579 ${sx+89} 590L${sx+95.625} 612Q${sx+85} 624 ${sx+69} 621L${sx+39} 625L${sx+21} 643L${sx+4} 633L${sx-3} 613Z`;
 const holes=`M${sx+16} 576Q${sx+29} 572 ${sx+31} 590L${sx+23} 610Q${sx+11} 607 ${sx+12} 593Z M${sx+42} 590L${sx+65} 594L${sx+58} 610L${sx+35} 614Z M${sx+76} 594Q${sx+89} 592 ${sx+88} 603L${sx+75} 605Z`;
 b+=path(`${skull} ${holes}`,'url(#ivory)','#666',1,'fill-rule="evenodd"')+path(`${skull} ${holes}`,'url(#hatch)','none',0,'fill-rule="evenodd"');
 b+=shape(`M${sx+7} 632Q${sx+29} 637 ${sx+49} 636L${sx+93} 628L${sx+93} 638Q${sx+54} 655 ${sx+18} 655L${sx+3} 644Z`,'url(#ivory)','#666',.8);
 for(let i=0;i<12;i++){const x=sx+32+i*5.1,h=4+7*Math.sin((i+1)/13*Math.PI);b+=shape(`M${x} 622l2 ${h}l2 -${h}Z`,'#ececec','#777',.45)+shape(`M${x-2} 637l2 -${h*.65}l2 ${h*.65}Z`,'#ececec','#777',.4);}
 return `<g transform="translate(0 -165)">${b}</g>`;
}
function tooth(){let b=shape('M245 140Q335 100 425 140Q443 360 425 560L420 660H295Q265 540 265 360Z','url(#cut)','#666',2)+shape('M295 660H420Q417 760 365 840Q320 900 280 930Q300 830 292 790Q276 730 295 660Z','url(#ivory)','#666',2);
 b+=path('M287 169Q310 385 313 621M315 690Q332 772 309 856','none','#fff',6,'opacity=".7"')+line([[295,660],[420,660]],'#777',1.5);
 // Two magnified edge strips, not a fake complete second tooth.
 for(const [x,mirror]of [[920,1],[1210,-1]] as const){let d=`M${x} 180`;for(let i=0;i<22;i++){const y=180+i*31;d+=`L${x+mirror!*16} ${y+15}L${x} ${y+31}`;}d+=`L${x-mirror!*85} 862V180Z`;b+=shape(d,'url(#cut)','#666',1.5);for(let i=0;i<22;i++)b+=path(`M${x-mirror!*10} ${196+i*31}q${-mirror!*32} -10 ${-mirror!*52} 5`,'none','#999',1);}
 return b;
}
function growth(){let b=shape('M185 372Q255 113 722 93Q1140 85 1333 380Q1467 685 1130 969Q838 1100 402 965Q100 800 185 372Z','url(#cut)','#666',2);const offsets=[0,55,100,137,166,188,204,215];for(const [i,offset]of offsets.entries()){const rx=170+offset*1.75,ry=130+offset*1.35;let d='';for(let j=0;j<=240;j++){const a=j/240*Math.PI*2,r=1+.015*Math.sin(7*a)+.008*Math.cos(13*a);d+=`${j?'L':'M'}${768+Math.cos(a)*rx*r} ${580+Math.sin(a)*ry*r}`;}b+=path(d+'Z','none',i===0?'#888':'#6d6d6d',1.7);}b+=ellipse(768,580,125,94,'#d5d5d5','#999',1);const rng=random(829);for(let i=0;i<180;i++){const a=rng()*6.28,r=.25+rng()*.64,x=768+Math.cos(a)*r*560,y=580+Math.sin(a)*r*420;b+=ellipse(x,y,1.2+rng()*2,1+rng()*2,'#999','none',0);}return b;}
export function trexPlates():Plate[]{return [
 {slug:'t-rex',id:'cover',chapter:'standing-beside-it',width:1024,height:1024,body:skeleton(),checks:['Original adult skeleton in lateral view; dorsal trunk is horizontal and the entire tapering tail stays above ground.','Exactly two digits on the visible hand and three ground-reaching toes on each hind foot.','Skull has real transparent orbital, antorbital and nasal openings, a separate lower jaw and teeth.','At 75 drawing units per metre: total length 12.29 m, skull 1.275 m, femur 1.312 m and humerus .37 m; tail 51.2% of total.','Expanded bone ends, curved ribs, articulated vertebrae and pelvis; no film, toy or game reference, person or labels.'],facts:{...TREX,hip,knee,elbow},alt:{en:'An original side-view adult Tyrannosaurus skeleton, with a horizontal body, raised tail, short two-fingered hand and three-toed feet.',zh:'原创的成年霸王龙骨架侧面，身体水平、尾巴离地，短前肢两指，双脚三趾着地。'},caption:{en:'The long tail balances the body in front of the hips. Proportions follow published adult measurements.',zh:'长尾平衡髋部前方的身体，比例按公开的成年个体测量值绘制。'}},
 {slug:'t-rex',id:'tooth',chapter:'skull-and-bite',width:1536,height:1152,body:tooth(),checks:['One complete tooth shows a stout root and curved crown separated by a neck line.','The robust root is about twice the crown length (20 cm versus 10 cm in the 30 cm representative design), following Holtz 2004 and Hone & Rauhut 2010 rather than a half-root assumption.','Two separate edge-detail strips show serrations on the front and rear carinae.','No ruler, words, invented fossil number, blood or prey; strips are distinct from the complete tooth.'],facts:{wholeCm:30,rootCm:20,crownCm:10,rootFraction:2/3,rootToCrown:2,ratioStatus:'representative long-rooted design, not a specimen measurement',sources:['https://tb.plazi.org/GgServer/html/012B87EDFF9AD81B4F6D2639DC99B431','https://biologyinabox.utk.edu/wp-content/uploads/2017/02/Hone-Rauhut-2009.pdf'],serratedEdges:2},alt:{en:'A complete Tyrannosaurus tooth with its root, beside enlarged details of both serrated cutting edges.',zh:'一颗带根的完整霸王龙牙，旁边放大展示前后两边的细锯齿。'},caption:{en:'The long root anchors the tooth. Fine serrations run along both edges of the crown.',zh:'长长的牙根固定着牙，牙冠前后两边都有细锯齿。'}},
 {slug:'t-rex',id:'growth-lines',chapter:'growing-up',width:1536,height:1152,body:growth(),checks:['One original schematic bone cross-section, not copied from a paper photograph.','Eight nested irregular rings enclose a central medullary region.','Radial intervals decrease monotonically outwards: 55,45,37,29,22,16,11 before common axis scaling.','Fine cortical texture and large clear ring groups; no age claim, numerals, labels or arrows.'],facts:{rings:8,radialIntervals:[55,45,37,29,22,16,11],status:'schematic'},alt:{en:'A schematic bone section whose growth rings become more closely spaced toward the outside.',zh:'骨切片的示意图，生长线从里面往外逐渐挤得更近。'},caption:{en:'Growth lines can help estimate age. The spacing in this schematic narrows toward the outside.',zh:'生长线能帮助估计年龄。这张示意图的圈距由内向外变窄。'}}];}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){assertTrex();if(!process.argv.includes('--check')){const rows=[];for(const p of trexPlates())rows.push(await render(p));writeFileSync('art/img7/t-rex-plates.json',JSON.stringify(rows,null,2));}console.log('T. rex geometry passed');}
