// Builds src/content/topics/flush-toilet/data/parts.json from the geometry below and the texts in part-text.json.
// Spec: docs/100-flush-toilet-content-spec.md §1.3, §3–§9 and §17 (what was built). Units metres, Y up,
// y = 0 the floor of the toilet's storey, z = 0 the plane the toilet is symmetrical about (and is cut along),
// the bowl towards +X, the cistern, wall and stacks towards −X.
// Run: node scripts/geo/flush-toilet/build-parts.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '../../../src/content/topics/flush-toilet/data/parts.json');
const text = JSON.parse(readFileSync(join(here, 'part-text.json'), 'utf8'));

const r = (v, d = 4) => Math.round(v * 10 ** d) / 10 ** d + 0;
const R = (p, d) => p.map((x) => r(x, d));
const box = (x0, x1, y0, y1, z0, z1) => ({ size: R([x1 - x0, y1 - y0, z1 - z0]), at: R([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]) });
const mat = (m) => (typeof m === 'string' ? { color: m } : { color: m[0], tint: m[1] });
const bevel = (b, bevelR, m) => ({ kind: 'bevelBox', size: b.size, bevel: bevelR, at: b.at, ...mat(m) });
const cyl = (axis, radius, length, at, m) => ({ kind: 'cylinder', size: [radius, radius, r(length)], at: R(at), ...(axis === 'y' ? {} : { rotation: axis === 'x' ? [0, 0, 90] : [90, 0, 0] }), ...mat(m) });
/** Outline in the XZ plane (points [x, z]) extruded vertically from y0 to y1. */
const prism = (shape, y0, y1, m, holes, bevelR) => ({ kind: 'extrude', shape: shape.map((p) => R(p)), ...(holes ? { holes: holes.map((h) => h.map((p) => R(p))) } : {}), depth: r(y1 - y0), ...(bevelR ? { bevel: bevelR } : {}), rotation: [90, 0, 0], at: R([0, (y0 + y1) / 2, 0]), ...mat(m) });
/** Outline in the XY plane, `depth` thick about z. */
const plate = (shape, depth, z, m, holes) => ({ kind: 'extrude', shape: shape.map((p) => R(p)), ...(holes ? { holes: holes.map((h) => h.map((p) => R(p))) } : {}), depth, at: [0, 0, z], ...mat(m) });
/** Lathe from absolute heights: `at` keeps the axis, the profile its own y. */
const lathe = (profile, x, z, m, more = {}) => ({ kind: 'lathe', profile: profile.map((p) => R(p)), segments: 48, at: [x, 0, z], ...mat(m), ...more });
/** Upright pipe of outer radius `ro`, wall `w`. `gap` = [direction, degrees]: an opening facing −x or +x. */
function pipe(x, z, ro, w, y0, y1, m, gap) {
  const ring = [[ro - w, y0], [ro, y0], [ro, y1], [ro - w, y1], [ro - w, y0]];
  // `arc` keeps the −Z side; a quarter turn moves the opening from +Z to the side asked for.
  return lathe(ring, x, z, m, { segments: 36, ...(gap ? { arc: 360 - gap[1], rotation: [0, gap[0] > 0 ? 90 : -90, 0] } : {}) });
}
function sweep(points, radius, m, more = {}) {
  const at = R(points[0]);
  return { kind: 'sweep', path: points.map((p) => R(p.map((v, i) => v - at[i]))), radius: Array.isArray(radius) ? R(radius) : r(radius), at, ...mat(m), ...more };
}
const hose = (points, radius, w, m, more = {}) => sweep(points, radius, m, { hollow: w, caps: 'flat', radial: 28, ...more });
const arc = (cx, cy, rad, a0, a1, n, z = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + rad * Math.cos(a), cy + rad * Math.sin(a), z]; });
const ellipse = (cx, cz, ax, az, n = 48) => Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * i) / n; return [cx + ax * Math.cos(a), cz + az * Math.sin(a)]; });
const circle = (cx, cz, rad, n = 28) => ellipse(cx, cz, rad, rad, n);
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** A drafting break line from x0 to x1 (inclusive). */
const zig = (x0, x1, y, up, n = 10) => Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y + (i % 2 === 0 ? 0 : up)]);

// ---------- the numbers the toilet hangs on (spec §1.3; the test recomputes the table from the same rules) ----------
export const WEIR = 0.2, LIP = 0.15, LOW = 0.14, FLOOR = 0.075; // heights: water stands level with the weir; the lip dips 50 mm under it
const BEND_TOP = 0.13; // where the rising leg's own water piece starts
const SUMP = 0.03, LEG = SUMP - 0.155, CROWN = LEG - 0.055, OUTLET = { x: -0.33, y: 0.19, r: 0.045 };
/** Inside of the bowl under water, [radius, height]: round, so that the volumes are exact. */
const BOWL = [[0, 0.075], [0.03, 0.076], [0.045, 0.085], [0.06, 0.15], [0.072, 0.2], [0.086, 0.235], [0.09, 0.245]];
/** Inside of the rising leg from BEND_TOP up; it narrows where the passage turns over the weir. */
const RISER = [[0, BEND_TOP], [0.0322, BEND_TOP], [0.0351, 0.14], [0.0375, 0.1575], [0.0375, 0.2], [0.036, 0.21], [0.033, 0.222], [0.028, 0.237], [0.026, 0.242]];
const CISTERN = { x: -0.2485, w: 0.135, d: 0.29, floor: 0.417 };
const MM_PER_L = 1 / (CISTERN.w * CISTERN.d); // millimetres of depth per litre: 0.001 m³ ÷ area × 1000

/** Volume (m³) of a lathe profile [r, y] from its foot up to height y. */
function volumeTo(profile, y) {
  let v = 0;
  for (let i = 1; i < profile.length; i++) {
    const [r0, y0] = profile[i - 1], [r1, y1] = profile[i];
    if (y1 <= y0 || y0 >= y) continue;
    const top = Math.min(y, y1), rt = r0 + ((r1 - r0) * (top - y0)) / (y1 - y0);
    v += (Math.PI * (top - y0) * (r0 * r0 + r0 * rt + rt * rt)) / 3;
  }
  return v;
}
const ml = (m3) => Math.round(m3 * 1e6);
const bowlMl = (rise) => ml(volumeTo(BOWL, WEIR + rise / 1000));
const legMl = (rise) => ml(volumeTo(RISER, WEIR + rise / 1000));

// ---------- colours ----------
const CHINA = ['enamel', '#dedbd2'], WHITE = ['plastic', '#e4e1d8'], BLUE = ['plastic', '#4d7f93'], GREY = ['plastic', '#8f9797'], PALE = ['plastic', '#b3b8b4'];
const CONCRETE = ['enamel', '#98938a'], SOIL = ['enamel', '#9a8769'], CLAY = ['enamel', '#8b8f8c'], WATER = ['membrane', '#6c919a'], SHEET = ['membrane', '#41626c'], PAPER = ['fabric', '#f4f1ea'];

const P = [];
const part = (id, group, primitive, more = {}) => P.push({ id, group, primitive, ...more });

// ---------- 01 cistern ----------
const HAIR = 0.0006; // the china stands this much clear of the water, so the two never share a face
const C = CISTERN, cx0 = C.x - C.w / 2 - HAIR, cx1 = C.x + C.w / 2 + HAIR, cz = C.d / 2 + HAIR, FULL = C.floor + (6 * MM_PER_L) / 1000;
part('cistern-body', 'cistern', bevel(box(cx1, cx1 + 0.009, 0.405, 0.76, -0.1575, 0.1575), 0.004, CHINA), {
  extra: [
    bevel(box(cx0 - 0.009, cx0, 0.405, 0.76, -0.1575, 0.1575), 0.004, CHINA),
    bevel(box(cx0 - 0.002, cx1 + 0.002, 0.405, 0.76, -0.1575, -cz), 0.004, CHINA), bevel(box(cx0 - 0.002, cx1 + 0.002, 0.405, 0.76, cz, 0.1575), 0.004, CHINA),
    // floor with the outlet hole and its raised seat
    prism(rect(cx0 - 0.002, cx1 + 0.002, -cz - 0.002, cz + 0.002), 0.405, C.floor - HAIR, CHINA, [circle(C.x, 0, 0.025)]),
    lathe([[0.025, C.floor - 0.001], [0.031, C.floor - 0.001], [0.028, 0.4225], [0.025, 0.4225], [0.025, C.floor - 0.001]], C.x, 0, WHITE),
  ],
  connects: ['cistern-lid', 'pan-body'], shell: true, castShadow: true, labelPoint: [cx1, 0.7, -0.08],
});
part('cistern-lid', 'cistern', bevel(box(cx0 - 0.014, cx1 + 0.014, 0.76, 0.78, -0.1625, 0.1625), 0.006, CHINA), { explode: { dir: [0, 1, 0], dist: 0.45 }, connects: ['cistern-body'], shell: true, castShadow: true, labelPoint: [C.x + 0.03, 0.78, -0.12] });
{
  // Two halves of one disc, the full flush the larger.
  const split = -0.007, rad = 0.023, a = Math.acos(split / rad);
  const seg = (from, to) => Array.from({ length: 19 }, (_, i) => { const t = from + ((to - from) * i) / 18; return [C.x + rad * Math.cos(t), rad * Math.sin(t)]; });
  part('full-button', 'cistern', prism(seg(-a + 0.05, a - 0.05), 0.777, 0.787, 'stainless'), { explode: { dir: [0, 1, 0], dist: 0.52 }, connects: ['flush-valve'], castShadow: false });
  part('half-button', 'cistern', prism(seg(a + 0.06, 2 * Math.PI - a - 0.06), 0.777, 0.787, 'stainless'), { explode: { dir: [0, 1, 0], dist: 0.52 }, connects: ['flush-valve'], castShadow: false });
}
part('cistern-water', 'cistern', { kind: 'box', size: [C.w, 0.2, C.d], at: R([C.x, C.floor + 0.1, 0]), ...mat(WATER) }, { connects: ['float', 'flush-valve'], castShadow: false, labelPoint: [C.x + 0.045, 0.5, -0.02] });
const VALVE_Z = -0.106;
part('stop-valve', 'cistern', lathe([[0, 0], [0.018, 0], [0.018, 0.006], [0.009, 0.01], [0.009, 0.045], [0.012, 0.048], [0.012, 0.075], [0, 0.075]], -0.36, -0.215, 'stainless', { at: [-0.36, 0.18, -0.215], rotation: [0, 0, -90] }), {
  extra: [cyl('y', 0.0075, 0.03, [-0.3, 0.198, -0.215], 'stainless'), cyl('z', 0.006, 0.03, [-0.3, 0.18, -0.192], 'stainless'), bevel(box(-0.316, -0.284, 0.172, 0.188, -0.18, -0.172), 0.003, 'stainless')],
  explode: { dir: [-1, 0, 0], dist: 0.15 }, connects: ['inlet-hose'], castShadow: false,
});
part('inlet-hose', 'cistern', sweep([[-0.3, 0.212, -0.215], [-0.298, 0.27, -0.213], [-0.262, 0.33, -0.16], [C.x, 0.37, VALVE_Z - 0.002], [C.x, 0.406, VALVE_Z]], 0.007, 'stainless', { caps: 'flat', radial: 14, rings: { every: 0.006, depth: 0.12 } }), { explode: { dir: [-1, 0, 0], dist: 0.15 }, connects: ['stop-valve', 'fill-valve'], castShadow: false });
part('fill-valve', 'cistern', lathe([[0, 0.398], [0.013, 0.398], [0.013, 0.41], [0.018, C.floor], [0.018, 0.424], [0.011, 0.428], [0.011, 0.635], [0.02, 0.64], [0.022, 0.672], [0.014, 0.682], [0, 0.682]], C.x, VALVE_Z, WHITE), {
  // the lever on top, its far end over the float's rod; and the small outlet pipe that fills the tank quietly from low down
  extra: [bevel(box(C.x - 0.006, C.x + 0.052, 0.682, 0.689, VALVE_Z - 0.006, VALVE_Z + 0.006), 0.002, WHITE), sweep([[C.x - 0.02, 0.652, VALVE_Z], [C.x - 0.036, 0.648, VALVE_Z], [C.x - 0.042, 0.62, VALVE_Z], [C.x - 0.042, 0.45, VALVE_Z]], 0.005, WHITE, { caps: 'flat', radial: 12 })],
  explode: { dir: [0, 0, -1], dist: 0.18 }, connects: ['inlet-hose', 'float'], castShadow: false,
});
const FLOAT_Y = FULL - 0.034; // foot of the float when the tank is full: 34 of its 55 mm under water
part('float', 'cistern', lathe([[0.0125, FLOAT_Y], [0.029, FLOAT_Y], [0.031, FLOAT_Y + 0.004], [0.031, FLOAT_Y + 0.05], [0.028, FLOAT_Y + 0.055], [0.0125, FLOAT_Y + 0.055], [0.0125, FLOAT_Y]], C.x, VALVE_Z, BLUE), {
  extra: [cyl('y', 0.0022, 0.0735, [C.x + 0.024, FLOAT_Y + 0.055 + 0.0365, VALVE_Z], WHITE)],
  explode: { dir: [0, 0, -1], dist: 0.26 }, connects: ['fill-valve', 'cistern-water', 'adjusting-screw'], castShadow: false, labelPoint: [C.x + 0.031, FLOAT_Y + 0.03, VALVE_Z],
});
part('adjusting-screw', 'cistern', cyl('y', 0.0032, 0.034, [C.x + 0.024, 0.68, VALVE_Z], 'brass'), { extra: [cyl('y', 0.0062, 0.005, [C.x + 0.024, 0.699, VALVE_Z], 'brass')], explode: { dir: [0, 0, -1], dist: 0.26 }, connects: ['fill-valve', 'float'], castShadow: false });
part('flush-valve', 'cistern', lathe([[0.0155, 0.4275], [0.033, 0.4275], [0.033, 0.433], [0.02, 0.437], [0.02, 0.452], [0.03, 0.456], [0.03, 0.498], [0.0155, 0.502], [0.0155, 0.4275]], C.x, 0, WHITE), {
  // the two pull rods that go up into the housing under the buttons
  extra: [cyl('y', 0.0025, 0.22, [C.x + 0.0205, 0.608, -0.008], WHITE), cyl('y', 0.0025, 0.22, [C.x - 0.0205, 0.608, -0.008], WHITE)],
  explode: { dir: [0, 1, 0], dist: 0.22 }, connects: ['valve-seal', 'overflow-tube', 'full-button', 'half-button', 'flushway'], castShadow: false, labelPoint: [C.x + 0.03, 0.478, -0.004],
});
part('valve-housing', 'cistern', lathe([[0.026, 0.68], [0.03, 0.68], [0.03, 0.752], [0.024, 0.76], [0.02, 0.76], [0.026, 0.75], [0.026, 0.68]], C.x, 0, WHITE), { explode: { dir: [0, 1, 0], dist: 0.24 }, connects: ['flush-valve', 'full-button', 'half-button'], castShadow: false, labelPoint: [C.x + 0.03, 0.71, -0.004] });
part('valve-seal', 'cistern', lathe([[0.0155, 0.4225], [0.0335, 0.4225], [0.0335, 0.4275], [0.0155, 0.4275], [0.0155, 0.4225]], C.x, 0, 'rubber'), { explode: { dir: [0, 1, 0], dist: 0.16 }, connects: ['flush-valve'], castShadow: false, labelPoint: [C.x + 0.0335, 0.425, -0.004] });
part('overflow-tube', 'cistern', lathe([[0.0125, 0.418], [0.0152, 0.418], [0.0152, FULL + 0.02], [0.0125, FULL + 0.02], [0.0125, 0.418]], C.x, 0, WHITE), { explode: { dir: [0, 1, 0], dist: 0.22 }, connects: ['flush-valve'], castShadow: false, labelPoint: [C.x + 0.015, FULL + 0.012, -0.004] });
part('coupling-seal', 'cistern', lathe([[0.029, 0.3955], [0.05, 0.3955], [0.05, 0.405], [0.029, 0.405], [0.029, 0.3955]], C.x, 0, 'rubber'), { explode: { dir: [0, 1, 0], dist: 0.08 }, connects: ['cistern-body', 'flushway'], castShadow: false, labelPoint: [C.x + 0.05, 0.4, -0.004] });

// ---------- 02 pan and trap ----------
const RIM = { x: 0.09, ax: 0.245, az: 0.18, y: 0.4 };
const smooth = (t, m0, m1) => { const t2 = t * t, t3 = t2 * t; return (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) + (t3 - t2) * m1; };
{
  // Outer body: a level sweep from the foot to the rim, open towards the back where the bend comes through.
  const K = r(RIM.az / RIM.ax); // the section is drawn round and squeezed across the toilet
  const foot = [[0.0, 0.03, 0.148], [0.05, 0.03, 0.142], [0.13, 0.033, 0.141], [0.21, 0.044, 0.158], [0.28, 0.063, 0.193], [0.335, 0.082, 0.229], [0.37, 0.09, 0.243], [0.4, RIM.x, RIM.ax]];
  part('pan-body', 'pan', { kind: 'sweep', path: foot.map(([y, x]) => R([x, y, 0])), radius: foot.map((p) => r(p[2])), section: { u: 52 }, up: [1, 0, 0], level: true, hollow: 0.009, caps: 'flat', radial: 48, segments: 28, at: [0, 0, 0], scale: [1, 1, K], ...mat(CHINA) }, {
    extra: [
      // the flat top of the rim, and the shelf the cistern stands on
      prism(ellipse(RIM.x, 0, RIM.ax, RIM.az), 0.392, RIM.y, CHINA, [ellipse(RIM.x, 0, 0.206, 0.141)]),
      prism([[-0.33, -0.098], [-0.12, -0.105], [-0.12, 0.105], [-0.33, 0.098]], 0.382, 0.396, CHINA, [circle(C.x, 0, 0.0305)]),
      // the two sides of the back, either side of the bend
      ...[-1, 1].map((s) => plate([[-0.3, 0], [-0.03, 0], [-0.05, 0.2], [-0.1, 0.27], [-0.15, 0.33], [-0.15, 0.383], [-0.325, 0.383], [-0.325, 0.36], [-0.3, 0.32]], 0.009, s * 0.074, CHINA)),
    ],
    connects: ['cistern-body', 'bowl', 'seat'], shell: true, castShadow: true, labelPoint: [0.21, 0.24, -0.09],
  });
}
{
  const wall = 0.008, clear = 0.0004;
  const inner = BOWL.filter(([rad, y]) => rad > 0 && y <= 0.235).map(([rad, y]) => [rad + clear, y]);
  // the sump: open towards the passage, closed under the water
  const sumpIn = [[0, FLOOR - clear], [0.03, 0.076 - clear], [0.045 + clear, 0.085], [0.06 + clear, LIP]];
  const sump = [[0.034, 0.0776], ...sumpIn.slice(2), [0.06 + wall, LIP], [0.0535, 0.082], [0.034, 0.0672], [0.034, 0.0776]].reverse();
  const sumpFloor = [[0, 0.0668], [0.0338, 0.0672], [0.0338, 0.0774], [0.03, 0.076 - clear], [0, FLOOR - clear]];
  const round = [...inner.filter(([, y]) => y >= LIP), ...inner.filter(([, y]) => y >= LIP).map(([rad, y]) => [rad + wall, y]).reverse()].reverse();
  // above the water the bowl opens out to an oval, steep at the back and gentle at the front
  const y0 = 0.233, y1 = 0.362, back = [SUMP - 0.0854, -0.122], front = [SUMP + 0.0854, 0.302], side = [0.0854, 0.147];
  const n = 11, rows = Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1), at = ([a, b], m0, m1) => a + (b - a) * smooth(t, m0, m1);
    const b = at(back, 0.75, 0.6), f = at(front, 0.25, 0.25), s = at(side, 0.8, 0.4);
    return { x: (b + f) / 2, y: y0 + (y1 - y0) * t, a: (f - b) / 2, s };
  });
  const thick = 0.011;
  part('bowl', 'pan', lathe([...round, round[0]], SUMP, 0, CHINA, { segments: 64 }), {
    extra: [
      lathe(sump, SUMP, 0, CHINA, { segments: 48, arc: 296, rotation: [0, -90, 0] }),
      lathe(sumpFloor, SUMP, 0, CHINA, { segments: 32 }),
      { kind: 'box', ...box(SUMP - 0.0615, SUMP - 0.034, 0.0669, FLOOR - clear, -0.004, 0.004), ...mat(CHINA) }, // the floor where the sump opens into the passage
      { kind: 'sweep', path: rows.map((q) => R([q.x, q.y, 0])), radius: rows.map((q) => r(q.a + thick)), section: { flat: rows.map((q) => r(Math.min(1, (q.s + thick) / (q.a + thick)))) }, up: [0, 0, 1], level: true, hollow: thick, caps: 'flat', radial: 48, segments: 24, at: [0, 0, 0], ...mat(CHINA) },
    ],
    connects: ['rim-channel', 'trapway', 'bowl-water'], castShadow: false, labelPoint: [0.12, 0.285, -0.09],
  });
}
{
  // The hollow rim: water runs round it and leaves by holes underneath.
  const A = 0.2215, B = 0.1565;
  const holes = Array.from({ length: 18 }, (_, i) => { const a = (2 * Math.PI * (i + 0.5)) / 18; return cyl('y', 0.0035, 0.004, [RIM.x + (A - 0.006) * Math.cos(a), 0.3618, (B - 0.006) * Math.sin(a)], 'rubber'); });
  part('rim-channel', 'pan', { kind: 'sweep', path: ellipse(RIM.x, 0, A, B, 40).map(([x, z]) => R([x, 0.377, z])), radius: 0.0152, hollow: 0.003, closed: true, radial: 16, segments: 96, at: [0, 0, 0], ...mat(CHINA) }, { extra: holes, explode: { dir: [0, 1, 0], dist: 0.1 }, connects: ['flushway', 'bowl'], castShadow: false, labelPoint: [RIM.x + 0.02, 0.377, -B] });
}
part('flushway', 'pan', hose([[C.x, 0.4045, 0], [C.x, 0.382, 0], [C.x + 0.01, 0.353, 0], [C.x + 0.042, 0.339, 0], [-0.168, 0.349, 0], [-0.144, 0.372, 0]], [0.029, 0.029, 0.028, 0.026, 0.021, 0.014], 0.004, CHINA, { segments: 40 }), { connects: ['flush-valve', 'rim-channel'], castShadow: false, labelPoint: [C.x + 0.042, 0.36, -0.02] });
const W = 0.007; // wall of the bend
const TRAP_PATH = [
  [SUMP - 0.0605, 0.1125, 0], [-0.055, 0.1125, 0], ...arc(LEG + 0.045, 0.1575, 0.045, 270, 180, 5), [LEG, 0.175, 0],
  ...arc(CROWN, 0.19, 0.055, 0, 90, 6), [-0.215, 0.2385, 0], [-0.25, 0.219, 0], [-0.285, 0.1985, 0], [-0.31, 0.191, 0], [OUTLET.x, OUTLET.y, 0],
];
const TRAP_R = TRAP_PATH.map((_, i) => (i <= 8 ? 0.0375 : i <= 15 ? 0.0375 + (0.0075 * (i - 9)) / 6 : 0.045) + W + 0.0004);
part('trapway', 'pan', hose(TRAP_PATH, TRAP_R, W, CHINA, { segments: 72, radial: 32 }), { connects: ['bowl', 'outlet-connector', 'trap-water'], castShadow: false, labelPoint: [CROWN, 0.268, -0.03] });
const liquid = (profile, x) => ({ kind: 'lathe', profile: [...profile, [0, profile.at(-1)[1]]].map((p) => R(p)), segments: 64, at: [x, 0, 0], ...mat(WATER) });
part('bowl-water', 'pan', liquid(BOWL, SUMP), { connects: ['trap-bend-water', 'bowl'], castShadow: false, labelPoint: [SUMP + 0.02, 0.17, -0.004] });
part('trap-water', 'pan', liquid(RISER, LEG), { connects: ['trap-bend-water', 'trapway'], castShadow: false, labelPoint: [LEG, 0.18, -0.004] });
{
  // The water under the lip that joins the two: a thin sheet in the plane of the cut, its edges on the edges of the other two.
  const e = LEG + 0.045, k = 0.0816, side = BOWL.filter(([rad, y]) => rad > 0 && y <= LIP).map(([rad, y]) => [SUMP - rad, y]);
  const cut = (y) => { const i = side.findIndex((p) => p[1] >= y); const [a, b] = [side[i - 1], side[i]]; return [a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]), y]; };
  const outer = arc(e, 0.1575, k, 270, 270 - (Math.acos((0.1575 - BEND_TOP) / k) * 180) / Math.PI, 14).map(([x, y]) => [x, y]);
  const low = [...side.filter(([, y]) => y < LOW), cut(LOW), [LEG + 0.0351, LOW], [LEG + 0.0322, BEND_TOP], ...outer.reverse()];
  const thin = 0.006;
  part('trap-bend-water', 'pan', plate(low, thin, 0, SHEET), { connects: ['bowl-water', 'trap-water', 'trapway'], castShadow: false, labelPoint: [-0.07, 0.11, 0] });
  // the 10 mm just below the lip: there only while the seal is
  part('trap-lip-water', undefined, plate([cut(LOW), [SUMP - 0.06, LIP], [e, LIP], ...arc(e, 0.1575, 0.0075, 270, 180, 4).slice(1).map(([x, y]) => [x, y]), [LEG + 0.0351, LOW]].reverse(), thin, 0, SHEET), { context: true, castShadow: false });
}
{
  const ringOf = (y0, y1) => prism(ellipse(0.1, 0, 0.225, 0.178), y0, y1, WHITE, [ellipse(0.118, 0, 0.142, 0.104)], 0.004);
  part('seat', 'pan', ringOf(0.403, 0.419), { extra: [cyl('z', 0.008, 0.2, [-0.128, 0.418, 0], WHITE)], explode: { dir: [1, 0.35, 0], dist: 0.38 }, connects: ['pan-body', 'seat-cover'], castShadow: true, labelPoint: [0.2, 0.419, -0.13] });
  part('seat-cover', 'pan', prism(ellipse(0.1, 0, 0.228, 0.181), 0.421, 0.434, WHITE, undefined, 0.005), { explode: { dir: [1, 0.8, 0], dist: 0.55 }, connects: ['seat'], castShadow: true });
}
part('paper', 'pan', bevel(box(-0.028, 0.028, -0.0008, 0.0008, -0.035, 0.012), 0.0006, PAPER), {
  extra: [{ ...bevel(box(-0.02, 0.03, 0.004, 0.0056, -0.022, 0.02), 0.0006, PAPER), rotation: [6, 35, 9] }, { ...bevel(box(-0.03, 0.014, -0.0054, -0.0038, -0.02, 0.026), 0.0006, PAPER), rotation: [-8, -20, -7] }],
  connects: ['bowl-water', 'trapway'], castShadow: false,
});
P.at(-1).primitive.at = [0, 0, 0];
part('outlet-connector', 'pan', { ...lathe([[0.0465, 0], [0.058, 0], [0.058, 0.012], [0.054, 0.015], [0.054, 0.05], [0.061, 0.054], [0.061, 0.075], [0.0535, 0.075], [0.0535, 0.02], [0.0465, 0.02], [0.0465, 0]], 0, 0, 'rubber'), at: [-0.322, OUTLET.y, 0], rotation: [0, 0, 90] }, { explode: { dir: [-1, 0, 0], dist: 0.12 }, connects: ['trapway', 'discharge-pipe'], castShadow: false, labelPoint: [-0.36, 0.25, -0.004] });

// ---------- 03 pipes in the block ----------
const MAIN = { x: -0.65, ro: 0.08, w: 0.005 }, SECOND = { x: -1.1, ro: 0.0535, w: 0.0035 };
const BREAK_UP = [3.2, 3.7], BREAK_DOWN = [-1.6, -1.0], BREAK_DEEP = [-10.2, -9.6];
const F2 = -2.8, GROUND = -5.6, ROOF = 4.6;
const VENTS = [3.86, 1.72, -5.32]; // where the three cross-vents leave the main stack
const TRAP2 = { x: 0.72, out: -0.36 }; // the floor trap and the height of its bend
part('discharge-pipe', 'block', hose([[-0.372, OUTLET.y - 0.001, 0], [-0.47, 0.187, 0], [-0.52, 0.182, 0], [-0.565, 0.152, 0], [-0.612, 0.105, 0]], 0.0535, 0.0035, GREY, { segments: 30 }), { explode: { dir: [-1, 0, 0], dist: 0.2 }, connects: ['outlet-connector', 'main-stack'], castShadow: false, labelPoint: [-0.47, 0.235, -0.01] });
{
  const seg = (s, y0, y1, gap) => pipe(s.x, 0, s.ro, s.w, y0, y1, s === MAIN ? GREY : PALE, gap);
  /** A stack from y0 to y1 with side openings [centre, half-height, side, degrees]. */
  const stack = (s, y0, y1, openings) => {
    const list = [...openings].sort((a, b) => a[0] - b[0]), pieces = [];
    let y = y0;
    for (const [c, h, dir, deg] of list) { if (c - h > y) pieces.push(seg(s, y, c - h)); pieces.push(seg(s, c - h, c + h, [dir, deg])); y = c + h; }
    pieces.push(seg(s, y, y1));
    return pieces;
  };
  const RISE = SECOND.x - MAIN.x; // the vents climb at 45°, so they gain as much height as they go sideways
  const main = [...stack(MAIN, BREAK_DOWN[1], BREAK_UP[0], [[0.135, 0.085, 1, 84], [TRAP2.out - 0.045, 0.07, 1, 84], [VENTS[1], 0.08, -1, 84]]), ...stack(MAIN, BREAK_UP[1], 4.16, [[VENTS[0], 0.08, -1, 84]]), ...stack(MAIN, -6.12, BREAK_DOWN[0], [[VENTS[2], 0.08, -1, 84]])];
  const cap = lathe([[0, 4.16], [MAIN.ro + 0.004, 4.16], [MAIN.ro + 0.004, 4.175], [0, 4.175]], MAIN.x, 0, GREY);
  // the foot: a wide bend, then out to the inspection chamber
  const foot = hose([[MAIN.x, -6.118, 0], [MAIN.x, -6.16, 0], ...arc(MAIN.x - 0.2, -6.2, 0.2, 0, -90, 6), [-1.3, -6.409, 0], [-2.16, -6.43, 0]], MAIN.ro, MAIN.w, GREY, { segments: 40 });
  part('main-stack', 'block', main[0], { extra: [...main.slice(1), cap, foot], explode: { dir: [-1, 0, 0], dist: 0.6 }, connects: ['discharge-pipe', 'cross-vent', 'inspection-chamber'], castShadow: false, labelPoint: [MAIN.x + 0.02, 0.4, -0.05] });
  const up = (y) => y - RISE; // height where that vent meets the secondary stack
  const second = [...stack(SECOND, BREAK_DOWN[1], BREAK_UP[0], [[up(VENTS[1]), 0.07, 1, 118]]), ...stack(SECOND, BREAK_UP[1], ROOF - 0.02, [[up(VENTS[0]), 0.07, 1, 118]]), ...stack(SECOND, -5.86, BREAK_DOWN[0], [[up(VENTS[2]), 0.07, 1, 118]])];
  const foot2 = hose([[SECOND.x, -5.858, 0], [SECOND.x, -5.89, 0], ...arc(SECOND.x - 0.15, -5.92, 0.15, 0, -90, 6), [-1.6, -6.078, 0], [-2.16, -6.092, 0]], SECOND.ro, SECOND.w, PALE, { segments: 36 });
  part('secondary-stack', 'block', second[0], { extra: [...second.slice(1), foot2], explode: { dir: [-1, 0, -0.5], dist: 0.67 }, connects: ['cross-vent', 'roof-vent', 'pan-second-floor', 'inspection-chamber'], castShadow: false, labelPoint: [SECOND.x + 0.01, 2.65, -0.035] });
  const vent = (y) => { const d = 0.062; return hose([[MAIN.x - d, y + d, 0], [(MAIN.x + SECOND.x) / 2, y - RISE / 2, 0], [SECOND.x + 0.038, y - RISE - 0.038, 0]], SECOND.ro, SECOND.w, PALE, { segments: 10 }); };
  part('cross-vent', 'block', vent(VENTS[1]), { extra: [vent(VENTS[0]), vent(VENTS[2])], explode: { dir: [0, 0, -1], dist: 0.3 }, connects: ['main-stack', 'secondary-stack'], castShadow: false, labelPoint: [(MAIN.x + SECOND.x) / 2, VENTS[1] - RISE / 2, -0.035] });
}
part('roof-vent', 'block', pipe(SECOND.x, 0, 0.068, 0.004, ROOF - 0.03, 5.6, PALE), {
  extra: [lathe([[0.088, 5.6], [0.1, 5.6], [0.05, 5.72], [0, 5.73], [0, 5.715], [0.044, 5.705], [0.088, 5.6]], SECOND.x, 0, PALE), ...[0, 1, 2, 3].map((i) => cyl('y', 0.004, 0.09, [SECOND.x + 0.064 * Math.cos(0.8 + (i * Math.PI) / 2), 5.63, 0.064 * Math.sin(0.8 + (i * Math.PI) / 2)], PALE))],
  explode: { dir: [0, 1, 0], dist: 0.4 }, connects: ['secondary-stack'], castShadow: false, labelPoint: [SECOND.x + 0.05, 5.66, -0.04],
});
{
  const X = [-1.42, 1.25], Z = [-1.25, 0.95];
  const holesAt = (toilet) => [circle(MAIN.x, 0, MAIN.ro + 0.006), circle(SECOND.x, 0, SECOND.ro + 0.006), ...(toilet ? [circle(TRAP2.x, 0, 0.056)] : [])];
  const slab = (y, holes, x0 = X[0], x1 = X[1]) => prism(rect(x0, x1, ...Z), y - 0.2, y, CONCRETE, holes);
  // The wall between the bathroom and the pipes: drawn in the plane across the block, with the hole for the outlet.
  const wall = (y0, y1, hole) => ({ kind: 'extrude', shape: [[-Z[1], y0], [-Z[0], y0], [-Z[0], y1], [-Z[1], y1]].map((p) => R(p)), ...(hole ? { holes: [circle(hole[1], hole[0], 0.058)] } : {}), depth: 0.1, rotation: [0, 90, 0], at: [-0.42, 0, 0], ...mat(CONCRETE) });
  const backWall = (ys, zigTop, zigFoot) => plate([...(zigFoot ? zig(X[0], X[1], ys[0], 0.07) : [[X[0], ys[0]], [X[1], ys[0]]]), ...(zigTop ? zig(X[1], X[0], ys[1], 0.07) : [[X[1], ys[1]], [X[0], ys[1]]])], 0.1, Z[0] - 0.07, CONCRETE);
  part('floor-slabs', 'block', slab(0, holesAt(true)), {
    extra: [slab(2.8, holesAt(false)), slab(F2, holesAt(false)), prism(rect(-1.6, 1.4, -1.35, 1.0), ROOF - 0.2, ROOF, CONCRETE, [circle(SECOND.x, 0, 0.074)]),
      wall(0.004, 2.596, [OUTLET.y, 0]), wall(F2 + 0.004, BREAK_DOWN[0] - 0.02, [F2 + OUTLET.y, 0.45]),
      backWall([BREAK_DOWN[1], BREAK_UP[0]], true, true), backWall([GROUND, BREAK_DOWN[0]], true, false), backWall([BREAK_UP[1], ROOF - 0.2], false, true)],
    connects: ['main-stack', 'secondary-stack'], shell: true, castShadow: true, labelPoint: [0.95, 0, 0.1],
  });
}
{
  // The floor trap: a grating, a drop, and its own small bend with 60 mm of seal.
  const x = TRAP2.x, ri = 0.04, w = 0.0035, y0 = TRAP2.out, bend = [...arc(x - 0.06, y0 - 0.02, 0.06, 0, -180, 10), ...arc(x - 0.18, y0, 0.06, 0, 90, 5)];
  const weir = y0 + 0.02, lip = y0 - 0.04;
  const path = [[x, -0.012, 0], [x, -0.1, 0], [x, -0.24, 0], ...bend, [0.3, y0 + 0.045, 0], [-0.3, y0 + 0.02, 0], [-0.46, y0 + 0.014, 0], [-0.56, y0 - 0.02, 0], [-0.612, y0 - 0.072, 0]];
  const cxB = x - 0.06, cyB = y0 - 0.02;
  const outerArc = arc(cxB, cyB, 0.0996, 0, -180, 20).map(([a, b]) => [a, b]), innerArc = arc(cxB, cyB, 0.0204, -180, 0, 10).map(([a, b]) => [a, b]);
  const pool = [...outerArc.reverse(), [x + 0.0396, weir], [x - 0.0396, weir], ...innerArc.reverse(), [cxB - 0.0204, weir], [cxB - 0.0996, weir]];
  part('floor-trap', 'block', lathe([[0.041, -0.02], [0.062, -0.02], [0.062, 0.003], [0.052, 0.003], [0.052, -0.012], [0.041, -0.012], [0.041, -0.02]], x, 0, 'stainless'), {
    extra: [...[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i) => bevel(box(x + i * 0.0155 - 0.004, x + i * 0.0155 + 0.004, -0.009, 0.001, -Math.sqrt(0.052 ** 2 - (i * 0.0155 + 0.004 * Math.sign(i)) ** 2), Math.sqrt(0.052 ** 2 - (i * 0.0155 + 0.004 * Math.sign(i)) ** 2)), 0.001, 'stainless')), hose(path, ri + w, w, GREY, { segments: 90, radial: 20 }), plate(pool, 0.006, 0, SHEET)],
    explode: { dir: [0, 1, 0], dist: 0.15 }, connects: ['main-stack'], castShadow: false, labelPoint: [x - 0.06, lip - 0.06, -0.003],
  });
}
{
  // The toilet one storey above the ground floor, simplified, behind the cut.
  const y = F2, z = -0.45;
  const body = { kind: 'sweep', path: [[0.03, 0, 0], [0.033, 0.13, 0], [0.063, 0.28, 0], [0.09, 0.4, 0]], radius: [0.148, 0.141, 0.193, 0.245], up: [0, 0, 1], section: { flat: 0.735 }, level: true, caps: 'flat', radial: 32, segments: 14, at: [0, y, z], ...mat(CHINA) };
  part('pan-second-floor', 'block', body, {
    extra: [bevel(box(-0.33, -0.05, y, y + 0.39, z - 0.08, z + 0.08), 0.01, CHINA), bevel(box(-0.33, -0.17, y + 0.4, y + 0.78, z - 0.158, z + 0.158), 0.01, CHINA), prism(ellipse(0.1, z, 0.228, 0.181), y + 0.4, y + 0.434, WHITE),
      hose([[-0.33, y + OUTLET.y, z], [-0.7, y + 0.18, z], [-0.95, y + 0.172, z + 0.04], [-1.07, y + 0.14, z + 0.27], [SECOND.x, y + 0.1, -0.04]], SECOND.ro, SECOND.w, PALE, { segments: 36, radial: 20 })],
    connects: ['secondary-stack'], castShadow: false, labelPoint: [0.09, y + 0.434, z],
  });
}

// ---------- 04 under the ground ----------
const IC = { x0: -2.9, x1: -2.1, y0: -6.6 };
{
  const { x0, x1, y0 } = IC, t = 0.08, z = 0.4, top = GROUND + 0.02;
  const side = (x, holes) => ({ kind: 'extrude', shape: [[-z, y0], [z, y0], [z, top - 0.06], [-z, top - 0.06]].map((p) => R(p)), holes: holes.map(([y, rad]) => circle(0, y, rad)), depth: t, rotation: [0, 90, 0], at: R([x, 0, 0]), ...mat(CONCRETE) });
  part('inspection-chamber', 'underground', bevel(box(x0, x1, y0 - 0.1, y0, -z - t, z + t), 0.008, CONCRETE), {
    extra: [side(x1 - t / 2, [[-6.43, 0.082], [-6.092, 0.056]]), side(x0 + t / 2, [[-6.47, 0.082]]), bevel(box(x0, x1, y0, top - 0.06, -z - t, -z), 0.008, CONCRETE), bevel(box(x0, x1, y0, top - 0.06, z, z + t), 0.008, CONCRETE),
      // half-round channel in the floor, and the cover
      { ...hose([[x1 - 0.06, -6.432, 0], [x0 + 0.06, -6.47, 0]], 0.08, 0.005, GREY, { section: { u: 170 }, up: [0, -1, 0], segments: 6 }) },
      bevel(box(x0 + 0.04, x1 - 0.04, top - 0.06, top, -0.42, 0.42), 0.01, 'steel')],
    explode: { dir: [0, 0, 1], dist: 0.4 }, connects: ['main-stack', 'secondary-stack', 'drain-line'], castShadow: false, labelPoint: [(x0 + x1) / 2, -5.95, -0.38],
  });
}
const SHAFT = { x: -6.5, ro: 0.27, w: 0.045 }, SEWER_Y = -7.8;
part('drain-line', 'underground', hose([[-2.84, -6.47, 0], [-3.6, -6.55, 0], [-4.35, -6.72, 0], [-4.85, -7.1, 0], [-5.1, -7.5, 0], [-5.2, -7.72, 0]], MAIN.ro, MAIN.w, GREY, { segments: 60 }), { connects: ['inspection-chamber', 'public-sewer'], castShadow: false, labelPoint: [-3.6, -6.47, -0.03] });
part('public-sewer', 'underground', hose([[-4.3, SEWER_Y + 0.045, 0], [-5.4, SEWER_Y, 0], [-6.29, SEWER_Y - 0.036, 0]], 0.115, 0.015, CLAY, { segments: 40 }), { connects: ['drain-line', 'drop-shaft'], castShadow: false, labelPoint: [-5.75, SEWER_Y + 0.1, -0.04] });
const T = { x: -6.5, y: -12.5, r: 1.5, w: 0.25 };
{
  const s = SHAFT, seg = (y0, y1, gap) => pipe(s.x, 0, s.ro, s.w, y0, y1, CONCRETE, gap);
  part('drop-shaft', 'underground', seg(BREAK_DEEP[1], SEWER_Y - 0.17), { extra: [seg(SEWER_Y - 0.17, SEWER_Y + 0.1, [1, 60]), seg(SEWER_Y + 0.1, -7.3), lathe([[0, -7.3], [s.ro, -7.3], [s.ro, -7.24], [0, -7.24]], s.x, 0, CONCRETE), seg(T.y + T.r + 0.1, BREAK_DEEP[0])], connects: ['public-sewer', 'deep-tunnel'], castShadow: false, labelPoint: [s.x + 0.1, -9.0, -0.24] });
  // The tunnel runs away from you; its crown is open where the shaft comes in.
  const ring = (z0, z1) => ({ kind: 'extrude', shape: circle(0, 0, T.r + T.w, 64).map((p) => R(p)), holes: [circle(0, 0, T.r, 64)].map((h) => h.map((p) => R(p))), depth: r(z1 - z0), at: R([T.x, T.y, (z0 + z1) / 2]), ...mat(CONCRETE) });
  part('deep-tunnel', 'underground', ring(-1.5, 0.9), { extra: [{ kind: 'box', size: [2.36, 0.02, 2.3], at: [T.x, -13.4, -0.33], ...mat(WATER) }], connects: ['drop-shaft'], castShadow: false, labelPoint: [T.x + 1.2, -11.6, -0.02] });
}

// ---------- context ----------
{
  const X = [-8.6, 1.6], Zb = -1.62;
  part('ground', undefined, prism(rect(X[0], X[1], -1.6, 1.0), GROUND - 0.16, GROUND - 0.001, SOIL, [rect(IC.x0 - 0.01, IC.x1 + 0.01, -0.5, 0.5), rect(-4.5, -4.02, -1.61, 1.01).map(([x, z]) => [x, Math.max(-1.55, Math.min(0.95, z))]), circle(MAIN.x, 0, 0.09), circle(SECOND.x, 0, 0.065)]), {
    // the earth behind the pipes, with the same break as the shaft
    extra: [plate([...zig(X[0], X[1], BREAK_DEEP[1], 0.1, 24), [X[1], GROUND - 0.16], [X[0], GROUND - 0.16]], 0.08, Zb, SOIL), plate([[X[0], -14.6], [-4.4, -14.6], ...zig(-4.4, X[0], BREAK_DEEP[0], 0.1, 10)], 0.08, Zb, SOIL)],
    context: true, castShadow: false,
  });
  const u = [[-4.5, GROUND], [-4.5, -6.08], [-4.02, -6.08], [-4.02, GROUND], [-4.1, GROUND], [-4.1, -6.0], [-4.42, -6.0], [-4.42, GROUND]];
  part('rain-drain', 'underground', plate(u, 2.5, -0.3, CONCRETE), { connects: [], castShadow: false, labelPoint: [-4.26, -6.0, -0.1] });
}

// ---------- texts ----------
for (const p of P) {
  const t = text.parts[p.id];
  if (!t) throw new Error(`no text for ${p.id}`);
  Object.assign(p, { name: t.name, summary: t.summary, detail: t.detail }, t.chain ? { chainName: t.chain } : {});
  if (p.group === undefined) delete p.group;
}
const order = ['id', 'name', 'chainName', 'group', 'summary', 'detail', 'primitive', 'extra', 'explode', 'connects', 'shell', 'context', 'castShadow', 'labelPoint'];
for (const p of P) for (const k of Object.keys(p)) if (!order.includes(k)) throw new Error(`${p.id}: field "${k}" is not written out`);
// `labelPoint` is written above in scene coordinates; the data wants it from the primitive's own `at`.
const parts = P.map((p) => ({ ...p, ...(p.labelPoint ? { labelPoint: R(p.labelPoint.map((v, i) => v - p.primitive.at[i])) } : {}) })).map((p) => Object.fromEntries(order.filter((k) => p[k] !== undefined).map((k) => [k, p[k]])));

// ---------- flows ----------
const COLD = 'token:xray', AIR = 'token:neutral', SMELL = 'token:hot';
const on = (y, side, z = 0) => { // a point on the bowl's inside wall at height y: side +1 front, −1 back
  const t = Math.max(0, Math.min(1, (y - 0.235) / 0.127)), a = 0.085 + 0.127 * smooth(t, 0.4, 0.3), c = SUMP + 0.06 * smooth(t, 0.25, 0.3);
  return [c + side * (a - 0.006) * Math.sqrt(Math.max(0, 1 - (z / 0.147) ** 2)), y, z * (0.6 + 0.4 * t)];
};
const down = (deg) => { // from the rim down the wall, on the far half
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = -Math.sin(a);
  return [[0.36, 0.208, 0.142], [0.33, 0.178, 0.128], [0.29, 0.132, 0.108], [0.25, 0.1, 0.09], [0.225, 0.078, 0.076]].map(([y, ax, az]) => { const k = (y - 0.225) / 0.135; return [SUMP + 0.06 * k * k * (3 - 2 * k) + ax * c, y, az * s]; });
};
const rimPath = (deg) => { // along the hollow rim from its back to the angle, then out below
  const n = 6, from = 180, pts = [];
  for (let i = 0; i <= n; i++) { const a = ((from + ((-deg - 0 + 360 - from) * i) / n) * Math.PI) / 180; pts.push([RIM.x + 0.2215 * Math.cos(a), 0.377, 0.1565 * Math.sin(a)]); }
  return pts;
};
const FLUSHWAY = [[C.x, 0.44, 0.0], [C.x, 0.4, 0], [C.x, 0.375, 0], [C.x + 0.012, 0.353, 0], [C.x + 0.042, 0.339, 0], [-0.168, 0.349, 0], [-0.142, 0.372, -0.002]];
const TO_OUTLET = [[-0.02, 0.112, 0], ...TRAP_PATH.slice(1, 16).map((p) => [p[0], p[1] + (p[0] < CROWN + 0.03 ? -0.01 : 0), 0]), [-0.215, 0.215, 0], [-0.25, 0.194, 0], [-0.285, 0.172, 0], [-0.33, 0.162, 0]];
const wallHug = (deg) => { const a = (deg * Math.PI) / 180, x = MAIN.x + 0.066 * Math.cos(a), z = -0.066 * Math.sin(a); return [x, z]; };
const DRAIN = [[-2.12, -6.45, 0], [-2.88, -6.5, 0], [-3.6, -6.595, 0], [-4.35, -6.765, 0], [-4.82, -7.13, 0], [-5.06, -7.52, 0], [-5.18, -7.76, 0], [-5.4, -7.86, 0], [-6.29, -7.9, 0], [-6.42, -8.1, -0.05], [-6.44, -8.6, -0.1]];
const flows = [
  { id: 'inlet-water', group: 'flush-flow', path: [[-0.36, 0.18, -0.215], [-0.3, 0.182, -0.215], [-0.298, 0.27, -0.213], [-0.262, 0.33, -0.16], [C.x, 0.37, VALVE_Z], [C.x, 0.64, VALVE_Z], [C.x - 0.036, 0.648, VALVE_Z], [C.x - 0.042, 0.61, VALVE_Z], [C.x - 0.042, 0.452, VALVE_Z], [C.x - 0.02, 0.432, VALVE_Z + 0.05]], speed: 0.35, color: COLD, count: 90, size: 0.5, spread: 0.0025, clip: false, parts: ['stop-valve', 'inlet-hose', 'fill-valve'] },
  { id: 'flush-water', group: 'flush-flow', paths: [
    { id: 'fall', path: [[C.x + 0.05, 0.47, -0.02], [C.x + 0.036, 0.43, -0.012], [C.x + 0.018, 0.414, -0.004], ...FLUSHWAY.slice(1)] },
    { id: 'back', path: [...down(168)] },
    ...[140, 110, 80, 50, 22].map((d) => ({ id: `wall-${d}`, path: [...rimPath(d).slice(d > 120 ? 0 : 0), ...down(d)] })),
  ], speed: 0.6, color: COLD, count: 520, size: 0.55, spread: 0.004, parts: ['flush-valve', 'flushway', 'rim-channel', 'bowl'] },
  { id: 'trap-over', group: 'flush-flow', paths: [{ id: 'middle', path: TO_OUTLET }, { id: 'left', path: TO_OUTLET.map(([x, y]) => [x, y, -0.018]) }], speed: 0.5, color: COLD, count: 220, size: 0.6, spread: 0.009, parts: ['bowl', 'trapway', 'outlet-connector'] },
  { id: 'branch-water', group: 'pipe-water', path: [[-0.34, 0.158, -0.004], [-0.47, 0.152, -0.004], [-0.53, 0.142, -0.004], [-0.6, 0.075, -0.004]], speed: 0.6, color: COLD, count: 130, size: 0.7, spread: 0.009, parts: ['discharge-pipe', 'main-stack'] },
  { id: 'stack-water', group: 'pipe-water', paths: [
    ...[8, 40, 72, 108, 140, 172].map((d) => { const [x, z] = wallHug(d); return { id: `wall-${d}`, path: [[x, BREAK_UP[0], z], [x, BREAK_DOWN[1], z]] }; }),
    ...[8, 40, 72, 108, 140, 172].map((d) => { const [x, z] = wallHug(d); return { id: `low-${d}`, path: [[x, BREAK_DOWN[0], z], [x, -6.15, z]] }; }),
    { id: 'foot', path: [[MAIN.x - 0.03, -6.2, -0.01], [MAIN.x - 0.2, -6.44, -0.01], [-1.3, -6.468, -0.01], [-2.12, -6.49, -0.01]] },
  ], speed: 1.4, color: COLD, count: 1000, size: 1, spread: 0.004, parts: ['main-stack', 'inspection-chamber'] },
  { id: 'sewer-water', group: 'pipe-water', paths: [{ id: 'drain', path: DRAIN }, { id: 'shaft', path: [[-6.5, -8.5, -0.1], [-6.5, BREAK_DEEP[1], -0.1]] }, { id: 'deep-shaft', path: [[-6.5, BREAK_DEEP[0], -0.1], [-6.5, -13.36, -0.12]] }, ...[-7.2, -6.5, -5.8].map((x, i) => ({ id: `tunnel-${i + 1}`, path: [[x, -13.37, 0], [x, -13.38, -1.45]] }))], speed: 0.8, color: COLD, count: 620, size: 1.1, spread: 0.02, parts: ['inspection-chamber', 'drain-line', 'public-sewer', 'drop-shaft', 'deep-tunnel'] },
  { id: 'vent-air', group: 'pipe-air', paths: [
    { id: 'roof', path: [[-1.3, 5.72, -0.02], [-1.14, 5.63, -0.02], [SECOND.x, 5.5, -0.02], [SECOND.x, BREAK_UP[1], -0.02]] },
    { id: 'middle', path: [[SECOND.x, BREAK_UP[0], -0.02], [SECOND.x, VENTS[1] + 0.5, -0.02], [SECOND.x + 0.06, VENTS[1] + 0.38, -0.02], [MAIN.x - 0.06, VENTS[1] + 0.07, -0.02], [MAIN.x, VENTS[1] - 0.08, -0.02], [MAIN.x, BREAK_DOWN[1], -0.02]] },
    { id: 'top', path: [[SECOND.x, VENTS[0] + 0.42, -0.02], [MAIN.x - 0.06, VENTS[0] + 0.07, -0.02], [MAIN.x, BREAK_UP[1], -0.02]] },
  ], speed: 0.5, color: AIR, count: 420, size: 1.2, spread: 0.012, parts: ['roof-vent', 'secondary-stack', 'cross-vent', 'main-stack'] },
  { id: 'drain-air', group: 'pipe-smell', path: [[MAIN.x, 0.02, -0.01], [-0.62, 0.12, -0.01], [-0.53, 0.185, -0.01], [-0.4, 0.195, -0.01], [-0.3, 0.205, -0.01], [-0.23, 0.236, -0.01], [CROWN, 0.25, -0.01], [CROWN + 0.03, 0.24, -0.01], [LEG - 0.004, 0.212, -0.01]], speed: 0.12, color: SMELL, count: 130, size: 0.6, spread: 0.012, parts: ['main-stack', 'discharge-pipe', 'trapway'] },
  { id: 'drain-air-in', group: 'pipe-smell', path: [[MAIN.x, 0.02, -0.006], [-0.62, 0.12, -0.006], [-0.53, 0.185, -0.006], [-0.4, 0.195, -0.006], [-0.3, 0.205, -0.006], [-0.23, 0.236, -0.006], [CROWN, 0.25, -0.006], [LEG - 0.01, 0.225, -0.006], [LEG, 0.18, -0.006], [LEG + 0.018, 0.1475, -0.004], [LEG + 0.045, 0.1448, -0.002], [SUMP - 0.066, 0.1448, -0.002], [SUMP - 0.045, 0.165, -0.006], [SUMP - 0.02, 0.24, -0.01], [0.06, 0.36, -0.01], [0.09, 0.52, -0.01]], speed: 0.12, color: SMELL, count: 200, size: 0.6, spread: 0.0035, parts: ['main-stack', 'discharge-pipe', 'trapway', 'bowl'] },
].map((f) => ({ ...f, flat: true, ...(f.path ? { path: f.path.map((p) => R(p)) } : { paths: f.paths.map((q) => ({ ...q, path: q.path.map((p) => R(p)) })) }) }));

// ---------- animation and poses ----------
const animations = [{
  id: 'paper-trip', target: 'paper', kind: 'sequence', loop: false,
  keys: [[0, 0.05, 0.238, 0, 0], [0.7, 0.04, 0.236, 0, 12], [1.5, 0.02, 0.17, 0, 50], [2.1, -0.02, 0.118, 0, 20], [2.7, -0.075, 0.112, 0, -10], [3.2, LEG + 0.004, 0.155, 0, -80], [3.7, LEG - 0.008, 0.215, 0, -60], [4.1, CROWN, 0.242, 0, 0], [4.6, -0.25, 0.21, 0, 25], [5.1, -0.345, 0.178, 0, 5]].map(([t, x, y, z, a], i) => ({ t, offset: R([x, y, z]), rotation: [0, 0, a], scale: i >= 2 ? [0.62, 1, 0.75] : [1, 1, 1] })),
}];
const poses = {
  'press-full': { 'full-button': { offset: [0, -0.006, 0] }, duration: 0.25 },
  'press-half': { 'half-button': { offset: [0, -0.006, 0] }, duration: 0.25 },
};

// ---------- the try-it table: worked out from the design study (sources.json S1) ----------
export const STUDY = { full: 6000, flush: { full: 4000, half: 3000 }, out: 2000, inflow: 100, rise: { pouring: 35, 'valve-shut': 10 }, low: -60, refill: 20, lift: 25 };
function moment(flush, at, trap) {
  const s = STUDY, used = s.flush[flush], shut = used / s.out;
  const [seconds, cistern] = { ready: [0, s.full], pouring: [1, s.full - s.out], 'valve-shut': [shut, s.full - used], refilling: [shut + s.refill, s.full - used + s.refill * s.inflow], 'full-again': [shut + used / s.inflow, s.full] }[at];
  const rise = at === 'ready' && trap === 'low' ? s.low : s.rise[at] ?? 0;
  // What has gone over the weir = what has left the cistern less what the bowl and the bend hold more than before.
  const held = (q) => bowlMl(q) + legMl(q) + (q > (LIP - WEIR) * 1000 ? lipMl : 0);
  const poured = at === 'ready' ? 0 : at === 'pouring' ? s.out : used;
  return { seconds, 'cistern-ml': cistern, 'level-mm': Math.round((cistern / 1000) * MM_PER_L), 'valve-lift-mm': at === 'pouring' ? s.lift : 0, 'bowl-ml': bowlMl(rise), 'leg-ml': legMl(rise), 'rise-mm': rise, 'seal-mm': Math.max(0, Math.round((WEIR - LIP) * 1000) + rise), 'gone-ml': at === 'ready' ? 0 : poured - (held(rise) - held(trap === 'low' ? s.low : 0)) };
}
/** The slab of water between the two pieces from the low level up to the lip (a passage 75 mm wide at most). */
const lipMl = Math.round((SUMP - 0.0589 - (LEG + 0.0365)) * (LIP - LOW) * 0.06 * 1e6);
const MOMENTS = ['ready', 'pouring', 'valve-shut', 'refilling', 'full-again'];
const rows = ['full', 'half'].flatMap((flush) => MOMENTS.flatMap((at) => ['filled', 'low'].map((trap) => {
  const m = moment(flush, at, trap);
  return { when: { flush, moment: at, trap }, set: { ...m, 'cistern-l': m['cistern-ml'] / 1000, 'fill-valve-state': m['cistern-ml'] < STUDY.full ? 'open' : 'shut', 'flush-valve-state': m['valve-lift-mm'] > 0 ? 'open' : 'shut', button: at === 'pouring' ? flush : 'none', smell: m['seal-mm'] > 0 ? 'held' : 'through' }, source: ['S1'] };
})));
const five = [0, 1, 2, 3, 4, 5].map((halves) => ({ when: { halves }, set: { 'five-litres': ((5 - halves) * STUDY.flush.full + halves * STUDY.flush.half) / 1000 }, source: ['S1'] }));

// ---------- the rest ----------
const cam = (position, target, fov) => ({ position, target, fov });
const hero = cam([1.25, 0.95, 1.75], [-0.02, 0.36, 0], 28);
const CT = text.controls, O = text.outputs;
const choice = (id, dflt, options) => ({ id, kind: 'choice', default: dflt, label: CT[id].label, options: options.map((o) => ({ id: o, label: CT[id].options[o] })) });
const num = (id, unit, decimals) => ({ id, label: O[id].label, unit, decimals, tag: 'sim' });
const state = (id) => ({ id, kind: 'state', label: O[id].label, states: O[id].states });
const data = {
  parts,
  groups: [['cistern', 'token:ink-2'], ['pan', 'token:ink'], ['block', 'token:neutral'], ['underground', 'token:ink-3'], ['flush-flow', 'token:xray'], ['pipe-water', 'token:xray'], ['pipe-air', 'token:neutral'], ['pipe-smell', 'token:hot']].map(([id, color]) => ({ id, name: text.groups[id], color })),
  flows,
  animations,
  views: {
    assembled: { camera: hero },
    xray: { camera: hero },
    exploded: { camera: cam([1.7, 1.2, 2.4], [-0.05, 0.55, 0], 30) },
    cutaway: { normal: [0, 0, -1], offset: 0 },
    cuts: { middle: { normal: [0, 0, -1], offset: 0, label: text.cut } },
    section: { plane: 'xy' },
    cover: cam([1.15, 0.8, 1.6], [-0.02, 0.38, 0], 28),
  },
  spec: text.spec,
  telemetry: [
    { key: text.telemetry.cistern, unit: 'L', follow: 'cistern-l', lag: 0, decimals: 1 },
    { key: text.telemetry.rise, unit: 'mm', follow: 'rise-mm', lag: 0, decimals: 0 },
    { key: text.telemetry.seal, unit: 'mm', follow: 'seal-mm', lag: 0, decimals: 0 },
    { key: text.telemetry.gone, unit: 'mL', follow: 'gone-ml', lag: 0, decimals: 0 },
  ],
  presets: [
    { id: 'hero', camera: hero },
    { id: 'cistern-view', camera: cam([0.08, 0.64, 1.25], [C.x, 0.545, 0], 26) },
    { id: 'bowl-view', camera: cam([0.12, 0.42, 1.55], [0.0, 0.225, 0], 26) },
    { id: 'trap-view', camera: cam([-0.04, 0.24, 0.98], [-0.09, 0.185, 0], 26) },
    { id: 'block-view', camera: cam([3.4, 0.6, 18], [-0.6, -1.1, 0], 44) },
    { id: 'ground-view', camera: cam([-0.4, -5.2, 10.5], [-3.6, -6.6, 0], 32) },
  ].map((p) => ({ id: p.id, label: text.presets[p.id], camera: p.camera, ...(['block-view', 'ground-view'].includes(p.id) ? { layers: ['block', 'underground'] } : {}) })),
  poses,
  sim: {
    kind: 'table',
    controls: [
      choice('flush', 'full', ['full', 'half']), choice('moment', 'ready', MOMENTS), choice('trap', 'filled', ['filled', 'low']),
      { id: 'halves', kind: 'step', values: [0, 1, 2, 3, 4, 5], default: 0, label: CT.halves.label },
    ],
    outputs: [
      num('seconds', 's', 1), num('cistern-l', 'L', 1), num('cistern-ml', 'mL', 0), num('level-mm', 'mm', 0), num('valve-lift-mm', 'mm', 0), num('bowl-ml', 'mL', 0), num('leg-ml', 'mL', 0), num('rise-mm', 'mm', 0), num('seal-mm', 'mm', 0), num('gone-ml', 'mL', 0),
      state('fill-valve-state'), state('flush-valve-state'), state('button'), state('smell'), num('five-litres', 'L', 0),
    ],
    table: { experiments: { 'one-flush': { keys: ['flush', 'moment', 'trap'], rows }, 'five-flushes': { keys: ['halves'], rows: five } } },
    bind: [
      { output: 'cistern-ml', part: 'cistern-water', fill: { per: 1e-6, ease: 1.2 } },
      { output: 'bowl-ml', part: 'bowl-water', fill: { per: 1e-6, ease: 0.6 } },
      { output: 'leg-ml', part: 'trap-water', fill: { per: 1e-6, ease: 0.6 } },
      { output: 'seal-mm', part: 'trap-lip-water', visible: { gte: 1 } },
      { output: 'level-mm', part: 'float', offset: { axis: [0, 1, 0], per: 0.001, origin: Math.round(6 * MM_PER_L) } },
      { output: 'valve-lift-mm', part: ['flush-valve', 'valve-seal', 'overflow-tube'], offset: { axis: [0, 1, 0], per: 0.001 } },
      { output: 'button', part: 'full-button', pose: { none: null, full: 'press-full', half: null } },
      { output: 'button', part: 'half-button', pose: { none: null, full: null, half: 'press-half' } },
      { output: 'fill-valve-state', flow: 'inlet-water', visible: { eq: 'open' } },
      { output: 'flush-valve-state', flow: 'flush-water', visible: { eq: 'open' } },
      { output: 'rise-mm', flow: ['trap-over', 'branch-water'], visible: { gte: 1 } },
      { output: 'smell', flow: 'drain-air', visible: { eq: 'held' } },
      { output: 'smell', flow: 'drain-air-in', visible: { eq: 'through' } },
    ],
  },
};
writeFileSync(out, JSON.stringify(data, null, 1) + '\n');
console.log('parts', parts.length, 'mm per litre', r(MM_PER_L, 2), 'at rest: bowl', bowlMl(0), 'leg', legMl(0), 'low', bowlMl(-60), legMl(-60), 'lip', lipMl, 'bytes', JSON.stringify(data).length);
