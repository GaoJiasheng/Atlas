/** Diagnostic output for simplification outliers (source fidelity, not registration error). */
import {readFileSync} from 'node:fs';
import {feature} from 'topojson-client';
import type {FeatureCollection,Position} from 'geojson';
import {pointInPolygon} from '../lib/common';
/** km per degree of latitude; longitude is scaled by cos(lat) of the point. */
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
  for (let r = 0; r <= 4 && best > r * GRID_CELL * 90; r++)
    for (let ix = cx - r; ix <= cx + r; ix++)
      for (let iy = cy - r; iy <= cy + r; iy++) {
        if (Math.max(Math.abs(ix - cx), Math.abs(iy - cy)) !== r) continue;
        for (const s of grid.get(cellKey(ix, iy)) ?? []) best = Math.min(best, segDistKm(px, py, s));
      }
  return best;
}


const D='scripts/geo/south-asia-states';
const control=JSON.parse(readFileSync('src/content/topics/south-asia-states/data/control.json','utf8'));
const land=JSON.parse(readFileSync('public/geo/south-asia-plate.json','utf8'));
const landfc=feature(land,land.objects['south-asia-plate']) as unknown as FeatureCollection;
const polys=(fc:FeatureCollection)=>fc.features.flatMap(f=>f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[]);
const lands=polys({...landfc,features:landfc.features.filter(f=>f.properties?.kind==='land')});
const coast=segGrid(lands.flat());
for(const k of control.keyframes){
 const id=k.object, raw=JSON.parse(readFileSync(`${D}/work/${id}.geojson`,'utf8')) as FeatureCollection;
 const fc=feature(control.topology,control.topology.objects[id]) as unknown as FeatureCollection;
 const grid=segGrid(polys(fc).flat());const out:{p:Position;km:number;holder:string}[]=[];
 for(const f of raw.features)for(const poly of polys({type:'FeatureCollection',features:[f]}))for(let i=0;i<poly[0]!.length;i+=2){
  const p=poly[0]![i]!;if(nearestKm(coast,p[0]!,p[1]!)<15)continue;
  if(!lands.some(l=>pointInPolygon(p,l)))continue;
  const km=nearestKm(grid,p[0]!,p[1]!);if(km>10&&Number.isFinite(km))out.push({p,km,holder:String(f.properties?.holder)});
 }
 out.sort((a,b)=>b.km-a.km);console.log(id,JSON.stringify(out.slice(0,3)));
}
