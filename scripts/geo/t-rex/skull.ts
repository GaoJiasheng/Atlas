/** Skull, lower jaw and teeth. `s` runs 0 (snout tip) → 1 (rear), heights and
 * half-widths are fractions of skull length; the layout of the openings follows
 * the published description of adult Tyrannosaurus skulls (docs/98 P3): narrow
 * domed snout, wide rear, keyhole orbit, pinched lower temporal opening. */
import { Bone, chain, clamp, curve, ellipsoid, lerp, noise, place, polygonDistance, roundOutline, smax, smooth, type Mesh, type P3, type Solid, type XY } from '../kits/bone-field';
import { M } from './measurements';

export const L = M.skullLength;
const X = (s: number) => (1 - s) * L;
export const top = curve([[0, .085], [.012, .15], [.05, .205], [.1, .238], [.2, .275], [.3, .302], [.4, .325], [.47, .342], [.53, .366], [.6, .378], [.7, .380], [.8, .378], [.88, .372], [.95, .345], [1, .29]]);
export const bottom = curve([[0, .035], [.05, .012], [.12, 0], [.22, -.020], [.32, -.022], [.42, -.002], [.5, .022], [.58, .034], [.66, .016], [.75, -.004], [.85, -.02], [.93, -.044], [1, -.02]]);
const halfBottom = curve([[0, .050], [.03, .082], [.1, .104], [.2, .119], [.3, .132], [.4, .150], [.5, .185], [.6, .245], [.7, .305], [.8, .342], [.88, .3537], [.95, .340], [1, .315]]);
const halfTop = curve([[0, .025], [.05, .040], [.2, .052], [.35, .060], [.45, .080], [.52, .125], [.6, .150], [.68, .180], [.76, .180], [.88, .195], [.95, .205], [1, .19]]);
export function halfWidth(s: number, v: number) { const p = lerp(3.2, 1.35, smooth(.45, .75, s)); return lerp(halfBottom(s), halfTop(s), Math.pow(clamp(v, 0, 1), p)) * (1 - .10 * smooth(.25, 0, v) * smooth(.5, .3, s)); }

const O = {
  naris: [[.040, .125], [.045, .160], [.070, .192], [.105, .205], [.118, .190], [.100, .160], [.075, .130]] as XY[],
  maxillary: [[.232, .125], [.240, .163], [.268, .178], [.295, .160], [.297, .125], [.268, .108]] as XY[],
  antorbital: [[.322, .098], [.330, .160], [.365, .222], [.415, .243], [.455, .226], [.468, .150], [.470, .100], [.410, .080]] as XY[],
  fossa: [[.190, .085], [.200, .170], [.260, .215], [.360, .262], [.440, .275], [.485, .240], [.490, .070], [.400, .035], [.280, .060]] as XY[],
  orbit: [[.560, .078], [.545, .140], [.531, .215], [.538, .275], [.572, .308], [.612, .304], [.638, .268], [.632, .222], [.606, .170], [.592, .100], [.578, .074]] as XY[],
  temporal: [[.722, .048], [.702, .130], [.698, .230], [.722, .296], [.780, .314], [.838, .292], [.850, .240], [.806, .196], [.812, .158], [.868, .112], [.878, .062], [.810, .036]] as XY[],
};
/** Prism through the side walls, in skull space; starts at |z| = `from`. */
const window3 = (poly: XY[], from: number): Solid => {
  const p = roundOutline(poly).map(([s, y]) => [X(s), y * L] as XY), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  return { d: (x, y, z) => Math.max(polygonDistance(p, x, y), from * L - Math.abs(z)), lo: [Math.min(...xs), Math.min(...ys), -.6], hi: [Math.max(...xs), Math.max(...ys), .6] };
};
const pt = (s: number, y: number, z: number): P3 => [X(s), y * L, z * L];
const both = (f: (k: number) => Solid[]) => [...f(1), ...f(-1)];
const fossaPoly = roundOutline(O.fossa).map(([s, y]) => [X(s), y * L] as XY);

/** Sutures: darker hairlines where two skull bones meet. */
const seams: XY[][] = [
  [[.105, -.01], [.118, .06], [.128, .12], [.150, .175], [.185, .215]], [[.185, .222], [.30, .262], [.40, .286], [.47, .300]],
  [[.415, .028], [.47, .050], [.52, .055], [.56, .045]], [[.50, .335], [.515, .30], [.53, .29]], [[.65, .045], [.665, .11], [.655, .17]], [[.70, .03], [.75, .018], [.80, .012]], [[.70, .325], [.74, .338], [.79, .345]], [[.83, .27], [.86, .235], [.885, .19]],
];
function seamTone(s: number, y: number) {
  let d = 1;
  for (const line of seams) for (let i = 1; i < line.length; i++) { const [ax, ay] = line[i - 1]!, [bx, by] = line[i]!, ex = bx - ax, ey = by - ay, t = clamp(((s - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0, 1); d = Math.min(d, Math.hypot(s - ax - ex * t, y - ay - ey * t)); }
  return 1 - .30 * smooth(.008, .002, d + .002 * noise(s * 90, y * 90, 3));
}

export function cranium(tris: number): Mesh {
  const shell: Solid = {
    d: (x, y, z) => {
      const s = 1 - x / L, Y = y / L, yt = top(s), yb = bottom(s), v = (Y - yb) / (yt - yb), w = halfWidth(s, v);
      let d = smax(Math.abs(z) - w * L, Math.max(y - (yt - .02 * (Math.abs(z) / L / Math.max(.03, halfTop(s))) ** 2) * L, yb * L - y), .075);
      d = smax(d, Math.max(x - L, -x), .07);
      const f = polygonDistance(fossaPoly, x, y); d += .014 * smooth(.004, -.03, f) * smooth(.04, .08, Math.abs(z) / L);
      // Alveolar margin scalloped between tooth sockets.
      if (s < .5) d += .004 * (1 + Math.cos(s * 2 * Math.PI / .0335)) * smooth(yb + .03, yb, Y);
      return d;
    }, lo: [0, -.06 * L, -.36 * L], hi: [L, .39 * L, .36 * L],
  };
  // Hollow: the walls keep a set thickness, the tooth-bearing margin stays solid.
  const inner: Solid = {
    d: (x, y, z) => {
      const s = 1 - x / L, floor = bottom(s) + lerp(.105, .024, smooth(.48, .60, s));
      return Math.max(shell.d(x, y, z) + lerp(.044, .034, smooth(.3, .6, s)), floor * L - y);
    }, lo: shell.lo, hi: shell.hi,
  };
  const rear = (poly: XY[], k: number): Solid => { const p = roundOutline(poly).map(([z, y]) => [z * L, y * L] as XY); return { d: (x, y, z) => Math.max(polygonDistance(p, z * k, y), x - .16 * L), lo: [-.05, -.13 * L, k > 0 ? 0 : -.26 * L], hi: [.17 * L, .30 * L, k > 0 ? .26 * L : 0] }; };
  // Side view of the rear edge: the cheek steps forward between the jaw joint and the squamosal.
  const back = curve([[-.06, .985], [.02, .955], [.10, .925], [.18, .895], [.26, .935], [.33, .985], [.42, .985]]);
  const step: Solid = { d: (x, y, z) => Math.max(x - (1 - back(y / L)) * L, .17 * L - Math.abs(z)), lo: [-.05, -.08 * L, -.36 * L], hi: [.12 * L, .42 * L, .36 * L] };
  const b = new Bone(.0072, .0022, 52);
  b.add(shell, 0);
  b.cut(inner, .02);
  b.cut(step, .03);
  // Bones inside and behind the open temporal region.
  b.add([ellipsoid(pt(.86, .245, 0), [.15 * L, .078 * L, .066 * L]), chain([pt(.50, .30, 0), pt(.66, .285, 0), pt(.80, .26, 0)], [.03, .05, .07], { flat: .8 })], .04);
  b.add(both(k => [
    chain([pt(.955, .235, .05 * k), pt(.968, .215, .15 * k), pt(.965, .185, .255 * k)], [.055, .045, .040], { flat: .6, up: [1, 0, 0] }), // paroccipital process
    chain([pt(.90, .235, .245 * k), pt(.925, .12, .268 * k), pt(.945, .02, .275 * k), pt(.945, -.045, .272 * k)], [.035, .032, .042, .048], { flat: .8, up: [1, 0, 0] }), // quadrate
    chain([pt(.945, -.050, .225 * k), pt(.945, -.052, .32 * k)], [.034, .034]),
    chain([pt(.72, .16, .055 * k), pt(.66, .10, .085 * k), pt(.80, .02, .20 * k)], [.018, .022, .02], { flat: .5 }), // pterygoid
    chain([pt(.16, .055, .045 * k), pt(.36, .06, .06 * k), pt(.58, .07, .10 * k), pt(.72, .08, .09 * k)], [.022, .03, .03, .018], { flat: .45, up: [0, 1, 0] }), // palate
  ]), .03);
  // Openings.
  b.cut([window3(O.naris, .022), window3(O.maxillary, .05), window3(O.antorbital, .02), window3(O.orbit, .045), window3(O.temporal, .085)], .014);
  b.cut(both(k => [
    { d: (x, y, z) => { const e = Math.hypot((x - X(.795)) / (.062 * L), (z - .098 * L * k) / (.058 * L)); return Math.max((e - 1) * .058 * L, .285 * L - y); }, lo: [X(.87), .27 * L, k > 0 ? .02 * L : -.17 * L], hi: [X(.72), .42 * L, k > 0 ? .17 * L : -.02 * L] } as Solid, // supratemporal
    rear([[.060, -.12], [.058, .02], [.085, .150], [.150, .158], [.222, .140], [.240, .02], [.236, -.12]], k), // either side of the braincase, under the paroccipital process
    rear([[.075, .262], [.085, .292], [.150, .285], [.175, .245], [.120, .240]], k),
    ellipsoid(pt(.77, .0, .205 * k), [.115 * L, .07 * L, .075 * L]), // passage of the jaw muscles
  ]), .02);
  // Rugosities, crests, hornlets.
  b.add([place(ellipsoid([0, 0, 0], [.035 * L, .062 * L, .195 * L]), pt(.935, .335, 0), [0, 0, 16]), chain([pt(.70, .372, 0), pt(.80, .374, 0), pt(.90, .385, 0)], [.018, .024, .03])], .035); // nuchal and sagittal crests
  b.add(both(k => [
    place(ellipsoid([0, 0, 0], [.050 * L, .020 * L, .026 * L]), pt(.515, .350, .110 * k), [10 * k, 0, 10]),
    ellipsoid(pt(.655, .322, .178 * k), [.045 * L, .030 * L, .024 * L]),
    chain([pt(.665, .28, .205 * k), pt(.668, .18, .243 * k), pt(.655, .09, .262 * k)], [.030, .024, .026], { flat: .8 }),
    chain([pt(.505, .30, .135 * k), pt(.505, .18, .165 * k), pt(.515, .07, .195 * k)], [.030, .026, .030], { flat: .8 }),
    ellipsoid(pt(.600, .030, .238 * k), [.035 * L, .022 * L, .018 * L]),
  ]), .035);
  for (let i = 0; i < 34; i++) { const s = .13 + .33 * ((i * .618) % 1), z = .042 * (((i * .381) % 1) * 2 - 1), q = .6 + .7 * ((i * .27) % 1); b.add(ellipsoid(pt(s, top(s) - .006 - .12 * z * z / .04, z), [.020 * L * q, .008 * L, .010 * L * q]), .022); }
  b.add([chain([pt(.90, .195, 0), pt(.965, .185, 0)], [.07, .05]), chain([pt(.90, .15, .03), pt(.925, .06, .055)], [.04, .035]), chain([pt(.90, .15, -.03), pt(.925, .06, -.055)], [.04, .035])], .03); // basicranium
  b.add(ellipsoid(pt(.985, .190, 0), [.034, .036, .040]), .02); // occipital condyle
  b.cut(ellipsoid(pt(.985, .232, 0), [.05, .020, .022]), .006); // foramen magnum
  // Nerve openings along the lip margin.
  for (let i = 0; i < 13; i++) for (const k of [1, -1]) { const s = .055 + i * .032, y = bottom(s) + .040 + .006 * Math.sin(i * 2.1), v = (y - bottom(s)) / (top(s) - bottom(s)); b.cut(ellipsoid(pt(s, y, halfWidth(s, v) * k), [.0075, .0065, .011]), .004); }
  return b.mesh(tris, p => seamTone(1 - p[0] / L, p[1] / L));
}

const jt = curve([[.01, -.080], [.05, -.076], [.15, -.092], [.28, -.103], [.4, -.094], [.5, -.072], [.6, -.036], [.67, -.006], [.74, -.002], [.83, -.026], [.9, -.066], [.98, -.082]]);
const jb = curve([[.01, -.125], [.05, -.165], [.15, -.198], [.28, -.216], [.42, -.228], [.55, -.254], [.67, -.274], [.78, -.262], [.88, -.208], [.98, -.150]]);
const jz = curve([[.01, .020], [.05, .058], [.12, .079], [.25, .102], [.4, .132], [.5, .162], [.6, .208], [.72, .262], [.85, .284], [.98, .272]]);
const jh = curve([[.01, .018], [.06, .030], [.3, .031], [.5, .026], [.65, .017], [.8, .018], [.9, .030], [.98, .026]]);
export const jawPivot: P3 = pt(.945, -.055, 0);
export function mandible(tris: number): Mesh {
  const b = new Bone(.0068, .0020, 52);
  b.add(both(k => [{
    d: (x, y, z) => { const s = clamp(1 - x / L, 0, 1), Y = y / L, a = jt(s), c = jb(s), v = clamp((Y - c) / (a - c), 0, 1), zc = jz(s) - .012 * (1 - v), h = jh(s) * (.72 + .5 * Math.sin(Math.PI * clamp(v, 0, 1))); return smax(smax(Math.abs(z * k - zc * L) - h * L, Math.max(y - a * L, c * L - y), .035), Math.max(x - X(.018), X(.985) - x), .03); },
    lo: [X(.985), -.29 * L, k > 0 ? 0 : -.36 * L], hi: [X(.018), .01 * L, k > 0 ? .36 * L : 0],
  } as Solid,
    chain([pt(.60, -.075, .235 * k), pt(.73, -.055, .288 * k), pt(.86, -.070, .305 * k)], [.012, .022, .020], { flat: .7 }), // surangular shelf
    chain([pt(.945, -.092, .225 * k), pt(.945, -.092, .315 * k)], [.040, .040], { flat: .7, up: [0, 1, 0] }),
    chain([pt(.95, -.105, .27 * k), pt(.992, -.118, .262 * k)], [.040, .022]),
  ]), .025);
  b.add(ellipsoid(pt(.045, -.138, 0), [.045 * L, .034 * L, .045 * L]), .04);
  b.cut(both(k => [
    ellipsoid(pt(.665, -.150, .26 * k), [.030 * L, .018 * L, .10 * L]), ellipsoid(pt(.808, -.080, .30 * k), [.016 * L, .013 * L, .10 * L]),
    ellipsoid(pt(.945, -.046, .27 * k), [.040, .024, .09]),
    ellipsoid(pt(.73, -.085, .215 * k), [.10 * L, .050 * L, .030 * L]),
  ]), .012);
  for (let i = 0; i < 13; i++) for (const k of [1, -1]) { const s = .05 + i * .035; b.cut(ellipsoid(pt(s, jt(s) - .030, (jz(s) + jh(s) * 1.15) * k), [.0075, .006, .011]), .004); }
  const seam: XY[] = [[.50, -.08], [.54, -.13], [.56, -.17], [.60, -.20], [.64, -.262]], seam2: XY[] = [[.60, -.18], [.70, -.175], [.80, -.165], [.90, -.15]];
  return b.mesh(tris, p => { const s = 1 - p[0] / L, y = p[1] / L; let d = 1; for (const l of [seam, seam2]) for (let i = 1; i < l.length; i++) { const [ax, ay] = l[i - 1]!, [bx, by] = l[i]!, ex = bx - ax, ey = by - ay, t = clamp(((s - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0, 1); d = Math.min(d, Math.hypot(s - ax - ex * t, y - ay - ey * t)); } return 1 - .3 * smooth(.008, .002, d); });
}

/** One recurved tooth: `h` crown height, `len` × `wid` base, `root` length above the gum line. `down` = ±1 crown direction. */
export function tooth(o: { at: P3; h: number; len: number; wid: number; root: number; down: 1 | -1; yaw: number; lean?: number; curl?: number; sweep?: number; rings?: number; radial?: number; serrate?: { pitch: number; depth: number } }): Mesh {
  const { at, h, len, wid, root, down } = o, rings = o.rings ?? 8, radial = o.radial ?? 10, rootRings = root > 0 ? Math.max(3, Math.round(rings * .5)) : 0, curl = o.curl ?? .30, cy = Math.cos(o.yaw), sy = Math.sin(o.yaw), by = Math.cos(o.sweep ?? o.yaw), bz = Math.sin(o.sweep ?? o.yaw);
  const m: Mesh = { position: [], normal: [], color: [], index: [] }, rows: P3[][] = [];
  const frame = (t: number) => { // t: −1 root end … 0 gum line … 1 tip
    const y = t >= 0 ? t * h : t * root, bend = t >= 0 ? -curl * h * t * t : -.10 * root * t * t, taper = t >= 0 ? Math.pow(Math.max(0, 1 - Math.pow(t, 1.75)), .72) : 1 + .06 * Math.sin(-t * Math.PI) - .42 * t * t;
    return { y, bend, a: len / 2 * taper, b: wid / 2 * taper };
  };
  const ts: number[] = []; for (let i = rootRings; i > 0; i--) ts.push(-i / rootRings); for (let i = 0; i <= rings; i++) ts.push(i / rings);
  for (const t of ts) {
    const f = frame(t), row: P3[] = [];
    for (let j = 0; j < radial; j++) {
      const q = j / radial * Math.PI * 2, c = Math.cos(q), s = Math.sin(q);
      let a = f.a * c, b = f.b * Math.sign(s) * Math.abs(s) ** .92;
      if (o.serrate && t > .06 && t < .96 && Math.abs(c) > .999) a += Math.sign(c) * o.serrate.depth * (.35 + .65 * Math.abs(Math.sin(Math.PI * t * h / o.serrate.pitch)));
      const x = a, z = b, lean = (o.lean ?? 0) * f.y;
      row.push([at[0] + x * cy - (z + lean) * sy + f.bend * by, at[1] - down * f.y, at[2] + x * sy + (z + lean) * cy + f.bend * bz]);
    }
    rows.push(row);
  }
  const flip = down === 1;
  const tri = (a: number, b: number, c: number) => m.index.push(a, flip ? b : c, flip ? c : b);
  rows.forEach((row, i) => { const t = ts[i]!; for (const p of row) { m.position.push(...p); m.normal.push(0, 0, 0); const v = t < 0 ? .62 + .08 * noise(p[0] * 60, p[1] * 60, p[2] * 60) : lerp(.80, 1, smooth(0, .35, t)) * (.95 + .05 * noise(p[0] * 80, p[1] * 25, p[2] * 80)); m.color.push(v, v * (t < 0 ? .93 : .985), v * (t < 0 ? .82 : .95)); } });
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < radial; j++) { const a = i * radial + j, b = i * radial + (j + 1) % radial, c = a + radial, d = b + radial; tri(a, c, b); tri(b, c, d); }
  if (root > 0) { const c = m.position.length / 3, y = rows[0]!; m.position.push(...[0, 1, 2].map(k => y.reduce((q, p) => q + p[k]!, 0) / radial)); m.normal.push(0, 0, 0); m.color.push(.4, .37, .32); for (let j = 0; j < radial; j++) tri(j, (j + 1) % radial, c); }
  // Smooth normals.
  for (let i = 0; i < m.index.length; i += 3) { const [a, b, c] = m.index.slice(i, i + 3).map(k => m.position.slice(k * 3, k * 3 + 3)) as [P3, P3, P3], u = b.map((v, k) => v - a[k]!) as P3, w = c.map((v, k) => v - a[k]!) as P3, n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const k of m.index.slice(i, i + 3)) for (let q = 0; q < 3; q++) m.normal[k * 3 + q]! += n[q]!; }
  for (let i = 0; i < m.normal.length; i += 3) { const l = Math.hypot(m.normal[i]!, m.normal[i + 1]!, m.normal[i + 2]!) || 1; for (let q = 0; q < 3; q++) m.normal[i + q]! /= l; }
  return m;
}
export interface Socket { at: P3; h: number; len: number; wid: number; yaw: number; sweep: number; root: number; side: 1 | -1 }
/** 4 + 12 upper, 13 lower on each side: 58 teeth. Uneven heights: some are still growing in. */
export function sockets(): { upper: Socket[]; lower: Socket[] } {
  const upper: Socket[] = [], lower: Socket[] = [];
  for (const side of [1, -1] as const) {
    const pre = [[.034, .015], [.040, .039], [.055, .057], [.078, .069]], ph = [.055, .068, .074, .070];
    pre.forEach(([s, z], i) => upper.push({ at: pt(s!, bottom(s!) + .012, z! * side), h: ph[i]!, len: .030, wid: .026, yaw: side * -(1.25 - i * .33), sweep: 0, root: ph[i]! * 1.15, side }));
    const mh = [.098, .128, .142, M.crownMax, .124, .146, .118, .122, .090, .078, .055, .038];
    mh.forEach((h, i) => { const s = .106 + i * .0345, z = halfBottom(s) - .030; upper.push({ at: pt(s, bottom(s) + .012, z * side), h, len: .026 + h * .19, wid: .018 + h * .115, yaw: side * -.10, sweep: side * -.10, root: Math.min(h * 1.05, s < .30 ? .15 : .105), side }); });
    const lh = [.050, .078, .108, .118, .104, .122, .098, .106, .088, .082, .066, .052, .036];
    lh.forEach((h, i) => { const s = .042 + i * .0360, z = jz(s) - (i === 0 ? .008 : 0); lower.push({ at: pt(s, jt(s) - .012, z * side), h, len: .024 + h * .18, wid: .017 + h * .11, yaw: side * -(i < 2 ? .7 - i * .3 : .12), sweep: side * -.1, root: Math.min(h * 1.05, (jt(s) - jb(s)) * L - .035), side }); });
  }
  return { upper, lower };
}
