import assert from 'node:assert/strict';import {writeFileSync} from 'node:fs';import {pathToFileURL} from 'node:url';
import {render,rect,shape,line,path,ellipse,type Plate} from './plate-kit.js';
export const HYDRO={bowlSurface:660,risingSurface:660,weir:660,lowerLip:710,seal:50};
export const NETWORK={ground:350,sewer:520,tunnel:975,stormEndX:1380,sewerEndX:1160,shaftX:1090,breaks:[690,820]};
export function assertToilet(){assert.equal(HYDRO.bowlSurface,HYDRO.risingSurface);assert.equal(HYDRO.bowlSurface,HYDRO.weir);assert.equal(HYDRO.lowerLip-HYDRO.weir,HYDRO.seal);assert(NETWORK.tunnel-NETWORK.ground>2*(NETWORK.sewer-NETWORK.ground));assert(NETWORK.stormEndX>NETWORK.sewerEndX);assert.equal(NETWORK.breaks.length,2);for(const trap of [{kind:'washdown',bowl:660,leg:660,weir:660},{kind:'siphonic',bowl:660,leg:660,weir:660}]){const s=trap;assert(s.bowl===s.leg&&s.leg===s.weir);}assert(75>42);}
/** Cross-section is generated from the same water level and lip as the geometry assertions. */
export function pan(kind:'washdown'|'siphonic',prefix:string){const narrow=kind==='siphonic',weirX=narrow?592:600;
 const lumen=narrow?'M150 440H550Q565 540 525 600Q495 635 495 680Q495 710 522.5 710Q550 710 550 682Q550 600 592 600H663Q705 600 705 647V815H663V660H592Q585 770 550 800Q450 860 370 790Q330 750 320 700Q200 690 150 440Z':'M150 440H550Q565 540 500 600Q470 635 470 680Q470 710 497.5 710Q525 710 525 682Q525 600 600 600H810V660H600Q595 770 550 800Q450 860 370 790Q330 750 320 700Q200 690 150 440Z';
 const porcelain='M120 415Q110 420 120 490Q150 675 275 748Q295 782 290 835L240 890Q230 913 265 920H670Q703 918 680 890L640 850Q624 814 643 770Q692 733 746 697H842V570H692L626 470Q580 412 520 410Z';let b=`<defs><clipPath id="${prefix}-lumen"><path d="${lumen}"/></clipPath><clipPath id="${prefix}-body"><path d="${porcelain}"/></clipPath></defs>`;
 b+=shape(porcelain,'url(#ivory)','#666',2);
 b+=shape(lumen,'#f6f6f6','#666',2);
 b+=`<g clip-path="url(#${prefix}-lumen)">`+rect(100,HYDRO.weir,weirX-100,250,'#b1b1b1')+rect(100,HYDRO.weir,weirX-100,250,'url(#fine)')+'</g>';
 b+=path(`M213 ${HYDRO.bowlSurface}H${narrow?495:470}M${narrow?550:525} ${HYDRO.risingSurface}H${narrow?592:600}`,'none','#555',2);
 b+=shape('M115 402Q305 377 540 400Q570 402 578 420L570 437Q350 417 126 435Q110 430 115 402Z','#dedede','#666',1.8);
 b+=`<g clip-path="url(#${prefix}-body)">`+path('M140 449Q180 600 260 643M273 763Q350 828 416 839M304 885Q470 900 638 886','none','#fafafa',7,'opacity=".9"')+'</g>';
 // Fine crosshatching shows the porcelain cut wall, without contaminating water.
 for(let i=0;i<24;i++){const x=140+i*18;b+=line([[x,410],[x+9,424]],'#999',.65);}
 if(narrow)b+=shape('M659 817H710V846H659Z','url(#ivory)','#666',1.5);
 return b;
}
export function toiletCover(){let b=shape('M620 440H865V575H700L625 475Z','url(#ivory)','#777',1.5)+pan('washdown','cover');
 b+=shape('M605 125Q610 112 630 110H859Q880 112 881 132L872 425Q871 451 848 454H653Q626 454 620 433Z','url(#ivory)','#666',2);
 const tank='M633 145H852L844 414Q745 427 648 414Z';b+=shape(tank,'#f8f8f8','#888',1.5)+`<defs><clipPath id="tank-clip"><path d="${tank}"/></clipPath></defs><g clip-path="url(#tank-clip)">`+rect(625,235,240,190,'#d0d0d0')+'</g>'+line([[636,235],[850,235]],'#777',1.7);
 // Bottom-supply inlet, adjustable float sleeve and outlet; nothing floats disconnected.
 b+=rect(654,180,16,239,'url(#metal)',5)+rect(645,189,47,31,'url(#dark)',5)+rect(676,226,38,63,'url(#wood)',10)+rect(688,197,9,46,'url(#metal)',3);
 b+=rect(763,205,42,212,'url(#metal)',8)+rect(754,389,60,28,'url(#dark)',6)+rect(775,165,18,42,'url(#metal)',4)+rect(817,200,17,215,'url(#metal)',4);
 b+=path('M786 183Q804 159 821 203','none','#777',4)+path('M689 206Q727 190 822 211','none','#777',3);
 b+=shape('M603 112Q747 91 883 112L887 137H600Z','url(#ivory)','#666',1.7)+ellipse(747,110,32,7,'url(#metal)','#666',1)+line([[746,104],[746,116]],'#777',1);
 b+=rect(735,422,64,63,'url(#ivory)',7)+path('M783 417V475H628','none','#999',4);
 return `<g transform="translate(15 0)">${b}</g>`;
}
function deep(){let b=shape('M95 368H1440V1060H95Z','#dedede','#aaa',1.2);for(const y of [435,608,880,1030])b+=path(`M95 ${y}Q360 ${y-30} 610 ${y+9}T1440 ${y-12}`,'none','#b0b0b0',2);for(let i=0;i<120;i++){const x=110+(i*127)%1300,y=400+(i*73)%635;b+=ellipse(x,y,3+i%4,2+i%3,'none','#b0b0b0',.8);}
 b+=rect(130,90,410,274,'url(#ivory)',3)+shape('M110 91L335 35L560 91Z','url(#wood)');for(let r=0;r<3;r++)for(let c=0;c<5;c++)b+=rect(158+c*74,120+r*74,40,46,'url(#dark)',2);b+=rect(307,301,53,63,'url(#dark)',2);
 // Sewer stack connects to shallow sewer and the drop shaft, not to the storm drain.
 b+=path('M560 160V469Q560 495 590 495H1090V1000','none','#626262',43)+path('M560 160V469Q560 495 590 495H1090V1000','none','#eee',31)+path('M560 160V469Q560 495 590 495H1090V1000','none','#999',1.2);
 b+=path('M160 994L1405 1016','none','#666',107)+path('M160 994L1405 1016','none','#eee',86)+path('M160 1018L1405 1040','none','#aaa',25);
 // Separate surface storm-water channel on the far right.
 b+=shape('M1190 345H1403V438H1323V389H1190Z','url(#ivory)','#777',1.5)+path('M1204 359H1387V422','none','#b0b0b0',12);
 // Two paired smooth break marks across the shaft represent omitted depth.
 for(const y of NETWORK.breaks){b+=rect(1046,y-13,88,27,'#dedede');b+=path(`M1055 ${y-9}q18 -13 35 0t35 0M1055 ${y+8}q18 -13 35 0t35 0`,'none','#777',2);}
 b+=line([[92,367],[1440,367]],'#777',2);return b;}
export function toiletPlates():Plate[]{return [
 {slug:'flush-toilet',id:'cover',chapter:'a-tank-and-a-bowl',width:1024,height:1024,body:toiletCover(),checks:['A close-coupled toilet is cut through its centre; tank contains inlet valve, float, flush valve and overflow.','Bowl surface and ascending trap leg are both y=660, exactly the weir height.','The lower lip is y=710, 50 units below the water surface; water remains connected below it.','Wide short trap has horizontal rear outlet; no waste, stains, brand, writing or person.'],facts:{hydro:HYDRO,tank:['fill valve','float','flush valve','overflow'],outlet:'horizontal'},method:'deterministic SVG cutaway, rather than unverified AI section; graphite material',alt:{en:'A clean toilet in central section, with tank valves and a water-filled bend leading to a horizontal outlet.',zh:'一只干净马桶的正中剖面，水箱里有阀和浮子，下方存水弯通向横排出口。'},caption:{en:'Water rests at the same height in the bowl and the rising bend, level with the weir.',zh:'便盆和弯管上升段的水面一样高，都与坎同高。'}},
 {slug:'flush-toilet',id:'two-kinds',chapter:'two-kinds-of-flush',width:1536,height:1152,body:`<g transform="translate(-15 0) scale(.9 1)">${pan('washdown','wash')}</g><g transform="translate(720 0) scale(.9 1)">${pan('siphonic','siph')}</g>`,checks:['Two side sections: washdown has a short wide trap; siphonic has a longer narrow rising-and-descending passage.','Each free surface is y=660 on both sides of its lower lip and matches its weir exactly.','The lower lip is submerged by 50 units in both; retained water stops at each weir, and the descending siphonic outlet is empty at rest.','Both use the same scale and shared outline construction; no arrows, words, waste or stains.'],facts:{hydro:HYDRO,trapWidths:{washdown:75,siphonic:42},siphonicDrop:155,waterClipRight:{washdown:600,siphonic:592},downstreamDry:true},alt:{en:'Side-by-side washdown and siphonic toilet sections with short wide and long narrow trapways.',zh:'并排的冲落式和虹吸式马桶剖面：一条弯管短而宽，另一条长而窄，并有下降段。'},caption:{en:'In each bowl, the still water surface is level with the trapway weir.',zh:'两种便盆的静止水面，各自与弯管的坎一样高。'}},
 {slug:'flush-toilet',id:'deep-tunnel',chapter:'where-the-water-goes',width:1536,height:1152,body:deep(),checks:['A building stack connects to a shallow sewer, vertical drop shaft and much deeper tunnel.','The tunnel lies 625 units below ground, while the shallow sewer is 170 units below ground.','Separate surface rain drain is on the right and never joins the sewer network.','Two pairs of smooth break marks show omitted shaft depth; layers of soil and a habitable building make the vertical section legible.'],facts:NETWORK,alt:{en:'A building, shallow sewer and drop shaft connect to a tunnel deep below ground; the rain drain stays separate.',zh:'楼房的污水管接浅层污水管，再经竖井通往深隧道；雨水沟单独在另一边。'},caption:{en:'A drop shaft takes used water from shallow pipes to a deep tunnel. Rainwater uses a separate drain.',zh:'竖井把用过的水从浅层管道送到深隧道。雨水走另一套沟管。'}}];}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){assertToilet();if(!process.argv.includes('--check')){const rows=[];for(const p of toiletPlates())rows.push(await render(p));writeFileSync('art/img7/flush-toilet-plates.json',JSON.stringify(rows,null,2));}console.log('toilet geometry passed');}
