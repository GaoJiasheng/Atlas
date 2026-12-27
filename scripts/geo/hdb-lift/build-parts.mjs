// Builds src/content/topics/hdb-lift/data/parts.json from the geometry below and the texts in part-text.json.
// Spec: docs/82-hdb-lift-content-spec.md §3–§9 and §17 (what was built). Units metres, Y up, +Z towards the landing,
// x = 0 and z = 0 on the centre line of the car, y = 0 the level of floor 1 (the car stands there at rest).
// Run: node scripts/geo/hdb-lift/build-parts.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '../../../src/content/topics/hdb-lift/data/parts.json');
const text = JSON.parse(readFileSync(join(here, 'part-text.json'), 'utf8'));

const r = (v, d = 4) => Math.round(v * 10 ** d) / 10 ** d;
const R = (p) => p.map((x) => r(x));
const box = (x0, x1, y0, y1, z0, z1) => ({ size: R([x1 - x0, y1 - y0, z1 - z0]), at: R([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]) });
const tinted = (color, tint) => ({ color, ...(tint ? { tint } : {}) });
const bevel = (b, bevelR, color, tint) => ({ kind: 'bevelBox', size: b.size, bevel: bevelR, at: b.at, ...tinted(color, tint) });
const plain = (b, color, tint) => ({ kind: 'box', size: b.size, at: b.at, ...tinted(color, tint) });
const AXIS = { x: [0, 0, 90], y: undefined, z: [90, 0, 0] };
const cyl = (axis, radius, length, at, color, tint) => ({ kind: 'cylinder', size: [radius, radius, r(length)], at: R(at), ...(AXIS[axis] ? { rotation: AXIS[axis] } : {}), ...tinted(color, tint) });
/** Outline in the XZ plane (points [x, z]) extruded vertically from y0 to y1. */
const prism = (shape, y0, y1, color, tint, bevelR) => ({ kind: 'extrude', shape: shape.map(R), depth: r(y1 - y0), ...(bevelR ? { bevel: bevelR } : {}), rotation: [90, 0, 0], at: R([0, (y0 + y1) / 2, 0]), ...tinted(color, tint) });
/** Tube from absolute points: `at` = bounding-box centre, path relative to it. */
function tube(points, radius, bendRadius, color, tint) {
  const lo = [0, 1, 2].map((i) => Math.min(...points.map((p) => p[i])));
  const hi = [0, 1, 2].map((i) => Math.max(...points.map((p) => p[i])));
  const at = R(lo.map((v, i) => (v + hi[i]) / 2));
  return { kind: 'tube', path: points.map((p) => R(p.map((v, i) => v - at[i]))), radius, bendRadius, at, ...tinted(color, tint) };
}
const mirrorX = (shape) => shape.map(([x, z]) => [-x, z]).reverse();

// ---------- the numbers the drawing hangs on ----------
const FLOORS = { 1: 0, 2: 2.8, 12: 7.2 }; // drawn levels; floors 3–11 are left out (the real rise is 30.8 m)
const RISE = FLOORS[12];
const SHAFT = { x0: -1.45, x1: 1.05, z0: -0.95, z1: 0.88 };
const PIT = -1.6;
const SLAB = [11.0, 11.2]; // machine-room floor
const GAP = [5.4, 6.0]; // the break in the walls that stands for floors 3–11
const SHEAVE = { x: -0.24, y: 11.85, r: 0.24 }; // r = to the rope's centre line
const DEFLECTOR = { x: -1.05, y: 11.42, r: 0.2 };
const HITCH_CAR = 2.84;
const CW = { x: -1.25, bottom: 7.6, height: 1.9 };
const HITCH_CW = CW.bottom + CW.height + 0.06;
const ROPE_Z = [-0.045, -0.027, -0.009, 0.009, 0.027, 0.045];
const ROPE_R = 0.007; // drawn thicker than the 5 mm of the design
const GOV = { x: 0.94, y: 11.62, z: 0.38, r: 0.15 };
const TENSION_Y = -1.22;

// ---------- colours ----------
const CONCRETE = '#98938a', SLABC = '#857f74', DARK = '#4b4f50', MACHINE = '#6b7f86', CAB = '#bab7af', LINK = '#b0653a', LOADC = '#8f8574', HEAD = '#8c8f8c';

const P = [];
const part = (id, group, primitive, more = {}) => P.push({ id, group, primitive, ...more });

// ---------- 01 shaft and landings ----------
const zig = (x0, x1, y, up) => { // a drafting break line from x0 to x1 (inclusive)
  const n = 8, pts = [];
  for (let i = 0; i <= n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y + (i % 2 === 0 ? 0 : up)]);
  return pts;
};
const lowerWall = (x0, x1) => [[x0, PIT], [x1, PIT], ...zig(x1, x0, GAP[0], 0.12)];
const upperWall = (x0, x1) => [...zig(x0, x1, GAP[1], 0.12), [x1, SLAB[0]], [x0, SLAB[0]]];
const plate = (shape, depth, at, rotation, color, tint, holes) => ({ kind: 'extrude', shape: shape.map(R), ...(holes ? { holes: holes.map((h) => h.map(R)) } : {}), depth, ...(rotation ? { rotation } : {}), at: R(at), ...tinted(color, tint) });
part('shaft-walls', 'shaft', plate(lowerWall(-1.63, 1.23), 0.18, [0, 0, SHAFT.z0 - 0.09], null, 'enamel', CONCRETE), {
  extra: [
    plate(upperWall(-1.63, 1.23), 0.18, [0, 0, SHAFT.z0 - 0.09], null, 'enamel', CONCRETE),
    // left wall: local x runs along −z after the quarter turn about Y
    plate(lowerWall(-SHAFT.z1, -SHAFT.z0), 0.18, [SHAFT.x0 - 0.09, 0, 0], [0, 90, 0], 'enamel', CONCRETE),
    plate(upperWall(-SHAFT.z1, -SHAFT.z0), 0.18, [SHAFT.x0 - 0.09, 0, 0], [0, 90, 0], 'enamel', CONCRETE),
  ],
  connects: ['pit', 'machine-room'], shell: true, castShadow: true,
});
part('pit', 'shaft', bevel(box(-1.63, 1.23, PIT - 0.12, PIT, SHAFT.z0 - 0.18, 1.06), 0.01, 'enamel', CONCRETE), {
  extra: [
    bevel(box(-0.40, -0.36, PIT, 0.5, -0.93, -0.90), 0.004, 'enamel', CONCRETE), bevel(box(-0.04, 0.0, PIT, 0.5, -0.93, -0.90), 0.004, 'enamel', CONCRETE),
    ...[-1.35, -1.08, -0.81, -0.54, -0.27, 0, 0.27].map((y) => cyl('x', 0.012, 0.32, [-0.2, y, -0.915], 'enamel', CONCRETE)),
  ],
  connects: ['car-buffer', 'cw-buffer', 'tension-pulley'], castShadow: false,
});
/** The opening in the wall: 3 mm larger than the steel frame's inside, so the two never share a plane. */
const door = (y) => [[-0.453, y], [0.453, y], [0.453, y + 2.103], [-0.453, y + 2.103]];
part('front-wall', 'shaft', plate(lowerWall(-1.63, 1.23), 0.18, [0, 0, 0.97], null, 'enamel', CONCRETE, [door(FLOORS[1]), door(FLOORS[2])]), {
  extra: [
    plate(upperWall(-1.63, 1.23), 0.18, [0, 0, 0.97], null, 'enamel', CONCRETE, [door(FLOORS[12])]),
    // steel frame round each doorway
    ...[1, 2, 12].map((f) => FLOORS[f]).flatMap((y) => [bevel(box(-0.5, -0.45, y, y + 2.15, 0.87, 1.075), 0.004, 'stainless'), bevel(box(0.45, 0.5, y, y + 2.15, 0.87, 1.075), 0.004, 'stainless'), bevel(box(-0.45, 0.45, y + 2.1, y + 2.15, 0.87, 1.075), 0.004, 'stainless')]),
  ],
  explode: { dir: [-1, 0, 0], dist: 5 }, connects: ['landing-doors-1', 'landing-doors-2', 'landing-doors-12'], shell: true, castShadow: true,
});
const LEAF = [0.812, 0.84]; // landing door leaf, z
const leaf = (side, y) => bevel(box(side < 0 ? -0.49 : 0.002, side < 0 ? -0.002 : 0.49, y + 0.006, y + 2.12, ...LEAF), 0.004, 'stainless');
const hanger = (side, y) => bevel(box(side < 0 ? -0.36 : 0.28, side < 0 ? -0.28 : 0.36, y + 2.1, y + 2.4, 0.828, 0.84), 0.003, 'stainless');
const landingFixed = (y) => [ // sill, hanger track and lock catch of one landing: they stay when the leaves slide
  bevel(box(-1.0, 1.0, y - 0.05, y, 0.80, 0.88), 0.004, 'stainless'),
  bevel(box(-1.0, 1.0, y + 2.33, y + 2.41, 0.845, 0.875), 0.004, 'stainless'),
  bevel(box(-0.056, -0.041, y + 2.125, y + 2.152, 0.80, 0.86), 0.002, 'stainless'),
];
/** The lock on the left leaf: hub, hook bar with its tip behind the catch, and the arm with two rollers above the hub. */
const HUB = [-0.19, 2.17];
const lockOf = (y, color = 'steel', tint = LINK) => [
  bevel(box(HUB[0], -0.017, y + 2.156, y + 2.184, 0.80, 0.818), 0.004, color, tint),
  bevel(box(-0.032, -0.017, y + 2.127, y + 2.17, 0.80, 0.818), 0.002, color, tint),
  cyl('z', 0.024, 0.045, [HUB[0], y + HUB[1], 0.805], color, tint),
  bevel(box(-0.226, -0.154, y + 2.262, y + 2.282, 0.806, 0.814), 0.002, color, tint), bevel(box(-0.2, -0.18, y + 2.17, y + 2.27, 0.806, 0.814), 0.002, color, tint),
  cyl('z', 0.022, 0.04, [-0.2125, y + 2.272, 0.786], color, tint), cyl('z', 0.022, 0.04, [-0.1675, y + 2.272, 0.786], color, tint),
];
part('landing-doors-1', 'shaft', leaf(-1, 0), { extra: [hanger(-1, 0)], bilateral: { axis: 'x' }, explode: { dir: [0, 0, 1], dist: 0.8 }, connects: ['landing-locks', 'car-doors'], castShadow: false });
for (const f of [2, 12]) {
  part(`landing-doors-${f}`, 'shaft', leaf(-1, FLOORS[f]), { extra: [leaf(1, FLOORS[f]), hanger(-1, FLOORS[f]), hanger(1, FLOORS[f]), ...landingFixed(FLOORS[f]), ...lockOf(FLOORS[f], 'stainless', undefined)], explode: { dir: [0, 0, 1], dist: 0.8 }, connects: ['front-wall'], castShadow: false });
}
{
  const [first, ...rest] = lockOf(0);
  part('landing-locks', 'shaft', first, { extra: rest, explode: { dir: [0, 0, 1], dist: 0.8 }, connects: ['landing-doors-1', 'controller'], castShadow: false });
}
const button = (y) => [
  bevel(box(0.66, 0.76, y + 0.98, y + 1.24, 1.06, 1.072), 0.004, 'stainless'),
  ...[1, -1].flatMap((d) => [
    cyl('z', 0.026, 0.012, [0.71, y + 1.11 + d * 0.055, 1.076], 'plastic', '#f1efe8'),
    // the raised triangle of the button: up or down, no lettering
    { kind: 'extrude', shape: [[-0.012, -0.008 * d], [0.012, -0.008 * d], [0, 0.013 * d]], depth: 0.004, at: R([0.71, y + 1.11 + d * 0.055, 1.084]), color: 'stainless' },
  ]),
];
{
  const [first, ...rest] = [1, 2, 12].flatMap((f) => button(FLOORS[f]));
  part('hall-buttons', 'shaft', first, { extra: rest, explode: { dir: [0, 0, 1], dist: 1.8 }, connects: ['controller'], castShadow: false });
}

// ---------- 02 car and doors (standing at floor 1) ----------
const U = [0.83, 0.87]; // car-frame upright, |x|
const upright = (s) => bevel(box(...(s > 0 ? U : [-U[1], -U[0]]), -0.5, 2.78, -0.08, 0.08), 0.004, 'steel', DARK);
part('car-frame', 'car', bevel(box(-0.87, 0.87, 2.62, 2.78, -0.08, 0.08), 0.006, 'steel', DARK), {
  extra: [
    bevel(box(-0.83, 0.83, -0.25, -0.1, -0.08, 0.08), 0.006, 'steel', DARK), upright(-1), upright(1),
    // rope hitch: plate, six sockets
    bevel(box(-0.07, 0.07, 2.78, 2.795, -0.075, 0.075), 0.003, 'steel', DARK),
    ...ROPE_Z.map((z) => ({ kind: 'cylinder', size: [0.0075, 0.0085, 0.05], at: R([0, HITCH_CAR - 0.02, z]), color: 'steel', tint: DARK })),
    // braces from the bottom beam to the platform edge
    tube([[-0.85, 0.9, 0.09], [-0.85, -0.09, 0.62]], 0.014, 0.02, 'steel', DARK), tube([[0.85, 0.9, 0.09], [0.85, -0.09, 0.62]], 0.014, 0.02, 'steel', DARK),
  ],
  explode: { dir: [0, 0, -1], dist: 0 }, connects: ['car-cabin', 'hoist-ropes-car', 'safety-gear', 'guide-shoes'], castShadow: false,
});
part('car-cabin', 'car', bevel(box(-0.82, 0.82, -0.085, 0, -0.72, 0.70), 0.004, 'enamel', CAB), {
  extra: [
    bevel(box(-0.82, 0.82, 0, 2.29, -0.72, -0.695), 0.003, 'enamel', CAB),
    bevel(box(-0.82, -0.795, 0, 2.29, -0.695, 0.70), 0.003, 'enamel', CAB), 
    bevel(box(-0.82, 0.82, 2.27, 2.295, -0.72, 0.70), 0.003, 'enamel', CAB),
    bevel(box(-0.795, -0.45, 0, 2.27, 0.672, 0.70), 0.003, 'enamel', CAB), bevel(box(0.45, 0.795, 0, 2.27, 0.672, 0.70), 0.003, 'enamel', CAB),
    bevel(box(-0.45, 0.45, 2.1, 2.27, 0.672, 0.70), 0.003, 'enamel', CAB),
    // sill, handrail, raised lighting strips; the right side is left open to look in
    bevel(box(-0.82, 0.82, -0.05, 0, 0.70, 0.785), 0.004, 'enamel', CAB),
    tube([[-0.6, 0.92, -0.69], [-0.6, 0.92, -0.64], [0.6, 0.92, -0.64], [0.6, 0.92, -0.69]], 0.014, 0.03, 'enamel', CAB),
    plain(box(-0.55, -0.35, 2.262, 2.27, -0.5, 0.45), 'enamel', CAB), plain(box(0.35, 0.55, 2.262, 2.27, -0.5, 0.45), 'enamel', CAB),
  ],
  connects: ['car-frame', 'car-doors', 'car-panel'], castShadow: true,
});
const CARLEAF = [0.735, 0.76];
part('car-doors', 'car', bevel(box(-0.48, -0.002, 0.006, 2.12, ...CARLEAF), 0.004, 'stainless'), { bilateral: { axis: 'x' }, explode: { dir: [0, 0, 1], dist: 0.35 }, connects: ['door-operator', 'door-vane'], castShadow: false });
part('door-operator', 'car', bevel(box(-0.92, 0.92, 2.14, 2.26, 0.715, 0.745), 0.004, 'casing'), { labelPoint: [-0.42, 0.265, 0.01],
  extra: [
    bevel(box(-0.62, 0.62, 2.30, 2.335, 0.60, 0.74), 0.004, 'casing'),
    cyl('z', 0.075, 0.14, [-0.42, 2.415, 0.66], 'casing'), cyl('z', 0.05, 0.02, [-0.42, 2.415, 0.742], 'casing'), cyl('z', 0.05, 0.02, [0.5, 2.415, 0.742], 'casing'),
    tube([[-0.42, 2.465, 0.742], [0.5, 2.465, 0.742]], 0.006, 0.01, 'casing'), tube([[-0.42, 2.365, 0.742], [0.5, 2.365, 0.742]], 0.006, 0.01, 'casing'),
  ],
  explode: { dir: [0, 0.6, 1], dist: 0.35 }, connects: ['car-doors', 'controller'], castShadow: false,
});
part('door-vane', 'car', bevel(box(-0.252, -0.24, 1.86, 2.36, 0.76, 0.805), 0.003, 'steel', '#c79a2b'), {
  extra: [bevel(box(-0.145, -0.133, 1.86, 2.36, 0.76, 0.805), 0.003, 'steel', '#c79a2b'), bevel(box(-0.252, -0.133, 1.93, 1.96, 0.759, 0.768), 0.002, 'steel', '#c79a2b'), bevel(box(-0.252, -0.133, 2.05, 2.08, 0.759, 0.768), 0.002, 'steel', '#c79a2b')],
  explode: { dir: [0, 0, 1], dist: 0.5 }, connects: ['car-doors', 'landing-locks'], castShadow: false,
});
part('light-curtain', 'car', bevel(box(-0.482, -0.458, 0.05, 1.82, 0.768, 0.79), 0.004, 'plastic', DARK), {
  extra: [bevel(box(0.458, 0.482, 0.05, 1.82, 0.768, 0.79), 0.004, 'plastic', DARK)],
  explode: { dir: [0, 0, 1], dist: 0.5 }, connects: ['light-beams', 'controller'], castShadow: false,
});
part('light-beams', 'car', { kind: 'cylinder', size: [0.0025, 0.0025, 0.916], at: [0, 0.13, 0.779], rotation: [0, 0, 90], color: 'token:hot' }, { repeat: { count: 16, axis: [0, 1, 0], spacing: 0.108 }, explode: { dir: [0, 0, 1], dist: 0.5 }, connects: ['light-curtain'], castShadow: false });
part('car-panel', 'car', bevel(box(0.54, 0.74, 0.82, 1.62, 0.658, 0.672), 0.004, 'stainless'), {
  extra: [
    ...[0, 1, 2, 3, 4, 5].flatMap((i) => [0.6, 0.68].map((x) => cyl('z', 0.024, 0.014, [x, 1.08 + i * 0.075, 0.652], 'plastic', '#f1efe8'))),
    cyl('z', 0.026, 0.014, [0.68, 0.93, 0.652], 'plastic', '#c0392b'), cyl('z', 0.026, 0.014, [0.6, 0.93, 0.652], 'plastic', '#e0a92e'),
  ],
  explode: { dir: [1, 0, 0], dist: 0.6 }, connects: ['controller'], castShadow: false,
});
// Safety gear: a body on each side whose two cheeks straddle the rail blade; the cheeks lean in towards the top (1 in 10).
const TAPER = 0.1, WEDGE_Y = [-0.31, -0.2], BODY_Y = [-0.335, -0.125], WEDGE_IN = 0.0115, WEDGE_TOP = 0.0235;
const cheekIn = (y) => WEDGE_TOP + TAPER * (WEDGE_Y[1] - y);
const yz = (shape, x0, x1, color, tint) => ({ kind: 'extrude', shape: shape.map(([z, y]) => R([-z, y])), depth: r(x1 - x0), rotation: [0, 90, 0], at: R([(x0 + x1) / 2, 0, 0]), ...tinted(color, tint) });
const cheek = (s) => (s > 0
  ? [[cheekIn(BODY_Y[0]), BODY_Y[0]], [0.085, BODY_Y[0]], [0.085, BODY_Y[1]], [cheekIn(BODY_Y[1]), BODY_Y[1]]]
  : [[-0.085, BODY_Y[0]], [-cheekIn(BODY_Y[0]), BODY_Y[0]], [-cheekIn(BODY_Y[1]), BODY_Y[1]], [-0.085, BODY_Y[1]]]);
const both = (a, b) => [[a, b], [-b, -a]];
{
  const pieces = both(0.9, 0.962).flatMap(([x0, x1]) => [1, -1].map((s) => yz(cheek(s), x0, x1, 'steel', MACHINE)));
  const backs = both(0.871, 0.899).flatMap(([x0, x1]) => [1, -1].map((s) => bevel(box(x0, x1, ...BODY_Y, s > 0 ? 0.03 : -0.085, s > 0 ? 0.085 : -0.03), 0.003, 'steel', MACHINE)));
  part('safety-gear', 'car', pieces[0], { extra: [...pieces.slice(1), ...backs], explode: { dir: [0, -1, 0], dist: 0.35 }, connects: ['car-frame', 'safety-wedges', 'car-rails'], castShadow: false });
}
{
  const shape = [[WEDGE_IN, WEDGE_Y[0]], [cheekIn(WEDGE_Y[0]), WEDGE_Y[0]], [cheekIn(WEDGE_Y[1]), WEDGE_Y[1]], [WEDGE_IN, WEDGE_Y[1]]];
  const wedge = both(0.904, 0.958).map(([x0, x1]) => yz(shape, x0, x1, 'steel', LINK));
  const tail = both(0.874, 0.93).map(([x0, x1]) => bevel(box(x0, x1, -0.365, WEDGE_Y[0] - 0.026, 0.0125, 0.024), 0.002, 'steel', LINK));
  const stem = both(0.908, 0.93).map(([x0, x1]) => bevel(box(x0, x1, -0.36, WEDGE_Y[0] + 0.01, 0.0125, 0.024), 0.002, 'steel', LINK));
  part('safety-wedges', 'car', wedge[0], { extra: [wedge[1], ...tail, ...stem], bilateral: { axis: 'z' }, explode: { dir: [0, -1, 0], dist: 0.55 }, connects: ['safety-gear', 'safety-linkage', 'car-rails'], castShadow: false });
}
// Linkage: a cross shaft behind the uprights; one lever per side reaches under the wedges, the right one carries on to the governor rope.
const SHAFT_AT = [0, -0.385, -0.14];
part('safety-linkage', 'car', cyl('x', 0.013, 1.81, SHAFT_AT, 'steel', '#c79a2b'), {
  extra: [
    bevel(box(-0.898, -0.876, -0.395, -0.372, -0.15, 0.04), 0.003, 'steel', '#c79a2b'), bevel(box(0.876, 0.898, -0.395, -0.372, -0.15, 0.25), 0.003, 'steel', '#c79a2b'),
    bevel(box(0.88, 0.955, -0.415, -0.355, 0.212, 0.248), 0.004, 'steel', '#c79a2b'),
  ],
  explode: { dir: [0, -1, 0], dist: 0.7 }, connects: ['governor-rope', 'safety-wedges'], castShadow: false,
});
const shoe = (s, y0, y1) => prism((s > 0 ? (q) => q : mirrorX)([[0.871, -0.042], [0.94, -0.042], [0.94, -0.0095], [0.902, -0.0095], [0.902, 0.0095], [0.94, 0.0095], [0.94, 0.042], [0.871, 0.042]]), y0, y1, 'powder', '#7d5a3a');
part('guide-shoes', 'car', shoe(1, 2.66, 2.78), { extra: [shoe(-1, 2.66, 2.78), shoe(1, -0.5, -0.41), shoe(-1, -0.5, -0.41)], explode: { dir: [0, -1, 0], dist: 0 }, connects: ['car-frame', 'car-rails'], castShadow: false });
part('car-apron', 'car', bevel(box(-0.45, 0.45, -0.8, -0.052, 0.772, 0.784), 0.003, 'steel', '#a6a184'), { explode: { dir: [0, 0, 1], dist: 0.35 }, connects: ['car-cabin'], castShadow: false });
part('load-blocks', 'car', { kind: 'bevelBox', size: [0.34, 0.34, 0.34], bevel: 0.01, at: [-0.57, 0.17, -0.15], color: 'plastic', tint: LOADC }, { repeat: { count: 4, axis: [1, 0, 0], spacing: 0.38 }, connects: ['car-cabin'], castShadow: false });

// ---------- 03 machine room ----------
const SX = SHEAVE.x, SY = SHEAVE.y;
const pitch = 0.018, half = 0.056;
const rim = [[0.2, -half], [0.256, -half]];
for (const z of ROPE_Z) rim.push([0.256, r(z - 0.0085)], [0.2425, r(z - 0.0065)], [0.2335, r(z)], [0.2425, r(z + 0.0065)], [0.256, r(z + 0.0085)]);
rim.push([0.256, half], [0.2, half], [0.2, -half]);
const spokes = (cx, cy, r0, r1, w, d, n, color, tint) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * 360;
  const m = (r0 + r1) / 2;
  return { kind: 'box', size: [r(r1 - r0), w, d], at: R([cx + m * Math.cos((a * Math.PI) / 180), cy + m * Math.sin((a * Math.PI) / 180), 0]), rotation: [0, 0, a], ...tinted(color, tint) };
});
part('traction-motor', 'machine', { kind: 'lathe', profile: [[0, -0.13], [0.3, -0.13], [0.345, -0.1], [0.35, -0.08], [0.35, 0.08], [0.345, 0.1], [0.3, 0.13], [0.12, 0.13], [0.12, 0.15], [0, 0.15]], segments: 56, at: [SX, SY, -0.33], rotation: [90, 0, 0], color: 'powder', tint: MACHINE }, {
  extra: [
    { kind: 'extrude', shape: [[-0.4, 11.36], [0.32, 11.36], [0.24, 11.68], [-0.32, 11.68]].map(([x, y]) => R([x + SX + 0.04, y])), depth: 0.2, at: [0, 0, -0.33], color: 'powder', tint: MACHINE },
    bevel(box(SX - 0.09, SX + 0.09, 12.18, 12.34, -0.42, -0.26), 0.01, 'powder', MACHINE),
  ],
  explode: { dir: [0, 0, -1], dist: 0.7 }, connects: ['traction-sheave', 'machine-brake', 'controller'], castShadow: false,
});
part('traction-sheave', 'machine', { kind: 'lathe', profile: rim, segments: 64, at: [SX, SY, 0], rotation: [90, 0, 0], color: 'steel' }, {
  extra: [
    cyl('z', 0.055, 0.2, [SX, SY, -0.03], 'steel'), ...spokes(SX, SY, 0.05, 0.205, 0.036, 0.05, 6, 'steel'),
    // the brake drum turns with the sheave
    { kind: 'lathe', profile: [[0, -0.04], [0.296, -0.04], [0.3, -0.036], [0.3, 0.036], [0.296, 0.04], [0, 0.04]], segments: 64, at: [SX, SY, -0.13], rotation: [90, 0, 0], color: 'steel' },
  ],
  explode: { dir: [0, 0, 1], dist: 0.5 }, connects: ['traction-motor', 'hoist-ropes-top', 'machine-brake'], castShadow: false,
});
{
  const arc = (r0, r1, a0, a1) => { const n = 8, o = [], i2 = []; for (let i = 0; i <= n; i++) { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; o.push([r1 * Math.cos(a), r1 * Math.sin(a)]); i2.push([r0 * Math.cos(a), r0 * Math.sin(a)]); } return [...o, ...i2.reverse()]; };
  const shoeOf = (s) => ({ kind: 'extrude', shape: (s > 0 ? arc(0.302, 0.335, -38, 38) : arc(0.302, 0.335, 142, 218)).map(([x, y]) => R([x + SX, y + SY])), depth: 0.07, at: [0, 0, -0.13], color: 'powder', tint: LINK });
  const armOf = (s) => bevel(box(...(s > 0 ? [SX + 0.332, SX + 0.375] : [SX - 0.375, SX - 0.332]), 11.4, 12.27, -0.16, -0.1), 0.006, 'powder', LINK);
  const springOf = (s) => ({ kind: 'coil', radius: 0.028, wire: 0.006, turns: 6, length: 0.1, at: R([SX + s * 0.428, 12.2, -0.13]), rotation: [0, 0, 90], segments: 14, radial: 6, color: 'powder', tint: LINK });
  const rodOf = (s) => cyl('x', 0.01, 0.38, [SX + s * 0.3, 12.2, -0.13], 'powder', LINK);
  const nutOf = (s) => cyl('x', 0.032, 0.012, [SX + s * 0.484, 12.2, -0.13], 'powder', LINK);
  part('machine-brake', 'machine', shoeOf(-1), {
    extra: [shoeOf(1), armOf(-1), armOf(1), bevel(box(SX - 0.12, SX + 0.12, 12.165, 12.29, -0.19, -0.07), 0.012, 'powder', LINK), rodOf(-1), rodOf(1), springOf(-1), springOf(1), nutOf(-1), nutOf(1)],
    explode: { dir: [0, 1, 0], dist: 0.7 }, connects: ['traction-motor', 'controller'], castShadow: false,
  });
}
{
  const d = DEFLECTOR, q = [[0.16, -half], [0.214, -half]];
  for (const z of ROPE_Z) q.push([0.214, r(z - 0.0085)], [0.2025, r(z - 0.0065)], [0.1935, r(z)], [0.2025, r(z + 0.0065)], [0.214, r(z + 0.0085)]);
  q.push([0.214, half], [0.16, half], [0.16, -half]);
  part('deflector-sheave', 'machine', { kind: 'lathe', profile: q, segments: 56, at: [d.x, d.y, 0], rotation: [90, 0, 0], color: 'steel' }, {
    extra: [cyl('z', 0.035, 0.36, [d.x, d.y, -0.11], 'steel'), ...spokes(d.x, d.y, 0.03, 0.165, 0.03, 0.03, 5, 'steel')],
    explode: { dir: [-0.3, 0, 1], dist: 0.5 }, connects: ['hoist-ropes-top', 'hoist-ropes-cw'], castShadow: false,
  });
}
part('controller', 'machine', bevel(box(-1.62, -0.86, SLAB[1], 12.95, -1.5, -1.12), 0.012, 'enamel', '#bfc4bd'), {
  extra: [
    bevel(box(-1.243, -1.237, 11.28, 12.88, -1.122, -1.114), 0.001, 'enamel', '#bfc4bd'),
    ...[-1.43, -1.05].flatMap((x) => [12.62, 11.5].map((y) => ({ kind: 'grille', style: 'slats', size: [0.24, 0.16, 0.006], count: 7, bar: 0.008, at: [x, y, -1.117], rotation: [90, 0, 0], color: 'enamel', tint: '#bfc4bd' }))),
    bevel(box(-1.21, -1.19, 11.98, 12.16, -1.12, -1.1), 0.004, 'enamel', '#bfc4bd'),
    // cable duct overhead to the motor's terminal box
    tube([[-1.24, 12.9, -1.3], [-1.24, 13.12, -1.3], [-1.24, 13.12, -0.34], [SX, 13.12, -0.34], [SX, 12.33, -0.34]], 0.022, 0.06, 'enamel', '#bfc4bd'),
  ],
  explode: { dir: [-1, 0, -0.4], dist: 0.6 }, connects: ['traction-motor', 'machine-brake', 'governor', 'ard', 'landing-locks', 'hall-buttons', 'car-panel', 'door-operator', 'light-curtain'], castShadow: false,
});
part('ard', 'machine', bevel(box(0.2, 0.75, SLAB[1], 11.95, -1.5, -1.2), 0.012, 'powder', '#8fa08a'), {
  extra: [bevel(box(0.27, 0.45, 11.3, 11.55, -1.202, -1.19), 0.004, 'powder', '#8fa08a'), bevel(box(0.5, 0.68, 11.3, 11.55, -1.202, -1.19), 0.004, 'powder', '#8fa08a'), { kind: 'grille', style: 'slats', size: [0.4, 0.14, 0.006], count: 6, bar: 0.008, at: [0.475, 11.78, -1.197], rotation: [90, 0, 0], color: 'powder', tint: '#8fa08a' }],
  explode: { dir: [1, 0, -0.2], dist: 0.6 }, connects: ['controller'], castShadow: false,
});
{
  const wheel = (id, group, cy, more) => part(id, group, { kind: 'lathe', profile: [[0.118, -0.016], [0.158, -0.016], [0.158, -0.009], [0.145, 0], [0.158, 0.009], [0.158, 0.016], [0.118, 0.016], [0.118, -0.016]], segments: 40, at: [GOV.x, cy, GOV.z], rotation: [0, 0, 90], color: 'steel', tint: '#8f9ca0' }, more);
  const spoke = (cy, n, w) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI, m = 0.07; return { kind: 'box', size: [0.016, w, 0.1], at: R([GOV.x, cy + m * Math.sin(a), GOV.z + m * Math.cos(a)]), rotation: [r((-a * 180) / Math.PI), 0, 0], color: 'steel', tint: '#8f9ca0' }; });
  const weights = [0, Math.PI].map((a) => ({ kind: 'bevelBox', size: [0.022, 0.05, 0.085], bevel: 0.006, at: R([GOV.x + 0.024, GOV.y + 0.075 * Math.sin(a + 0.6), GOV.z + 0.075 * Math.cos(a + 0.6)]), rotation: [r(((-a - 0.6) * 180) / Math.PI + 90), 0, 0], color: 'steel', tint: LINK }));
  wheel('governor', 'machine', GOV.y, { extra: [cyl('x', 0.022, 0.1, [GOV.x, GOV.y, GOV.z], 'steel', '#8f9ca0'), ...spoke(GOV.y, 4, 0.024), ...weights], explode: { dir: [0, 1, 0], dist: 0.5 }, connects: ['governor-jaw', 'governor-rope', 'controller'], castShadow: false });
  // The jaw beside the rope on the car side; it swings in and pins the rope against the fixed plate of the stand.
  part('governor-jaw', 'machine', bevel(box(GOV.x - 0.014, GOV.x + 0.014, 11.36, 11.43, 0.255, 0.285), 0.004, 'steel', LINK), {
    extra: [bevel(box(GOV.x - 0.012, GOV.x + 0.012, 11.385, 11.405, 0.28, 0.34), 0.003, 'steel', LINK), cyl('x', 0.012, 0.05, [GOV.x, 11.395, 0.34], 'steel', LINK)],
    explode: { dir: [0, 1, 0], dist: 0.25 }, connects: ['governor', 'governor-rope'], castShadow: false,
  });
  wheel('tension-pulley', 'ropes-rails', TENSION_Y, { extra: [cyl('x', 0.022, 0.08, [GOV.x, TENSION_Y, GOV.z], 'steel', '#8f9ca0'), ...spoke(TENSION_Y, 4, 0.024)], explode: { dir: [0, 0, 1], dist: 0.4 }, connects: ['governor-rope', 'pit'], castShadow: false });
}
const ROOM = { x0: -1.83, x1: 1.63, z0: -1.68, z1: 1.06, y1: 13.45 };
part('machine-room', 'machine', bevel(box(ROOM.x0, ROOM.x1, SLAB[1], ROOM.y1, ROOM.z0, ROOM.z0 + 0.15), 0.01, 'enamel', CONCRETE), {
  extra: [
    bevel(box(ROOM.x0, ROOM.x0 + 0.15, SLAB[1], ROOM.y1, ROOM.z0 + 0.15, ROOM.z1), 0.01, 'enamel', CONCRETE),
    bevel(box(ROOM.x0 - 0.12, ROOM.x1 + 0.12, ROOM.y1, ROOM.y1 + 0.15, ROOM.z0 - 0.12, ROOM.z1 + 0.12), 0.01, 'enamel', CONCRETE),
    bevel(box(ROOM.x1 - 0.15, ROOM.x1, SLAB[1], ROOM.y1, ROOM.z1 - 0.15, ROOM.z1), 0.01, 'enamel', CONCRETE),
    { kind: 'grille', style: 'slats', size: [0.6, 0.4, 0.04], count: 8, bar: 0.03, at: [1.1, 12.85, ROOM.z0 + 0.16], rotation: [90, 0, 0], color: 'enamel', tint: CONCRETE },
  ],
  connects: ['shaft-walls', 'controller'], shell: true, castShadow: true,
});

// ---------- 04 ropes, counterweight and rails ----------
const rope = (x, y0, y1) => ({ kind: 'cylinder', size: [ROPE_R, ROPE_R, r(y1 - y0)], at: R([x, (y0 + y1) / 2, ROPE_Z[0]]), color: 'steel', tint: '#6f7476' });
const six = { count: 6, axis: [0, 0, 1], spacing: pitch };
part('hoist-ropes-car', 'ropes-rails', rope(0, HITCH_CAR, SY), { repeat: six, connects: ['hoist-ropes-top', 'car-frame'], castShadow: false });
{
  // Over the sheave and down to the deflector: both wheels on the same side of the rope (an outer common tangent).
  const d = DEFLECTOR, dx = d.x - SX, dy = d.y - SY, L = Math.hypot(dx, dy);
  const base = Math.atan2(dy, dx), nrm = base - Math.acos((SHEAVE.r - d.r) / L);
  const over = []; // points from the car side, over the top, to the vertical fall beside the counterweight
  const steps = (cx, cy, rad, a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; over.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a), 0]); } };
  const tangent = nrm < 0 ? nrm + 2 * Math.PI : nrm;
  steps(SX, SY, SHEAVE.r, 0, tangent, 16);
  steps(d.x, d.y, d.r, tangent, Math.PI, 6);
  const t = tube(over.map(([x, y]) => [x, y, ROPE_Z[0]]), ROPE_R, 0.02, 'steel', '#6f7476');
  part('hoist-ropes-top', 'ropes-rails', t, { repeat: six, connects: ['traction-sheave', 'deflector-sheave', 'hoist-ropes-car', 'hoist-ropes-cw'], castShadow: false });
  console.log('wrap on the sheave', r((tangent * 180) / Math.PI, 1), 'deg');
}
part('hoist-ropes-cw', 'ropes-rails', rope(CW.x, HITCH_CW, DEFLECTOR.y), { repeat: six, connects: ['hoist-ropes-top', 'counterweight'], castShadow: false });
{
  const b = CW.bottom, x0 = CW.x - 0.09, x1 = CW.x + 0.09, top = b + CW.height;
  part('counterweight', 'ropes-rails', bevel(box(x0 + 0.02, x1 - 0.02, b, b + 0.11, -0.5, 0.5), 0.004, 'powder', DARK), {
    extra: [
      bevel(box(x0 + 0.02, x1 - 0.02, top - 0.13, top, -0.5, 0.5), 0.004, 'powder', DARK),
      bevel(box(x0 + 0.03, x1 - 0.03, b + 0.11, top - 0.13, -0.5, -0.455), 0.003, 'powder', DARK), bevel(box(x0 + 0.03, x1 - 0.03, b + 0.11, top - 0.13, 0.455, 0.5), 0.003, 'powder', DARK),
      ...Array.from({ length: 14 }, (_, i) => bevel(box(x0, x1, b + 0.116 + i * 0.112, b + 0.116 + i * 0.112 + 0.104, -0.45, 0.45), 0.008, 'powder', '#7a7d7b')),
      ...ROPE_Z.map((z) => ({ kind: 'cylinder', size: [0.0085, 0.0075, 0.06], at: R([CW.x, HITCH_CW - 0.03, z]), color: 'powder', tint: DARK })),
      ...[b + 0.055, top - 0.065].flatMap((y) => [1, -1].map((s) => bevel(box(CW.x - 0.035, CW.x + 0.035, y - 0.05, y + 0.05, ...(s > 0 ? [0.5, 0.545] : [-0.545, -0.5])), 0.004, 'powder', DARK))),
    ],
    explode: { dir: [-1, 0, 0], dist: 0.8 }, connects: ['hoist-ropes-cw', 'cw-rails'], castShadow: true,
  });
}
{
  const RY = [PIT + 0.02, SLAB[0] - 0.06];
  const carT = [[0.906, -0.008], [0.968, -0.008], [0.972, -0.0445], [0.984, -0.0445], [0.984, 0.0445], [0.972, 0.0445], [0.968, 0.008], [0.906, 0.008]];
  const ys = [-0.9, 1.6, 4.1, 6.9, 9.4];
  part('car-rails', 'ropes-rails', prism(carT, ...RY, 'steel'), {
    extra: [prism(mirrorX(carT), ...RY, 'steel'), ...ys.flatMap((y) => [1, -1].map((s) => plain(box(...(s > 0 ? [0.985, 1.02] : [-1.02, -0.985]), y, y + 0.05, SHAFT.z0, 0.045), 'steel')))],
    connects: ['car-frame', 'guide-shoes', 'safety-gear'], castShadow: false,
  });
  const cwT = (s) => { const q = [[-0.0045, 0.55], [0.0045, 0.55], [0.0045, 0.595], [0.034, 0.598], [0.034, 0.607], [-0.034, 0.607], [-0.034, 0.598], [-0.0045, 0.595]].map(([x, z]) => [x + CW.x, s * z]); return s > 0 ? q : q.reverse(); };
  part('cw-rails', 'ropes-rails', prism(cwT(1), ...RY, 'steel'), {
    extra: [prism(cwT(-1), ...RY, 'steel'), ...ys.flatMap((y) => [1, -1].map((s) => plain(box(SHAFT.x0, CW.x + 0.034, y, y + 0.05, ...(s > 0 ? [0.608, 0.64] : [-0.64, -0.608])), 'steel')))],
    connects: ['counterweight'], castShadow: false,
  });
}
part('governor-rope', 'ropes-rails', cyl('y', 0.005, GOV.y - TENSION_Y, [GOV.x, (GOV.y + TENSION_Y) / 2, GOV.z - GOV.r], 'steel', '#6f7476'), {
  extra: [cyl('y', 0.005, GOV.y - TENSION_Y, [GOV.x, (GOV.y + TENSION_Y) / 2, GOV.z + GOV.r], 'steel', '#6f7476'),
    ...[[GOV.y, 1], [TENSION_Y, -1]].map(([cy, s]) => tube(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [GOV.x, cy + s * GOV.r * Math.sin(a), GOV.z - GOV.r * Math.cos(a)]; }), 0.005, 0.02, 'steel', '#6f7476'))],
  connects: ['governor', 'governor-jaw', 'tension-pulley', 'safety-linkage'], castShadow: false,
});
const buffer = (x, z, k) => [
  { kind: 'lathe', profile: [[0, 0], [0.13 * k, 0], [0.13 * k, 0.02], [0.075 * k, 0.03], [0.075 * k, 0.4], [0.062 * k, 0.42], [0.04 * k, 0.42], [0.04 * k, 0.74], [0.07 * k, 0.745], [0.07 * k, 0.8], [0, 0.8]], segments: 32, at: [x, PIT, z], color: 'powder', tint: '#a8893f' },
];
part('car-buffer', 'ropes-rails', buffer(0, 0, 1)[0], { explode: { dir: [0, 0, 1], dist: 0.6 }, connects: ['pit', 'car-frame'], castShadow: false });
part('cw-buffer', 'ropes-rails', buffer(CW.x, 0, 0.9)[0], { explode: { dir: [0, 0, 1], dist: 0.6 }, connects: ['pit', 'counterweight'], castShadow: false });

// ---------- context (no labels, no selection) ----------
const slabOf = (y) => bevel(box(-2.3, 1.9, y - 0.2, y, 1.06, 2.35), 0.01, 'enamel', SLABC);
part('floor-slabs', undefined, slabOf(FLOORS[1]), { extra: [slabOf(FLOORS[2]), slabOf(FLOORS[12]), ...landingFixed(FLOORS[1]).map((p) => ({ ...p, color: 'enamel', tint: SLABC }))], context: true, castShadow: false });
{
  const hole = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  part('roof-slab', undefined, { kind: 'extrude', shape: [[-2.5, -2.0], [2.2, -2.0], [2.2, 2.0], [-2.5, 2.0]], holes: [hole(-0.09, 0.09, -0.11, 0.11), hole(-1.34, -1.16, -0.11, 0.11), hole(0.88, 1.0, 0.17, 0.59)], depth: 0.2, rotation: [90, 0, 0], at: [0, 11.1, 0], color: 'enamel', tint: SLABC }, { context: true, castShadow: false });
}
part('governor-stand', undefined, bevel(box(GOV.x - 0.09, GOV.x - 0.045, SLAB[1], 11.7, 0.3, 0.46), 0.006, 'powder', MACHINE), {
  extra: [
    // supporting beams of the machine and the bearing of the deflector wheel
    bevel(box(-1.32, 0.42, SLAB[1], 11.36, -0.28, -0.2), 0.004, 'powder', DARK), bevel(box(-1.32, 0.42, SLAB[1], 11.36, -0.46, -0.38), 0.004, 'powder', DARK),
    bevel(box(DEFLECTOR.x - 0.07, DEFLECTOR.x + 0.07, 11.36, 11.5, -0.28, -0.2), 0.006, 'powder', DARK),
    bevel(box(GOV.x - 0.09, GOV.x + 0.08, SLAB[1], 11.225, 0.6, 0.72), 0.004, 'powder', MACHINE), bevel(box(GOV.x - 0.09, GOV.x - 0.045, SLAB[1], 11.225, 0.12, 0.72), 0.004, 'powder', MACHINE),
    // the fixed plate the jaw presses the rope against
    bevel(box(GOV.x - 0.05, GOV.x + 0.016, 11.35, 11.44, 0.2, 0.2235), 0.003, 'powder', MACHINE), bevel(box(GOV.x - 0.09, GOV.x - 0.045, 11.35, 11.44, 0.2, 0.34), 0.003, 'powder', MACHINE),
    // the overspeed switch beside the wheel
    bevel(box(GOV.x + 0.03, GOV.x + 0.07, 11.6, 11.66, 0.575, 0.64), 0.004, 'powder', DARK), bevel(box(GOV.x - 0.05, GOV.x + 0.07, 11.59, 11.6, 0.575, 0.64), 0.003, 'powder', MACHINE), bevel(box(GOV.x - 0.09, GOV.x - 0.045, 11.225, 11.6, 0.6, 0.64), 0.003, 'powder', MACHINE),
    // the weighted frame that keeps the governor rope tight
    bevel(box(GOV.x - 0.07, GOV.x - 0.035, TENSION_Y - 0.24, TENSION_Y + 0.05, GOV.z - 0.03, GOV.z + 0.03), 0.004, 'powder', MACHINE), bevel(box(GOV.x - 0.12, GOV.x + 0.1, TENSION_Y - 0.33, TENSION_Y - 0.2, GOV.z - 0.12, GOV.z + 0.12), 0.01, 'powder', DARK),
  ],
  context: true, castShadow: false,
});

// ---------- texts ----------
for (const p of P) {
  const t = text.parts[p.id];
  if (!t) throw new Error(`no text for ${p.id}`);
  Object.assign(p, { name: t.name, summary: t.summary, detail: t.detail }, t.chain ? { chainName: t.chain } : {});
  if (p.group === undefined) delete p.group;
}
const order = ['id', 'name', 'chainName', 'group', 'summary', 'detail', 'primitive', 'extra', 'repeat', 'bilateral', 'explode', 'connects', 'shell', 'context', 'castShadow', 'labelPoint'];
for (const p of P) for (const k of Object.keys(p)) if (!order.includes(k)) throw new Error(`${p.id}: field "${k}" is not written out`);
const parts = P.map((p) => Object.fromEntries(order.filter((k) => p[k] !== undefined && !(k === 'explode' && p[k].dist === 0)).map((k) => [k, p[k]])));

// ---------- moving the car: three resting places, a trip up and a trip down ----------
const CAR = P.filter((p) => p.group === 'car').map((p) => p.id);
const lenCar = SY - HITCH_CAR, lenCw = DEFLECTOR.y - HITCH_CW;
const PIVOT_CAR = [0, SY, 0], PIVOT_CW = [CW.x, DEFLECTOR.y, 0];
/** Every moving part's transform when the car stands `d` metres above floor 1 (the ropes keep their upper ends). */
const moved = (d) => ({
  ...Object.fromEntries(CAR.map((id) => [id, { offset: [0, r(d), 0] }])),
  counterweight: { offset: [0, r(-d), 0] },
  'hoist-ropes-car': { scale: [1, r((lenCar - d) / lenCar, 6), 1] },
  'hoist-ropes-cw': { scale: [1, r((lenCw + d) / lenCw, 6), 1] },
});
const deg = (d, radius) => r((d / radius) * (180 / Math.PI), 2);
/** Wheel turns for the same rise: car side of the sheave goes up, so it turns anticlockwise seen from the landing. */
const turned = (d) => ({
  'traction-sheave': { rotation: [0, 0, deg(d, SHEAVE.r)] },
  'deflector-sheave': { rotation: [0, 0, deg(d, DEFLECTOR.r)] },
  governor: { rotation: [deg(d, GOV.r), 0, 0] },
  'tension-pulley': { rotation: [deg(d, GOV.r), 0, 0] },
});
const PIVOTS = { 'hoist-ropes-car': PIVOT_CAR, 'hoist-ropes-cw': PIVOT_CW };
const withPivot = (m) => Object.fromEntries(Object.entries(m).map(([id, t]) => [id, PIVOTS[id] ? { pivot: PIVOTS[id], ...t } : t]));
const T = { start: 1, stop: 6, end: 8 }; // seconds of one clip: stand, travel, stand
const clip = (dir) => {
  const from = { ...moved(dir === 'up' ? 0 : RISE), ...turned(dir === 'up' ? 0 : RISE) }, to = { ...moved(dir === 'up' ? RISE : 0), ...turned(dir === 'up' ? RISE : 0) };
  return Object.keys(from).map((id) => ({
    id: `trip-${dir}-${id}`, target: id, kind: 'sequence', ...(PIVOTS[id] ? { pivot: PIVOTS[id] } : {}), loop: true,
    keys: [{ t: 0, ...from[id] }, { t: T.start, ...from[id] }, { t: T.stop, ...to[id] }, { t: T.end, ...to[id] }],
  }));
};
const OPEN = { scale: [1.04, 1, 1] }, SHUT = { scale: [1, 1, 1] };
const brakeClip = (dir) => ({ id: `trip-${dir}-brake`, target: 'machine-brake', kind: 'sequence', pivot: [SX, SY, -0.13], loop: true, keys: [{ t: 0, ...SHUT }, { t: 0.6, ...SHUT }, { t: 0.9, ...OPEN }, { t: 6.1, ...OPEN }, { t: 6.4, ...SHUT }, { t: T.end, ...SHUT }] });
// Doors: the car doors start first; the vane pushes the rollers, the hook lifts out of its catch, and only then the landing doors follow.
const SLIDE = -0.45, LEAD = -0.024, HOOK = 14, HUB_AT = [HUB[0], HUB[1], 0.805];
const doorMove = (lead, lift) => {
  const shut = { offset: [0, 0, 0], ...(lift ? { rotation: [0, 0, 0] } : {}) }, free = { offset: [lead, 0, 0], ...(lift ? { rotation: [0, 0, lift] } : {}) }, open = { offset: [r(SLIDE + lead), 0, 0], ...(lift ? { rotation: [0, 0, lift] } : {}) };
  return { shut, free, open };
};
const DOORS = { 'car-doors': doorMove(LEAD, 0), 'door-vane': doorMove(LEAD, 0), 'landing-doors-1': doorMove(0, 0), 'landing-locks': doorMove(0, HOOK) };
const doorsClip = Object.entries(DOORS).map(([id, m]) => ({
  id: `doors-${id}`, target: id, kind: 'sequence', ...(id === 'landing-locks' ? { pivot: HUB_AT } : {}), loop: true,
  keys: [{ t: 0, ...m.shut }, { t: 1, ...m.shut }, { t: 1.6, ...m.free }, { t: 3.6, ...m.open }, { t: 5.6, ...m.open }, { t: 7.6, ...m.free }, { t: 8.2, ...m.shut }, { t: 9, ...m.shut }],
}));
const animations = [...clip('up'), brakeClip('up'), ...clip('down'), brakeClip('down'), ...doorsClip];
const LIFT = 0.035, TILT = r((-Math.asin(LIFT / -SHAFT_AT[2]) * 180) / Math.PI, 2);
const poses = {
  'car-at-2': { ...withPivot(moved(FLOORS[2])), duration: 1.2 },
  'car-at-12': { ...withPivot(moved(RISE)), duration: 1.6 },
  'doors-open-1': { ...Object.fromEntries(Object.entries(DOORS).map(([id, m]) => [id, { ...(id === 'landing-locks' ? { pivot: HUB_AT } : {}), ...m.open }])), duration: 1.2 },
  'brake-open': { 'machine-brake': { pivot: [SX, SY, -0.13], ...OPEN }, duration: 0.6 },
  'safety-test': {
    'governor-jaw': { pivot: [GOV.x, 11.395, 0.34], offset: [0, 0, -0.0265] },
    'safety-wedges': { offset: [0, LIFT, r(-LIFT * TAPER)] },
    'safety-linkage': { pivot: SHAFT_AT, rotation: [TILT, 0, 0] },
    duration: 0.8,
  },
};

// ---------- flows ----------
const duct = [[-1.24, 12.4, -1.3], [-1.24, 13.12, -1.3], [-1.24, 13.12, -0.34], [SX, 13.12, -0.34], [SX, 12.33, -0.34], [SX, 11.95, -0.33]];
const supply = [[-1.68, 12.4, -1.3], [-1.24, 12.4, -1.3]];
const EL = 'token:en-electrical', HEAT = 'token:en-heat', SIG = 'token:signal';
const plume = (id, x, y, z) => ({ id, path: [[x, y, z], [x + 0.02, y + 0.35, z], [x, y + 0.7, z]] });
const flows = [
  { id: 'power-in', group: 'energy-signals', path: [...supply, ...duct.slice(1)], speed: 0.7, color: EL, ends: 'fade', count: 200, size: 1.6, spread: 0.03, clip: false, parts: ['controller', 'traction-motor'] },
  { id: 'power-back', group: 'energy-signals', path: [...duct].reverse().concat([...supply].reverse().slice(1)), speed: 0.7, color: EL, ends: 'fade', count: 200, size: 1.6, spread: 0.03, clip: false, parts: ['traction-motor', 'controller'] },
  { id: 'machine-heat', group: 'energy-signals', paths: [plume('motor', SX - 0.2, 12.2, -0.4), plume('cabinet', -1.24, 12.98, -1.3), plume('brake', SX + 0.3, 12.3, -0.13)], speed: 0.16, color: HEAT, ends: 'fade', count: 110, size: 1.0, spread: [0.12, 0.02, 0.05], clip: false, parts: ['traction-motor', 'controller', 'machine-brake'] },
  { id: 'call-signal', group: 'energy-signals', path: [[0.71, 1.11, 1.1], [0.71, 1.11, 0.97], [1.12, 1.3, 0.97], [1.12, 10.9, 0.97], [1.12, 11.3, 0.9], [1.0, 11.3, -1.3], [-0.9, 11.4, -1.3]], speed: 2.2, color: SIG, ends: 'fade', count: 260, size: 2.2, spread: 0.02, clip: false, parts: ['hall-buttons', 'controller'] },
].map((f) => (f.path ? { ...f, path: f.path.map(R) } : { ...f, paths: f.paths.map((p) => ({ ...p, path: p.path.map(R) })) }));

// ---------- the try-it table: worked out from the design study (sources.json S1) ----------
const STUDY = { car: 1100, counterweight: 1550, g: 9.8, speed: 1.75, efficiency: 0.8, rise: 30.8, loads: [0, 250, 500, 750, 1000] };
function trip(load, balanced, dir) {
  const s = STUDY, w = s.car + load - (balanced ? s.counterweight : 0), lifts = dir === 'up' ? w > 0 : w < 0;
  const mech = Math.abs(w) * s.g;
  return { w, role: lifts ? 'lifts' : 'holds-back', kw: lifts ? r((mech * s.speed) / s.efficiency / 1000, 1) : 0, wh: lifts ? r((mech * s.rise) / s.efficiency / 3600, 0) : 0, back: lifts ? 0 : r((mech * s.rise * s.efficiency) / 3600, 0) };
}
const rows = STUDY.loads.flatMap((load) => ['with', 'without'].flatMap((cw) => ['up', 'down'].map((dir) => {
  const t = trip(load, cw === 'with', dir);
  return { when: { load, counterweight: cw, direction: dir }, set: { 'imbalance-kg': t.w, 'motor-kw': t.kw, 'trip-wh': t.wh, 'back-wh': t.back, role: t.role }, source: ['S1'] };
})));

// ---------- the rest ----------
const cam = (position, target, fov) => ({ position, target, fov });
const hero = cam([20.04, 9.29, 31.49], [0, 4.6, 0], 30);
const C = text.controls, O = text.outputs;
const tripIds = (dir) => animations.filter((a) => a.id.startsWith(`trip-${dir}-`)).map((a) => a.id);
const data = {
  parts,
  groups: [
    { id: 'shaft', name: text.groups.shaft, color: 'token:ink-3' },
    { id: 'car', name: text.groups.car, color: 'token:ink-2' },
    { id: 'machine', name: text.groups.machine, color: 'token:neutral' },
    { id: 'ropes-rails', name: text.groups['ropes-rails'], color: 'token:ink' },
    { id: 'energy-signals', name: text.groups['energy-signals'], color: 'token:en-electrical' },
  ],
  flows,
  animations,
  views: {
    assembled: { camera: hero },
    xray: { camera: hero },
    exploded: { camera: cam([19.2, 9.3, 31.5], [-0.8, 4.6, 0.4], 30) },
    cutaway: { normal: [-1, 0, 0], offset: 0.02 },
    cuts: { doorway: { normal: [-1, 0, 0], offset: 0.02, label: { en: 'Doorway section', zh: '门口剖面' } }, rail: { normal: [-1, 0, 0], offset: 0.9595, label: { en: 'Section through the rail', zh: '导轨处的剖面' } } },
    section: { plane: 'xy' },
    cover: cam([16.5, 9.5, 26], [0, 5.9, 0], 30),
  },
  spec: text.spec,
  telemetry: [
    { key: text.telemetry.motor, unit: 'kW', follow: 'motor-kw', lag: 0, decimals: 1 },
    { key: text.telemetry.energy, unit: 'Wh', follow: 'trip-wh', lag: 0, decimals: 0 },
    { key: text.telemetry.imbalance, unit: 'kg', follow: 'imbalance-kg', lag: 0, decimals: 0 },
    { key: text.telemetry.back, unit: 'Wh', follow: 'back-wh', lag: 0, decimals: 0 },
  ],
  presets: [
    { id: 'hero', label: { en: 'Hero', zh: '全景' }, camera: hero },
    { id: 'landing', label: { en: 'Landing', zh: '候梯厅' }, camera: cam([2.6, 1.9, 7.2], [0.1, 1.25, 0.95], 32) },
    { id: 'whole-shaft', label: { en: 'Shaft', zh: '井道' }, camera: cam([19.25, 7.9, 30.14], [-0.2, 4.61, 0], 30), view: 'xray' },
    { id: 'machine-view', label: { en: 'Machine', zh: '机房' }, camera: cam([2.4, 13.3, 4.6], [-0.35, 11.85, -0.2], 32), view: 'xray' },
    { id: 'safety', label: { en: 'Safety gear', zh: '安全钳' }, camera: cam([2.25, 0.0, 0.75], [0.9, -0.24, 0.04], 26), view: 'xray' },
    { id: 'doorway-view', label: { en: 'Doorway', zh: '门口' }, camera: cam([-1.5, 2.45, 2.5], [-0.15, 1.95, 0.78], 30), view: 'xray' },
  ],
  poses,
  sim: {
    kind: 'table',
    controls: [
      { id: 'load', kind: 'step', values: STUDY.loads, default: 0, unit: 'kg', label: C.load.label },
      { id: 'counterweight', kind: 'choice', default: 'with', label: C.counterweight.label, options: ['with', 'without'].map((id) => ({ id, label: C.counterweight.options[id] })) },
      { id: 'direction', kind: 'choice', default: 'up', label: C.direction.label, options: ['up', 'down'].map((id) => ({ id, label: C.direction.options[id] })) },
      { id: 'car', kind: 'choice', default: 'trip', label: C.car.label, options: ['trip', 'stopped', 'doors', 'call'].map((id) => ({ id, label: C.car.options[id] })) },
    ],
    outputs: [
      { id: 'imbalance-kg', label: O['imbalance-kg'].label, unit: 'kg', decimals: 0, tag: 'sim' },
      { id: 'motor-kw', label: O['motor-kw'].label, unit: 'kW', decimals: 1, tag: 'sim' },
      { id: 'trip-wh', label: O['trip-wh'].label, unit: 'Wh', decimals: 0, tag: 'sim' },
      { id: 'back-wh', label: O['back-wh'].label, unit: 'Wh', decimals: 0, tag: 'sim' },
      { id: 'role', kind: 'state', label: O.role.label, states: O.role.states },
    ],
    table: { experiments: { balance: { keys: ['load', 'counterweight', 'direction'], rows } } },
    bind: [
      { control: 'load', part: 'load-blocks', count: { per: 250 } },
      { control: 'car', part: 'light-beams', visible: { eq: 'doors' } },
      { control: 'counterweight', part: ['counterweight', 'hoist-ropes-cw'], visible: { eq: 'with' } },
      { output: 'role', flow: 'power-in', visible: { eq: 'lifts' } },
      { output: 'role', flow: 'power-back', visible: { eq: 'holds-back' } },
      { control: 'car', flow: ['power-in', 'power-back', 'machine-heat'], visible: { eq: 'trip' } },
      { control: 'car', flow: 'call-signal', visible: { eq: 'call' } },
      { control: 'car', animation: [...tripIds('up'), ...tripIds('down')], enabled: { eq: 'trip' } },
      { control: 'direction', animation: tripIds('up'), enabled: { eq: 'up' } },
      { control: 'direction', animation: tripIds('down'), enabled: { eq: 'down' } },
      { control: 'car', animation: doorsClip.map((a) => a.id), enabled: { eq: 'doors' } },
    ],
  },
};
// A label rides along with a part that a clip carries.
const carried = new Set(animations.filter((a) => a.kind === 'sequence').map((a) => a.target));
for (const p of data.parts) if (carried.has(p.id) && !p.context) p.labelMoves = true;
writeFileSync(out, JSON.stringify(data, null, 1) + '\n');
console.log('parts', parts.length, 'animations', animations.length, 'rope lengths', r(lenCar), r(lenCw), 'tilt', TILT);
