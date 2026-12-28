/**
 * Bakes public/models/t-rex.glb and scripts/geo/t-rex/rig.json (joints, poses and
 * measured sizes that build-parts.mjs and the tests read). Spec: docs/98 §3, §5, §10.
 * Original procedural geometry, built to published measurements; no scan is used.
 * Run: pnpm tsx scripts/geo/t-rex/build-model.ts && node scripts/geo/t-rex/build-parts.mjs
 */
import fs from 'node:fs';
import { Document, NodeIO, type Extension, type Material } from '@gltf-transform/core';
import { dedup, meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import { bounds, clamp, curve, type Mesh, type P3 } from '../kits/bone-field';
import { boxUV, child, pebbleNormals, singleTooth } from './extras';
import { M, SKULL_PITCH } from './measurements';
import { J, legEntries, REST, step, STEPS } from './pose';
import { brainCavity, eye, EYE, hatchling, NOSTRIL, skin, tailMuscle } from './skin';
import { ELBOW, GLENOID, WRIST, JAW_JOINT, set, skeleton, skullPoint } from './skeleton';
import { sockets, L } from './skull';
import { femur, shank, metatarsus } from './limbs';

export const PLACES = { child: [4.35, 0, 1.25] as P3, tooth: [5.15, 0, 1.25] as P3, hatchling: [3.30, 0, 1.55] as P3 };
const near = (name: string, got: number, want: number, tol: number) => { if (Math.abs(got - want) > tol) throw new Error(`${name}: ${got.toFixed(3)} m, wanted ${want} ± ${tol}`); return Math.round(got * 1e4) / 1e4; };
const round = (v: number) => Math.round(v * 1e4) / 1e4, r3 = (p: P3) => p.map(round) as P3;

const bones = skeleton(.93);
// Bones are shaded one by one; surfaces that face the inside of the trunk also lie in the shade of the others.
const mid = curve([[-7, 3.2], [-2, 2.9], [0, 2.7], [1.2, 2.45], [2.6, 2.6], [3.3, 3.2], [6, 3.7]]);
for (const id of ['ribs', 'back', 'hips', 'shoulder', 'shoulder-l', 'tail-front', 'tail-back', 'neck']) {
  const m = bones[id]!;
  for (let i = 0; i < m.position.length; i += 3) {
    const y = m.position[i + 1]! - mid(m.position[i]!), z = m.position[i + 2]!, inward = -(y * m.normal[i + 1]! + z * m.normal[i + 2]!) / Math.max(.05, Math.hypot(y, z));
    const shade = 1 - .46 * clamp(inward, 0, 1) - .14 * clamp(-m.normal[i + 1]!, 0, 1);
    for (let k = 0; k < 3; k++) m.color[i + k]! *= shade;
  }
}
const soft: Record<string, Mesh> = {
  'eye-socket-eye': eye(700, 1), 'eye-socket-eye-l': eye(700, -1), 'tail-muscle': tailMuscle(1500, 1), 'tail-muscle-l': tailMuscle(1500, -1),
  'brain-cavity': brainCavity(5000), hatchling: hatchling(5000, PLACES.hatchling), child: child(PLACES.child), 'single-tooth': singleTooth(PLACES.tooth), 'body-skin': skin(34000),
};
const all = { ...bones, ...soft }, box = (id: string) => bounds(all[id]!), size = (m: Mesh, a: 0 | 1 | 2) => bounds(m).max[a] - bounds(m).min[a];

// The proportions the topic claims, measured on the finished meshes.
const nose = Math.max(box('skull').max[0], box('teeth-upper').max[0]), tail = box('tail-back').min[0], hip = REST.right.hip;
/** Extent of a bone along the line between its joints. */
const along = (m: Mesh, a: P3, b: P3) => { const u = b.map((v, i) => v - a[i]!), l = Math.hypot(...u); let lo = 9, hi = -9; for (let i = 0; i < m.position.length; i += 3) { const t = u.reduce((s, v, k) => s + v / l * m.position[i + k]!, 0); lo = Math.min(lo, t); hi = Math.max(hi, t); } return hi - lo; };
const upright = (m: Mesh, deg: number) => size(set(m, [0, 0, 0], [0, 0, deg]), 0);
const teeth = sockets();
const measured = {
  bodyLength: near('body length', nose - tail, M.bodyLength, .05),
  skullLength: near('skull length', upright(bones.skull!, -SKULL_PITCH), M.skullLength, .02),
  skullWidth: near('skull width', size(bones.skull!, 2), M.skullWidth, .03),
  // From the jaw joint to the front; the piece behind the joint is not counted.
  jawLength: near('jaw length', Math.hypot(...bones['lower-jaw']!.position.reduce((best, v, i, p) => i % 3 === 0 && v > best[0]! ? [v, p[i + 1]!] : best, [-9, 0]).map((v, i) => v - JAW_JOINT[i]!)), M.jawLength, .05),
  femur: near('femur', size(femur(3000), 1), M.femur, .005),
  shank: near('lower leg', size(shank(3000), 1), M.shank, .005),
  metatarsus: near('foot bones', size(metatarsus(3000), 1), M.metatarsus, .005),
  humerus: near('humerus', along(bones['upper-arm']!, GLENOID, ELBOW), M.humerus, .012),
  forearm: near('forearm', along(bones.forearm!, ELBOW, WRIST), M.ulna, .025),
  hipJoint: near('hip joint', hip[1], M.hipHeight, .001),
  iliumTop: near('ilium top', box('hips').max[1], M.iliumTop, .06),
  tailShare: near('tail share', (-.52 - tail) / (nose - tail), .512, .01),
  tooth: near('single tooth', M.toothWithRoot, .30, .001),
  child: near('child', size(soft.child!, 1), M.child, .001),
  hatchling: near('hatchling', size(soft.hatchling!, 0), M.hatchling, .02),
  teeth: teeth.upper.length + teeth.lower.length,
};
if (box('tail-back').min[1] < 2.5) throw new Error('the tail must stay clear of the ground');
const lowest = Math.min(box('toes').min[1], box('toes-l').min[1]);
if (Math.abs(lowest) > .02) throw new Error(`feet off the ground: ${lowest}`);

// Poses: rigid moves about real joints.
const yaw = (deg: number, about: P3, p: P3): P3 => { const a = deg * Math.PI / 180, x = p[0] - about[0], z = p[2] - about[2]; return [about[0] + x * Math.cos(a) + z * Math.sin(a), p[1], about[2] - x * Math.sin(a) + z * Math.cos(a)]; };
/** Turn about `joint`, which itself is carried by a turn of `first` degrees about `base`. */
const carried = (joint: P3, total: number, base: P3, first: number) => { const q = yaw(first, base, joint); return { pivot: r3(joint), rotation: [0, total, 0] as P3, offset: r3(q.map((v, i) => v - joint[i]!) as P3) }; };
const rest = { right: { ...REST.right }, left: { ...REST.left } }, tailRoot: P3 = [-.52, 3.25, 0], tailMid: P3 = [box('tail-back').max[0], 3.0, 0], neckRoot: P3 = [2.75, 3.12, 0], atlas = skullPoint([.02, .20 * L, 0]);
const open = { pivot: r3(JAW_JOINT), rotation: [0, 0, -M.gape] as P3 }, turned = carried(atlas, 20, neckRoot, 7);
const poses: Record<string, unknown> = {
  'jaw-open': { duration: 1.2, 'lower-jaw': open, 'teeth-lower': open },
  'head-turn': { duration: 1.4, neck: { pivot: neckRoot, rotation: [0, 7, 0] }, ...Object.fromEntries(['skull', 'lower-jaw', 'teeth-upper', 'teeth-lower', 'replacement-tooth', 'brain-cavity', 'eye-socket-eye', 'eye-socket-eye-l'].map(id => [id, turned])) },
};
// Three of the four moments are shown; the fourth is the second with the legs exchanged.
STEPS.slice(0, 3).forEach((s, i) => {
  const now = step(i);
  poses[`step-${i + 1}`] = { duration: .9, ...legEntries(rest.right, now.right), ...legEntries(rest.left, now.left, '-l'), 'tail-front': { pivot: tailRoot, rotation: [0, s.tail, 0] }, 'tail-back': carried(tailMid, s.tail * 2, tailRoot, s.tail) };
});

const labels: Record<string, P3> = {
  skull: skullPoint([.62 * L, .30 * L, .16 * L]), 'lower-jaw': skullPoint([.42 * L, -.16 * L, .20 * L]), 'teeth-upper': skullPoint([.72 * L, -.06 * L, .17 * L]), 'teeth-lower': skullPoint([.80 * L, -.10 * L, .12 * L]),
  neck: [3.50, 3.72, .1], back: [1.55, 3.62, 0], ribs: [1.55, 2.55, .74], hips: [.10, 3.45, .30], 'tail-front': [-1.9, 3.12, .1], 'tail-back': [-5.0, 3.08, .05], shoulder: [2.05, 2.70, .60],
  'single-tooth': [PLACES.tooth[0], .86, PLACES.tooth[2]], child: [PLACES.child[0], 1.05, PLACES.child[2] + .01], 'body-skin': [-1.3, 3.05, .46],
};

const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene('t-rex');
doc.getRoot().getAsset().copyright = 'Original Atlas procedural model of an adult Tyrannosaurus rex, built from published measurements (scripts/geo/t-rex). CC0-1.0; https://creativecommons.org/publicdomain/zero/1.0/ . No scans or third-party meshes.';
const surface = (name: string, roughness: number) => doc.createMaterial(name).setRoughnessFactor(roughness).setMetallicFactor(0).setExtras({ atlasSurface: true });
const bone = surface('bone', .62), dentine = surface('tooth', .34), wet = surface('eye', .16), flesh = surface('soft', .72);
const hide = surface('skin', .78).setExtras({ atlasSurface: true, atlasMicrostructure: true });
const pebbles = doc.createTexture('pebble-scales').setMimeType('image/png').setImage(new Uint8Array(await pebbleNormals()));
hide.setNormalTexture(pebbles).setNormalScale(.55);
hide.getNormalTextureInfo()!.setWrapS(10497).setWrapT(10497);
const material = (id: string): Material => /^teeth|^replacement|^single/.test(id) ? dentine : id.startsWith('eye') ? wet : id === 'body-skin' ? hide : /muscle|brain|hatchling|child/.test(id) ? flesh : bone;
let triangles = 0;
for (const [id, m] of Object.entries(all)) {
  const g = id === 'body-skin' ? boxUV(m, .55) : m;
  const attr = (type: 'VEC2' | 'VEC3', v: number[]) => doc.createAccessor().setType(type).setArray(new Float32Array(v)).setBuffer(buffer);
  const prim = doc.createPrimitive().setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(g.index)).setBuffer(buffer)).setAttribute('POSITION', attr('VEC3', g.position)).setAttribute('NORMAL', attr('VEC3', g.normal)).setAttribute('COLOR_0', attr('VEC3', g.color)).setMaterial(material(id));
  if ('uv' in g) prim.setAttribute('TEXCOORD_0', attr('VEC2', g.uv as number[]));
  scene.addChild(doc.createNode(id).setMesh(doc.createMesh(id).addPrimitive(prim)).setExtras({ closed: true }));
  triangles += g.index.length / 3;
}
if (triangles > 295_000) throw new Error(`${triangles} triangles`);
await MeshoptEncoder.ready;
await doc.transform(dedup(), meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 14, quantizeNormal: 8, quantizeColor: 8 }));
for (const node of doc.getRoot().listNodes()) {
  const p = labels[node.getName()]; if (!p) continue;
  const t = node.getTranslation(), s = node.getScale();
  node.setExtras({ ...node.getExtras(), labelPoint: p.map((v, i) => round((v - t[i]!) / s[i]!)) });
}
const extensions = doc.getRoot().listExtensionsUsed().map(e => e.constructor as unknown as typeof Extension);
const bytes = await new NodeIO().registerExtensions(extensions).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).writeBinary(doc);
if (bytes.length > 4_000_000) throw new Error(`${bytes.length} bytes`);
fs.writeFileSync('public/models/t-rex.glb', bytes);
const points = { snout: round(nose), tailTip: round(tail), eye: r3(skullPoint(EYE)), nostril: r3(skullPoint(NOSTRIL)), jawJoint: r3(JAW_JOINT), glenoid: GLENOID, atlas: r3(atlas), ...PLACES };
fs.writeFileSync('scripts/geo/t-rex/rig.json', `${JSON.stringify({ measured, joints: { lengths: Object.fromEntries(Object.entries(J).map(([k, v]) => [k, round(v)])), rest }, points, triangles, poses }, null, 1)}\n`);
console.log(`t-rex.glb: ${triangles} triangles, ${bytes.length} bytes`, measured);
