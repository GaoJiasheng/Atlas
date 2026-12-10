/** Geometric simplification diagnostics, separate from atlas registration or upstream accuracy. */
import {readFileSync} from 'node:fs';
import {feature} from 'topojson-client';
import type {FeatureCollection,Position,Polygon,MultiPolygon} from 'geojson';
import {pointInPolygon,writeJson} from '../lib/common';
const KM_LAT = 111.195;

type Seg = [number, number, number, number];
type SegGrid = Map<string, Seg[]>;
const GRID_CELL = 0.5;
const cellKey = (cx: number, cy: number) => `${cx},${cy}`;

/** Grid of segments (0.5° cells) for nearest-segment queries. */
function segGrid(rings: readonly (readonly Position[])[]): SegGrid {
  const grid: SegGrid = new Map();
  for (const ring of rings) {
    for (let i = 0; i + 1 < ring.length; i++) {
      const a = ring[i]!;
      const b = ring[i + 1]!;
      const seg: Seg = [a[0]!, a[1]!, b[0]!, b[1]!];
      const x0 = Math.floor(Math.min(a[0]!, b[0]!) / GRID_CELL);
      const x1 = Math.floor(Math.max(a[0]!, b[0]!) / GRID_CELL);
      const y0 = Math.floor(Math.min(a[1]!, b[1]!) / GRID_CELL);
      const y1 = Math.floor(Math.max(a[1]!, b[1]!) / GRID_CELL);
      for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) (grid.get(cellKey(cx, cy)) ?? grid.set(cellKey(cx, cy), []).get(cellKey(cx, cy))!).push(seg);
    }
  }
  return grid;
}

const segDistKm = (px: number, py: number, s: Seg) => {
  const kx = Math.cos((py * Math.PI) / 180) * KM_LAT;
  const ax = (s[0] - px) * kx;
  const ay = (s[1] - py) * KM_LAT;
  const bx = (s[2] - px) * kx;
  const by = (s[3] - py) * KM_LAT;
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const u = l2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l2));
  return Math.hypot(ax + u * dx, ay + u * dy);
};

/** Distance (km) from a point to the nearest segment of the grid, Infinity beyond ~4 cells. */
function nearestKm(grid: SegGrid, px: number, py: number): number {
  let best = Infinity;
  const cx = Math.floor(px / GRID_CELL);
  const cy = Math.floor(py / GRID_CELL);
  for (let r=0;r<=4;r++) {
    for(let ix=cx-r;ix<=cx+r;ix++)for(let iy=cy-r;iy<=cy+r;iy++){
      if(Math.max(Math.abs(ix-cx),Math.abs(iy-cy))!==r)continue;
      for(const seg of grid.get(cellKey(ix,iy))??[])best=Math.min(best,segDistKm(px,py,seg));
    }
    // Distance to the searched rectangle's edges is the lower bound for any
    // unvisited segment. The point may be arbitrarily close to its cell edge.
    const lngEdge=Math.min(px-(cx-r)*GRID_CELL,(cx+r+1)*GRID_CELL-px)*KM_LAT*Math.cos(py*Math.PI/180);
    const latEdge=Math.min(py-(cy-r)*GRID_CELL,(cy+r+1)*GRID_CELL-py)*KM_LAT;
    if(best<=Math.min(lngEdge,latEdge))break;
  }
  return best;
}


const D='scripts/geo/west-asia-states';
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const c=read('src/content/topics/west-asia-states/data/control.json');
const land=read('public/geo/west-asia-states-region.json');
const lf=(feature(land,land.objects['west-asia-states-region']) as unknown as FeatureCollection<Polygon|MultiPolygon>).features.filter(f=>f.properties?.kind==='land');
const polys=(fc:FeatureCollection<Polygon|MultiPolygon>)=>fc.features.flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates);
const lands=polys({type:'FeatureCollection',features:lf});
const boxed=lands.map(poly=>({poly,w:Math.min(...poly[0]!.map(p=>p[0]!)),e:Math.max(...poly[0]!.map(p=>p[0]!)),s:Math.min(...poly[0]!.map(p=>p[1]!)),n:Math.max(...poly[0]!.map(p=>p[1]!))}));
const onLand=(x:number,y:number)=>boxed.some(b=>x>=b.w&&x<=b.e&&y>=b.s&&y<=b.n&&pointInPolygon([x,y],b.poly));
const coast=segGrid(lands.flat());
const boxes=read(`${D}/sources.json`).pipeline.focus.map((x:any)=>x.box??x);
const report=[];
for(const k of c.keyframes){
 const original=read(`${D}/work/${k.object}.geojson`) as FeatureCollection<Polygon|MultiPolygon>;
 const final=feature(c.topology,c.topology.objects[k.object]) as unknown as FeatureCollection<Polygon|MultiPolygon>;
 const grid=segGrid(polys(final).flat());
 const samples:{at:Position;km:number;holder:string}[]=[];
 for(const f of original.features)for(const p of f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates)for(let i=0;i<p[0]!.length;i+=2){
  const at=p[0]![i]!;const[x=0,y=0]=at;
  if(!boxes.some((b:number[])=>x>=b[0]!&&x<=b[2]!&&y>=b[1]!&&y<=b[3]!))continue;
  if(nearestKm(coast,x,y)<15||!onLand(x,y))continue;
  const km=nearestKm(grid,x,y);if(Number.isFinite(km))samples.push({at,km,holder:String(f.properties?.holder)});
 }
 samples.sort((a,b)=>a.km-b.km);
 const q=(p:number)=>samples[Math.min(samples.length-1,Math.floor(samples.length*p))]?.km??0;
 const r={id:k.object,vertices:samples.length,p95Km:q(.95),p99Km:q(.99),maxKm:q(1),worst:samples.slice(-5).reverse()};report.push(r);console.log(k.object,'p99',r.p99Km.toFixed(2),'max',r.maxKm.toFixed(2),JSON.stringify(r.worst[0]));
}
writeJson(`${D}/deviation.json`,{method:'Original non-coastal focus-box vertices to any written boundary; excludes points within15km of NE land coast or at sea. Does not measure upstream accuracy or atlas registration.',frames:report},true);
