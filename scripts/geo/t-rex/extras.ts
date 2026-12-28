/** The things that stand beside the animal, and the pebble texture of the skin. */
import sharp from 'sharp';
import { Bone, bounds, chain, ellipsoid, join, smooth, type Mesh, type P3, type Solid } from '../kits/bone-field';
import { tooth } from './skull';
import { M } from './measurements';

/** One long tooth, tip up, on a thin museum stand. The saw edge is drawn about ten times coarser than life so that it can be seen. */
export function singleTooth([x, y, z]: P3): Mesh {
  const crown = M.crownMax, root = M.toothWithRoot - crown, stand = .62, rod = x - .016;
  const t = tooth({ at: [x, y + stand + root, z], h: crown, len: .062, wid: .043, root, down: -1, yaw: 0, curl: .30, rings: 150, radial: 28, serrate: { pitch: .0042, depth: .0013 } });
  const b = new Bone(.007, 0, 40, 0);
  b.add([chain([[rod, y + .02, z], [rod, y + stand + .012, z]], .008), ellipsoid([rod, y + .004, z], [.12, .018, .12])], .02);
  const s = b.mesh(900);
  return join([t, { ...s, color: s.color.map(c => c * .42) }]);
}
/** A flat outline of a nine-year-old, no face, facing the viewer. */
export function child([x, y, z]: P3): Mesh {
  const c = (path: [number, number][], r: number[]): Solid => chain(path.map(([u, v]) => [u, v, 0] as P3), r, { n: 22 });
  const body: [Solid, number][] = [
    [c([[0, .74], [0, .92], [0, 1.03]], [.098, .100, .092]), 0], [c([[-.075, 1.045], [.075, 1.045]], [.042, .042]), .05], [c([[0, 1.05], [0, 1.14]], [.034, .032]), .03],
    [ellipsoid([0, 1.225, 0], [.078, .105, .09]), .02],
    ...[1, -1].flatMap((k): [Solid, number][] => [
      [c([[.108 * k, 1.045], [.160 * k, .83], [.178 * k, .64]], [.037, .029, .022]), .02], [ellipsoid([.184 * k, .585, 0], [.022, .046, .03]), .015],
      [c([[.056 * k, .74], [.074 * k, .42], [.080 * k, .07]], [.066, .046, .033]), .03], [ellipsoid([.092 * k, .032, 0], [.046, .032, .05]), .02],
    ]),
  ];
  const b = new Bone(.0062, 0, 40, 0);
  for (const [s, k] of body) b.add({ ...s, d: (u, v) => s.d(u, v, 0) }, k);
  b.cut({ d: (_u, _v, w) => .009 - Math.abs(w), lo: [-.4, -.1, -.4], hi: [.4, 1.5, .4] }, 0);
  const m = b.mesh(1500), e = bounds(m), f = M.child / (e.max[1] - e.min[1]), w = (e.max[2] - e.min[2]) / 2 || 1;
  for (let i = 0; i < m.position.length; i += 3) { m.position[i] = x + m.position[i]! * f; m.position[i + 1] = y + (m.position[i + 1]! - e.min[1]) * f; m.position[i + 2] = z + m.position[i + 2]! / w * .009; }
  return { ...m, color: m.color.map(() => 1) };
}

/** Normal map of small rounded scales (cells of uneven size, no overlap), seamless. */
export async function pebbleNormals(size = 512, cells = 15): Promise<Buffer> {
  const rand = (i: number, j: number, k: number) => { const s = Math.sin(((i + cells) % cells) * 127.1 + ((j + cells) % cells) * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size * cells, v = y / size * cells, iu = Math.floor(u), iv = Math.floor(v); let a = 9, b = 9;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const d = Math.hypot(iu + i + .12 + .76 * rand(iu + i, iv + j, 0) - u, iv + j + .12 + .76 * rand(iu + i, iv + j, 1) - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    h[y * size + x] = smooth(0, .34, b - a) * (1 - .35 * a * a);
  }
  const px = Buffer.alloc(size * size * 3), at = (x: number, y: number) => h[((y + size) % size) * size + (x + size) % size]!;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (at(x - 1, y) - at(x + 1, y)) * 2.4, dy = (at(x, y - 1) - at(x, y + 1)) * 2.4, l = Math.hypot(dx, dy, 1), o = (y * size + x) * 3;
    px[o] = Math.round((dx / l * .5 + .5) * 255); px[o + 1] = Math.round((-dy / l * .5 + .5) * 255); px[o + 2] = Math.round((1 / l * .5 + .5) * 255);
  }
  return sharp(px, { raw: { width: size, height: size, channels: 3 } }).png({ compressionLevel: 9, palette: false }).toBuffer();
}
/** Box projection: every triangle takes its coordinates from the axis it faces most. `tile` = metres per repeat. */
export function boxUV(m: Mesh, tile: number): Mesh & { uv: number[] } {
  const out = { position: [] as number[], normal: [] as number[], color: [] as number[], index: [] as number[], uv: [] as number[] }, seen = new Map<string, number>();
  for (let i = 0; i < m.index.length; i += 3) {
    const tri = m.index.slice(i, i + 3), n = [0, 1, 2].map(a => Math.abs(tri.reduce((s, j) => s + m.normal[j * 3 + a]!, 0))), axis = n[2]! >= n[0]! && n[2]! >= n[1]! ? 2 : n[0]! >= n[1]! ? 0 : 1;
    for (const j of tri) {
      const key = `${j}/${axis}`; let k = seen.get(key);
      if (k === undefined) { k = seen.size; seen.set(key, k); const p = m.position.slice(j * 3, j * 3 + 3); out.position.push(...p); out.normal.push(...m.normal.slice(j * 3, j * 3 + 3)); out.color.push(...m.color.slice(j * 3, j * 3 + 3)); out.uv.push(...(axis === 2 ? [p[0]! / tile, p[1]! / tile] : axis === 0 ? [p[2]! / tile, p[1]! / tile] : [p[0]! / tile, p[2]! / tile])); }
      out.index.push(k);
    }
  }
  return out;
}
