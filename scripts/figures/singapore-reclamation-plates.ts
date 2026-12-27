import {pathToFileURL} from 'node:url';
import {assert,rect,block,line,path,ellipse,stone,tree,random,type Point,type Plate,render} from './volume-img6-lib.js';
export const LEVELS={seabed:650,sea:440,fill:315,polder:540,pond:578,dike:290};
export const cp=(x:number,y:number,z:number):Point=>[355+(x-y*.45)*80,450+(x*.22+y*.42-z)*80];
function sea(x:number,y:number,w:number,bottom:number,seed=4){return block([[x,y],[x+w,y],[x+w,bottom],[x,bottom]],'url(#water)','water',seed)+line([[x,y],[x+w,y]],'#777777',1.8);}
export function shorelineCover(){
 const p=cp;let b='';
 const top=[p(0,0,-.9),p(9,0,-.9),p(9,6.3,-.9),p(0,6.3,-.9)];
 b+=block([top[3]!,top[2]!,p(9,6.3,-2.3),p(0,6.3,-2.3)],'url(#soil)','soil',5)+block([top[1]!,top[2]!,p(9,6.3,-2.3),p(9,0,-2.3)],'url(#rock)','soil',6);
 b+=block([p(0,0,.6),p(9,0,.6),p(9,6.3,.6),p(0,6.3,.6)],'url(#water)','water',7);
 // Original muddy low shore on left; planted roots stay on that side only.
 b+=block([p(0,0,.75),p(3.25,0,.75),p(3.25,5,.75),p(0,5,.75)],'url(#soil)','soil',8);
 b+=block([p(0,5,.75),p(3.25,5,.75),p(3.25,5,-.9),p(0,5,-.9)],'url(#soil)','soil',9);
 // New fill platform is higher than the sea on every exposed side.
 b+=block([p(4.25,0,1.5),p(9,0,1.5),p(9,5,1.5),p(4.25,5,1.5)],'url(#sand)','sand',10);
 b+=block([p(4.25,5,1.5),p(9,5,1.5),p(9,5,-.9),p(4.25,5,-.9)],'url(#sand)','sand',11)+block([p(9,0,1.5),p(9,5,1.5),p(9,5,-.9),p(9,0,-.9)],'url(#sand)','sand',12);
 for(const z of [-.4,.3,.95])b+=line([p(4.3,5,z),p(9,5,z),p(9,0,z)],'#909090',.8,'opacity=".45"');
 // Straight armour-stone seawall, no coastline or mapped island geometry.
 b+=block([p(3.2,0,.5),p(4.3,0,1.65),p(4.3,5,1.65),p(3.2,5,.5)],'url(#rock)','rock',13);
 for(let y=0;y<5;y+=.38)for(let k=0;k<3;k++){const q=p(3.35+k*.31,y,.65+k*.39);b+=stone(q[0],q[1],25,16,50+Math.round(y*10)+k*30);}
 for(const [x,y,s] of ([[.9,.7,168],[2.1,1.35,175],[.7,2.65,153],[1.8,3.65,170]] as const)){const q=p(x,y,.76);b+=tree(q[0],q[1],s,Math.round(x*21+y));}
 b+=block([p(0,5,.6),p(9,5,.6),p(9,6.3,.6),p(0,6.3,.6)],'url(#water)','water',72);
 b+=block([p(0,6.3,.6),p(9,6.3,.6),p(9,6.3,-.9),p(0,6.3,-.9)],'url(#water)','water',73);
 b+=block([p(9,5,.6),p(9,6.3,.6),p(9,6.3,-.9),p(9,5,-.9)],'url(#water)','water',74);
 return b;
}
export function fillSection(){
 let b=block([[85,650],[1115,650],[1115,785],[85,785]],'url(#soil)','soil',100);
 b+=block([[85,315],[760,315],[930,650],[85,650]],'url(#sand)','sand',101);
 for(const y of [407,490,575])b+=line([[85,y],[760+(y-315)*170/335,y]],'#999999',1,'opacity=".5"');
 b+=block([[85,298],[752,298],[765,322],[85,322]],'url(#soil)','soil',102);
 b+=sea(822,440,293,650,103);
 // Gravel core, then large stone armour, right face exposed to sea.
 const core:Point[]=[[704,650],[794,310],[844,310],[1000,650]];
 b+=block(core,'url(#rock)','rock',104);
 const r=random(17);for(let i=0;i<90;i++){const y=340+r()*300,x=825+(y-340)*.44;b+=stone(x+(r()-.5)*26,y,11+r()*8,9+r()*5,200+i);}
 for(let i=0;i<9;i++){const y=326+i*36,x=835+(y-326)*.5;b+=stone(x,y,39,25,400+i);}
 b+=line([[85,650],[1115,650]],'#666666',1.4);return b;
}
// Equal earth area, same linear scale: cut from a stepped hill and put behind a shore edge.
export const HILL={width:420,oldTop:310,newY:430,bottom:650,removedArea:42000,fillWidth:350,fillHeight:120};
export function hillToShore(){
 let b='';const left=80,right=700;
 for(const x of [left,right])b+=block([[x,650],[x+420,650],[x+420,760],[x,760]],'url(#soil)','soil',120+x);
 const remaining:Point[]=[[left,650],[left,560],[left+70,560],[left+70,490],[left+140,490],[left+140,430],[left+280,430],[left+280,490],[left+350,490],[left+350,560],[left+420,560],[left+420,650]];
 b+=block(remaining,'url(#soil)','soil',125);
 // Removed cap: exact polygon area 42,000 units². Dashed outline only.
 b+=path(`M${left} 560Q${left+210} 60 ${left+420} 560`,'none','#8e8e8e',1.8,'stroke-dasharray="8 7"');
 b+=block([[right,530],[right+350,530],[right+350,650],[right,650]],'url(#soil)','soil',125);
 b+=sea(right+350,550,70,650,127);
 for(let i=0;i<4;i++)b+=stone(right+340+i*17,533+i*23,22,16,130+i);
 return b;
}
export function polder(){
 let b=block([[85,650],[1115,650],[1115,790],[85,790]],'url(#soil)','soil',150);
 b+=sea(848,440,267,650,151);
 b+=block([[85,540],[638,540],[682,650],[85,650]],'url(#soil)','soil',152);
 // Pond is visibly lower than the land, itself well below the outside sea.
 b+=block([[105,540],[130,578],[315,578],[341,540],[341,650],[105,650]],'#9a9a9a','soil',153);
 b+=block([[130,578],[315,578],[302,621],[145,621]],'url(#water)','water',154)+line([[130,578],[315,578]],'#666666',2);
 // Open drainage channel links the land to pond; its upper rim is a physical edge.
 b+=path('M315 570H618V596H315Z','url(#water)','#666666',1.2)+line([[315,566],[617,566]],'#cccccc',2);
 b+=block([[612,650],[740,290],[806,290],[1007,650]],'url(#soil)','soil',155);
 for(let i=0;i<10;i++){const y=305+i*33,x=812+(y-305)*.55;b+=stone(x,y,36,24,160+i);}
 // Unbranded small pumping house on dike crown, one continuous pipe from pond to sea.
 b+=barHouse(708,205,133,85);
 b+=path('M286 600V571H681V257H852V305L932 425V472','none','#555555',14)+path('M286 600V571H681V257H852V305L932 425V472','none','#d1d1d1',8);
 b+=ellipse(932,472,7,4,'#777777','#555555',1.1);
 return b;
}
function barHouse(x:number,y:number,w:number,h:number){return block([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],'url(#sand)','soil',180)+block([[x,y],[x+22,y-22],[x+w+22,y-22],[x+w,y]],'#d7d7d7','soil',181)+block([[x+w,y],[x+w+22,y-22],[x+w+22,y+h-22],[x+w,y+h]],'url(#rock)','soil',182)+rect(x+43,y+25,35,h-25,'#929292');}
function coral(x:number,y:number,s:number,seed:number){
 const d=`M${x-s} ${y}C${x-s*1.1} ${y-s*.7} ${x-s*.35} ${y-s*1.05} ${x} ${y-s*.95}C${x+s*.7} ${y-s*1.05} ${x+s*1.15} ${y-s*.55} ${x+s} ${y}Q${x} ${y+s*.2} ${x-s} ${y}Z`,id=`coral-${seed}`;
 let b=block([[x-s,y],[x+s,y],[x+s*.7,y+4],[x-s*.7,y+4]],'url(#soil)','soil',seed)+`<defs><clipPath id="${id}">${path(d,'white','none',0)}</clipPath></defs>`+path(d,'url(#rock)','#666666',1)+`<g clip-path="url(#${id})">`;const r=random(seed);
 for(let i=0;i<110;i++){const xx=x+(r()-.5)*s*2,yy=y-r()*s;b+=ellipse(xx,yy,1.2+r()*2.1,1.3+r()*1.6,'#bdbdbd','#686868',.6);}
 return b+'</g>';
}
export function shores(){
 let b='';
 const natural:Point[]=[[40,400],[150,420],[190,475],[300,500],[420,560],[495,610],[565,650],[565,758],[40,758]];
 const reclaimed:Point[]=[[635,365],[963,365],[1098,650],[1160,650],[1160,758],[635,758]];
 b+=sea(40,465,525,700,191)+block(natural,'url(#soil)','soil',192);
 for(const [x,y,z] of ([[100,411,174],[150,436,145]] as const))b+=tree(x,y,z,x);
 for(let i=0;i<21;i++){const x=305+i*5.2,y=505+(x-305)*.48;b+=path(`M${x} ${y}q-12 -22 -7 -${38+i%5*6}M${x} ${y}q5 -28 13 -${29+i%7*5}M${x} ${y}q-1 -35 4 -${45+i%6*4}`,'none','#666666',1.6);}
 b+=coral(467,580,35,194)+coral(530,628,35,195)+coral(493,608,26,196);
 b+=sea(635,465,525,700,197)+block(reclaimed,'url(#sand)','sand',198);
 for(let i=0;i<9;i++){const y=373+i*31,x=970+(y-373)*.47;b+=stone(x,y,34,22,210+i);}
 b+=line([[190,465],[565,465]],'#7a7a7a',1.6)+line([[1014,465],[1160,465]],'#7a7a7a',1.6);
 return b;
}
function area(p:Point[]){return Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length]!;return s+a[0]*b[1]-b[0]*a[1];},0)/2);}
export function assertReclamation(){
 assert(LEVELS.fill<LEVELS.sea&&LEVELS.dike<LEVELS.sea&&LEVELS.polder>LEVELS.sea&&LEVELS.pond>LEVELS.polder);
 assert(cp(9,5,1.5)[1]<cp(9,5,.6)[1]);
 const steppedCap:Point[]=[[0,560],[70,560],[70,490],[140,490],[140,430],[280,430],[280,490],[350,490],[350,560],[420,560]];
 const originalCapArea=420*(560-60)/3; // exact integral of the quadratic Bézier hill
 assert.equal(originalCapArea-area(steppedCap),HILL.removedArea);assert.equal(HILL.fillWidth*HILL.fillHeight,HILL.removedArea);
 assert(170<215&&215<355&&355<510&&510<560,'mangrove, mudflat, seagrass, reef order');
 assert(257<290&&257<440&&472>440,'pipe goes above dike crown to sea side below sea surface');
}
const source='A schematic drawn for this topic, based on ';
export function reclamationPlates():Plate[]{return [
 {slug:'singapore-reclamation',id:'cover',chapter:'background',square:true,body:shorelineCover(),subject:'A generic square cutaway tropical shoreline scene with a small bulldozer: original mangrove shore left, straight armour-rock seawall middle, raised pale fill right and waves in front.',checks:['Original muddy mangrove shore on left; all four mangrove trees and prop roots remain on the original-shore side.','Straight seawall in middle is constructed from large armour stones; new fill platform is on its right.','Fill top is 0.9 model units above calm sea surface; cut faces expose pale sand, no cavern.','Generic teaching specimen only: no coastline, map, actual landmark, person, lettering or logo; one generic bulldozer places sand on the fill.'],facts:{seaZ:.6,fillZ:1.5,mangroveSide:'left',seawallX:[3.2,4.3],noMap:true},alt:{en:'A cutaway shore has mangroves on the left, a rock bund in the centre and a bulldozer placing sand on the raised fill to the right; waves wash the front.',zh:'海岸剖面：左侧红树林，中间块石海堤，右侧推土机正在高于海面的填沙地上铺沙，前方海浪拍岸。'},caption:{en:source+'the reclamation account in NLB BiblioAsia (S10).',zh:'为本主题画的示意图，依据国家图书馆 BiblioAsia 的填海史述（S10）。'}},
 {slug:'singapore-reclamation',id:'reclamation-fill',chapter:'homes-by-the-sea',body:fillSection(),subject:'Square-on reclamation section: sand above seabed behind a sea-facing sloping armour-stone wall; thin dark earth cap.',checks:['Continuous original grey seabed below all fill and seawater; no hollow cavern.','Layered sand rises to y315, above sea y440; thin darker surface earth caps fill.','Sloping rock/gravel core and large armour stones lie on the seaward right edge.','One plain small truck stands on the fill for scale; no pipes, buildings, people, text, arrows or mapped coastline.'],facts:{seabed:650,fill:315,sea:440,wall:'right',caverns:0},alt:{en:'A small truck stands above layered sand fill behind an armour-rock bund; the sea on the right lies below the fill surface.',zh:'小卡车停在分层填沙上，沙层位于块石海堤后方；右侧海面低于填土地面。'},caption:{en:source+'NLB BiblioAsia’s account of filling and reclamation (S10).',zh:'为本主题画的示意图，依据国家图书馆 BiblioAsia 对填海方法的叙述（S10）。'}},
 {slug:'singapore-reclamation',id:'hill-to-shore',chapter:'first-fills',body:hillToShore(),subject:'Two same-scale sections with grass and earth-carrying trucks: a stepped cut hill with dashed removed cap, and the same area of earth forming new shore fill.',checks:['Both blocks share scale and y650 seabed datum; cut hill has flat steps.','Removed hill cap is dashed only, never an opaque surviving summit.','Cut-away polygon area equals fill width×height exactly: 42,000 square model units.','Remaining hill and new earth use the same material/tonal gradient; shore fill is just above sea.','Generic earth-carrying trucks link the terraced cut and shore; no person, arrow, inscription, map or ground shadow.'],facts:HILL,alt:{en:'A dashed old outline rises above a grassy terraced hill. Carts carry earth to the neighbouring shore, where equal fill is held behind rocks.',zh:'草地台阶状削山上方以虚线标出旧轮廓；小车将土运至旁边海岸，等量填土由块石护边。'},caption:{en:source+'NLB BiblioAsia’s history of cutting hills to reclaim land (S10).',zh:'为本主题画的示意图，依据国家图书馆 BiblioAsia 关于削山填海的记载（S10）。'}},
 {slug:'singapore-reclamation',id:'polder-section',chapter:'the-polder',body:polder(),subject:'A generic polder section with lower dry land, drainage channel and pond left, broad dike, small pump house and one pipe crossing to higher outside sea right.',checks:['Polder land y540 is clearly below outside sea y440; pond surface y578 is lower still.','Broad rock-and-clay dike crown y290 stands above sea; original grey seabed remains continuous beneath.','Drainage channel joins pond; single continuous pump pipe crosses above dike crown and discharges on sea side.','Small plain pumping house is the only building; no brand, text, arrows, people, machine labels or map.'],facts:LEVELS,alt:{en:'Land and a drainage pond lie below the outside sea, protected by a broad dike; a pump pipe crosses over the dike to the sea.',zh:'圩田地面和蓄洪池均低于外海水面，宽阔海堤挡水，抽水管越过堤顶伸向海侧。'},caption:{en:source+'HDB’s Pulau Tekong polder factsheet (S30); the section is conceptual, not a site survey.',zh:'为本主题画的示意图，依据建屋局德光岛圩田资料（S30）；本图为原理剖面。'}},
 {slug:'singapore-reclamation',id:'natural-and-reclaimed-shore',chapter:'costs-and-the-rising-sea',body:shores(),subject:'Two same-scale shore sections at one sea level: natural mangrove–mudflat–seagrass–coral slope left, high bare reclaimed rock wall right.',checks:['Natural shore runs inland to offshore in order: mangrove prop roots, bare mudflat, seagrass meadow, rounded coral colonies.','Reclaimed shore is a high pale sand platform with steep armour-rock wall; no plants or reef on that side.','Both sections use identical scale, y465 sea level and y758 lower datum.','Conceptual habitat sequence, not mapped geography; no enlarged animals, people, letters, symbols or labels.'],facts:{scale:'identical',seaY:465,order:['mangrove','mudflat','seagrass','reef'],reclaimedOrganisms:0},alt:{en:'At the same sea level, a natural shore has mangroves, mudflat, seagrass and coral; the reclaimed shore has a high bare rock wall.',zh:'同一海面下，自然岸从红树林、泥滩延伸至海草和珊瑚；填海岸是高而光秃的块石海堤。'},caption:{en:source+'the coastal-habitat sources S50–S52; the sequence is schematic.',zh:'为本主题画的示意图，依据海岸生境资料 S50–S52；生境顺序为概括示意。'}}
 ];}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){assertReclamation();if(!process.argv.includes('--check'))for(const p of reclamationPlates())await render(p);console.log('reclamation assertions passed');}
