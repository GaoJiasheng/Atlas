/**
 * Builds public/models/teeth.glb: `pnpm tsx scripts/geo/teeth/build.ts`.
 *
 * The 28 adult teeth come from Z-Anatomy (extract.py writes them to refs/adult-teeth.json, which stays
 * out of git); every other shape is drawn here. One scene unit is 40 mm. The arch is life size, the cut
 * and changing teeth are six times life size, the animal teeth half life size.
 */
import { statSync, writeFileSync } from 'node:fs';
import { Document, NodeIO, type Extension } from '@gltf-transform/core';
import { dedup, meshopt, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { Euler, Matrix4, Vector3 } from 'three';
import { gum, jawTeeth, type Tooth } from './arch';
import { animals, changing, cutTooth } from './specimens';
import { finish, map, type Indexed, type Soup, type V3 } from './solid';

await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;
const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene('teeth');
doc.getRoot().getAsset().copyright = 'Adult teeth 1-7: Z-Anatomy - The open source atlas of anatomy - CC-BY-SA 4.0; BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan; resized and recoloured for Atlas, CC BY-SA 4.0. Wisdom teeth, milk teeth, gums, cut and changing teeth, animal teeth: original Atlas models.';
const material = doc.createMaterial('tooth').setBaseColorFactor([1, 1, 1, 1]).setRoughnessFactor(0.42).setMetallicFactor(0).setExtras({ atlasSurface: true });
const matt = doc.createMaterial('matt').setBaseColorFactor([1, 1, 1, 1]).setRoughnessFactor(0.72).setMetallicFactor(0).setExtras({ atlasSurface: true });
let total = 0;
interface Place { scale: number; at: V3; map?: (p: V3) => V3; normal?: (n: V3) => V3 }
interface Options { label?: V3; open?: boolean; matt?: boolean; twin?: boolean }
function add(id: string, s: Soup, to: Place, triangles: number, error: number, opts: Options = {}) {
  const move = (p: V3): V3 => { const q = to.map ? to.map(p) : p; return [q[0] * to.scale + to.at[0], q[1] * to.scale + to.at[1], q[2] * to.scale + to.at[2]]; };
  const m = finish(s, triangles, error);
  put(id, m, to, move, opts);
  if (!opts.twin) return;
  // The right-hand tooth: the same mesh mirrored in x, with its winding turned.
  const flip = (a: Float32Array) => a.map((v, i) => (i % 3 === 0 ? -v : v));
  put(`${id}-r`, { position: flip(m.position), normal: flip(m.normal), color: m.color, index: m.index.map((_, i, a) => a[i % 3 === 0 ? i : i % 3 === 1 ? i + 1 : i - 1]!) }, to, move, { ...opts, ...(opts.label ? { label: [-opts.label[0], opts.label[1], opts.label[2]] as V3 } : {}) });
}
function put(id: string, m: Indexed, to: Place, move: (p: V3) => V3, opts: Options) {
  const pos = new Float32Array(m.position.length), nor = new Float32Array(m.normal.length);
  for (let i = 0; i < pos.length; i += 3) {
    pos.set(move([m.position[i]!, m.position[i + 1]!, m.position[i + 2]!]), i);
    const n: V3 = [m.normal[i]!, m.normal[i + 1]!, m.normal[i + 2]!];
    nor.set(to.normal ? to.normal(n) : n, i);
  }
  let label: V3 | undefined;
  if (opts.label) { // the vertex nearest to the wanted point, so that the leader ends on the surface
    const w = move(opts.label); let best = Infinity;
    for (let i = 0; i < pos.length; i += 3) { const d = Math.hypot(pos[i]! - w[0], pos[i + 1]! - w[1], pos[i + 2]! - w[2]); if (d < best) { best = d; label = [pos[i]!, pos[i + 1]!, pos[i + 2]!]; } }
    if (best < 0.12) label = w;
  }
  const prim = doc.createPrimitive().setMaterial(opts.matt ? matt : material);
  for (const [k, a] of [['POSITION', pos], ['NORMAL', nor], ['COLOR_0', m.color]] as const) prim.setAttribute(k, doc.createAccessor().setType('VEC3').setArray(new Float32Array(a)).setBuffer(buffer));
  prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(m.index)).setBuffer(buffer));
  scene.addChild(doc.createNode(id).setMesh(doc.createMesh(id).addPrimitive(prim)).setExtras({ ...(opts.open ? { closed: false } : {}), ...(label ? { labelPoint: label } : {}) }));
  total += m.index.length / 3;
  console.log(id.padEnd(22), String(m.index.length / 3).padStart(6));
}

const U = 1 / 40, HINGE: V3 = [0, 47, -56], OPEN = (22 * Math.PI) / 180, LIFT = 13;
const co = Math.cos(OPEN), si = Math.sin(OPEN);
const swing = (p: V3): V3 => { const y = p[1] - HINGE[1], z = p[2] - HINGE[2]; return [p[0], y * co - z * si + HINGE[1], y * si + z * co + HINGE[2]]; };
const turn = (n: V3): V3 => [n[0], n[1] * co - n[2] * si, n[1] * si + n[2] * co];
const jaws = { upper: { scale: U, at: [0, LIFT * U, 0] as V3 }, lower: { scale: U, at: [0, LIFT * U, 0] as V3, map: swing, normal: turn } };
const crownPoint = (t: Tooth): V3 => [0, 1, 2].map((k) => t.seat.neck[k]! + t.seat.up[k]! * t.crown * 0.5 + t.seat.out[k]! * t.width * 0.45) as V3;
const upright: Record<string, { pivot: V3; rotation: V3 }> = {};
let human: Soup | undefined;
/** A tooth in its own frame: root down, lip side to the front. */
const standing = (t: Tooth): Soup => {
  const { neck, up, out } = t.seat, side = new Vector3().crossVectors(new Vector3(...up), new Vector3(...out)).toArray() as V3;
  const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], turnTo = (n: V3): V3 => [dot(n, side), dot(n, up), dot(n, out)];
  return map(t.soup, (p) => turnTo([p[0] - neck[0], p[1] - neck[1], p[2] - neck[2]]), turnTo);
};
for (const jaw of ['upper', 'lower'] as const) {
  const t = jawTeeth(jaw);
  for (const g of t.grown) {
    add(`adult-${g.id}`, g.soup, jaws[jaw], 1500, 0.04, { label: crownPoint(g), twin: true });
    // The turn that stands the tooth on its root, lip side to the front (the pose that lays the four kinds out).
    const sw = jaw === 'lower' ? [swing(g.seat.neck), turn(g.seat.along), turn(g.seat.up), turn(g.seat.out)] as const : [g.seat.neck, g.seat.along, g.seat.up, g.seat.out] as const;
    const up = new Vector3(...sw[2]), out = new Vector3(...sw[3]), side = new Vector3().crossVectors(up, out);
    const e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(side, up, out).transpose(), 'XYZ');
    upright[`adult-${g.id}`] = { pivot: sw[0].map((v, k) => +(v * U + (k === 1 ? LIFT * U : 0)).toFixed(4)) as V3, rotation: [e.x, e.y, e.z].map((v) => +((v * 180) / Math.PI).toFixed(2)) as V3 };
    if (g.measured) console.log(`  mesh ${g.measured.length.toFixed(1)} x ${g.measured.width.toFixed(1)} mm, drawn ${(g.crown + g.root).toFixed(1)} x ${g.width}`);
  }
  for (const g of t.milk) add(`milk-${g.id}`, g.soup, jaws[jaw], 1000, 0.05, { label: crownPoint(g), twin: true });
  add(`gum-${jaw}`, gum(jaw, t.grown), jaws[jaw], 4600, 0.08, { matt: true });
  if (jaw === 'lower') human = standing(t.grown[5]!);
}

const S = 6 * U, CUT: V3 = [2.8, 0.62, 0], CHANGE: V3 = [-2.75, 1.45, 0];
const cut = cutTooth(), [gx, gy] = cut.groove;
const cutLabel: Record<string, V3> = { 'cut-enamel': [4.3, 4.2, 0], 'cut-dentine': [3.2, 1.2, 0], 'cut-pulp': [0, 0.9, 0], 'cut-cementum': [-4.9, -5.2, 0], 'cut-ligament': [4.95, -7.2, 0], 'cut-jawbone': [7.6, -9, 0], 'cut-gum': [-7.6, -0.6, 0], 'cut-front': [0, 3, 3.6], 'plaque-film': [-2.6, 7.3, 0], 'decay-1': [gx + 0.9, gy, 0], 'decay-2': [gx, cut.floor + 0.8, 0], 'decay-3': [gx + 1.2, cut.floor - 0.7, 0], 'decay-4': [gx, cut.roof, 0] };
for (const [id, s] of Object.entries(cut.pieces)) add(id, s, { scale: S, at: CUT }, id === 'cut-jawbone' ? 9000 : id.startsWith('decay') ? 1600 : 5200, 0.02, { open: true, label: cutLabel[id]!, matt: !/enamel|front/.test(id) });

const change = changing();
for (const [id, s] of Object.entries(change.pieces)) add(id, s, { scale: S, at: CHANGE }, id === 'changing-jawbone' ? 7000 : id === 'changing-bridge' ? 5000 : 2200, 0.025, { open: true, matt: /jawbone|bridge/.test(id), ...(id === 'changing-jawbone' ? { label: [-5.4, -14, 0] as V3 } : {}) });

const zoo = animals(human!), H = U / 2;
const spots: Record<string, V3> = { shark: [8, 0, 0], beaver: [10.6, 0, 0], elephant: [13.6, 0, 0], scale: [15.1, -0.5, 0.6], alligator: [17.6, 0, 0] };
const budget: Record<string, number> = { 'shark-jaw': 2200, 'beaver-incisors': 5000, 'elephant-molar': 14000, 'scale-adult-molar': 2400, 'alligator-family': 5000, 'alligator-jaw': 5000 };
for (const [id, s] of Object.entries(zoo.pieces)) add(id, s, { scale: H, at: spots[id.split('-')[0]!]! }, budget[id] ?? 3600, id === 'elephant-molar' ? 0.25 : id.startsWith('shark') ? 0.16 : 0.07, { open: id.startsWith('alligator'), ...(id === 'alligator-jaw' ? { label: [-10.5, -12, 0] as V3 } : id === 'alligator-family' ? { label: [2.2, 8, 0] as V3 } : {}), matt: /jaw|elephant/.test(id) });

await doc.transform(weld(), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 14, quantizeNormal: 10, quantizeColor: 8 }));
// Quantization gives each node its own transform: carry the label points into that frame.
for (const n of doc.getRoot().listNodes()) {
  const label = n.getExtras().labelPoint as V3 | undefined;
  if (!label) continue;
  n.setExtras({ ...n.getExtras(), labelPoint: new Vector3(...label).applyMatrix4(new Matrix4().fromArray(n.getWorldMatrix()).invert()).toArray() });
}
const used = doc.getRoot().listExtensionsUsed().map((e) => e.constructor as unknown as typeof Extension);
await new NodeIO().registerExtensions(used).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).write('public/models/teeth.glb', doc);
writeFileSync(new URL('./refs/upright.json', import.meta.url), JSON.stringify(upright, null, 1));
const P = (p: V3, at: V3, s: number) => p.map((v, k) => +(v * s + at[k]!).toFixed(4));
console.log({
  total, bytes: statSync('public/models/teeth.glb').size, enamel: cut.thickness,
  groove: P([gx, gy, 0], CUT, S), floor: P([gx, cut.floor, 0], CUT, S), roof: P([gx, cut.roof, 0], CUT, S),
  hinge: P(HINGE, [0, LIFT * U, 0], U), riseUnits: change.rise * S, lane: P([change.lane, 0, 0], CHANGE, S),
});
