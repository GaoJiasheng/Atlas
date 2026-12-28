// Builds src/content/topics/t-rex/data/parts.json from rig.json (written by build-model.ts), the texts in
// part-text.json and the numbers below. Spec: docs/98 §2–§8. Metres, 1:1, +x towards the head, y = 0 the ground,
// z = 0 the plane of symmetry; +z is the animal's right side, which faces the reader in the side view.
// Run: node scripts/geo/t-rex/build-parts.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (name) => JSON.parse(readFileSync(join(here, name), 'utf8'));
const text = read('part-text.json'), rig = read('rig.json');
const t = ([en, zh]) => ({ en, zh });

const BONE = { color: 'plastic', tint: 'token:mat-bone-tan' }, TOOTH = { color: 'plastic', tint: '#e2d3ab' };
const paired = new Set(['eye-socket-eye', 'shoulder', 'upper-arm', 'forearm', 'hand', 'thigh-bone', 'shin-bones', 'upper-foot', 'toes', 'tail-muscle']);
const parts = [];
const add = (id, group, more) => {
  const w = text[id];
  parts.push({ id, name: t(w.name), group, summary: t(w.summary), detail: t(w.detail), ...(more.primitive ? {} : { mesh: id }), ...(paired.has(id) ? { bilateral: { axis: 'z', side: 'right', mesh: `${id}-l` } } : {}), ...more });
};
const bone = (id, group, dir, dist, connects, more = {}) => add(id, group, { material: BONE, explode: { dir, dist }, connects, ...more });

bone('skull', 'head', [1, 0.55, 0], 1.1, ['lower-jaw', 'neck', 'teeth-upper']);
bone('lower-jaw', 'head', [1, -0.35, 0], 1.0, ['teeth-lower']);
add('teeth-upper', 'head', { material: TOOTH, explode: { dir: [1, 0.1, 0], dist: 1.05 }, clip: false });
add('teeth-lower', 'head', { material: TOOTH, explode: { dir: [1, -0.1, 0], dist: 1.0 }, clip: false });
add('replacement-tooth', 'head', { material: { color: 'plastic', tint: '#c98a5a' }, explode: { dir: [1, 0.1, 0], dist: 1.05 }, connects: ['teeth-upper'], clip: false });
add('brain-cavity', 'head', { material: { color: 'plastic', tint: '#b8705c' }, explode: { dir: [1, 0.55, 0], dist: 1.1 }, connects: ['skull'], clip: false });
add('eye-socket-eye', 'head', { material: { color: 'plastic', tint: '#3a2e22' }, explode: { dir: [1, 0.55, 0], dist: 1.1 }, connects: ['skull'] });
bone('neck', 'trunk-arms', [0.6, 1, 0], 0.7, ['back']);
bone('back', 'trunk-arms', [0, 1, 0], 0.7, ['hips', 'ribs']);
bone('ribs', 'trunk-arms', [0, 0, 0], 0, ['shoulder']);
bone('shoulder', 'trunk-arms', [0.3, 0, 1], 0.7, ['upper-arm']);
bone('upper-arm', 'trunk-arms', [0.4, -0.2, 1], 0.85, ['forearm']);
bone('forearm', 'trunk-arms', [0.5, -0.4, 1], 0.95, ['hand']);
bone('hand', 'trunk-arms', [0.6, -0.6, 1], 1.05, []);
bone('hips', 'hips-legs', [-0.4, 1, 0], 0.7, ['thigh-bone', 'tail-front']);
bone('thigh-bone', 'hips-legs', [0, 0.1, 1], 0.6, ['shin-bones']);
bone('shin-bones', 'hips-legs', [0, 0, 1], 0.7, ['upper-foot']);
bone('upper-foot', 'hips-legs', [0, 0, 1], 0.8, ['toes']);
bone('toes', 'hips-legs', [0.2, 0, 1], 0.9, []);
bone('tail-front', 'tail', [-1, 0.2, 0], 0.6, ['tail-back']);
bone('tail-back', 'tail', [-1, 0.2, 0], 1.0, []);
add('tail-muscle', 'tail', { material: { color: 'plastic', tint: '#a5604e' }, explode: { dir: [-0.3, -0.3, 1], dist: 0.7 }, connects: ['tail-front', 'thigh-bone'] });
add('single-tooth', 'beside', { material: TOOTH, clip: false });
add('child', 'beside', { material: { color: 'plastic', tint: '#5d6a70' }, clip: false });

// The bus, in the quiet blue-grey of the child's outline so that the bones stand out in front of it: a plain two-storey body, 11.995 × 2.55 × 4.30 m, its front level with the animal's nose.
const [BL, BH, BW] = [11.995, 4.3, 2.55], x1 = rig.points.snout, cx = x1 - BL / 2, cz = -3.35, r = (v) => Math.round(v * 1e4) / 1e4;
const BODY = '#7e8a8f', GLASS = '#657177', DARK = '#4d5659';
const slab = (x, y, z, w, h, d, bevel, tint) => ({ kind: 'bevelBox', size: [w, h, d], bevel, at: [r(x), r(y), r(z)], color: 'enamel', tint });
const side = cz + BW / 2;
const bus = [
  slab(cx, 0.33 + (BH - 0.33) / 2, cz, BL, BH - 0.33, BW, 0.14, BODY),
  slab(cx - 0.05, 1.72, side - 0.004, BL - 1.9, 0.86, 0.03, 0.012, GLASS), slab(cx, 3.34, side - 0.004, BL - 0.9, 0.80, 0.03, 0.012, GLASS),
  slab(cx - 0.05, 1.72, 2 * cz - side + 0.004, BL - 1.9, 0.86, 0.03, 0.012, GLASS), slab(cx, 3.34, 2 * cz - side + 0.004, BL - 0.9, 0.80, 0.03, 0.012, GLASS),
  slab(x1 - 0.004, 1.62, cz, 0.03, 1.25, BW - 0.36, 0.012, GLASS), slab(x1 - 0.004, 3.32, cz, 0.03, 0.95, BW - 0.36, 0.012, GLASS),
  ...[-4.55, -2.35, 1.35, 3.55].map((dx) => slab(cx + dx, 1.72, side + 0.004, 0.07, 0.88, 0.03, 0.01, BODY)), ...[-4, -2, 0, 2, 4].map((dx) => slab(cx + dx, 3.34, side + 0.004, 0.07, 0.82, 0.03, 0.01, BODY)),
  ...[x1 - 2.75, x1 - 8.65].flatMap((x) => [side - 0.15, 2 * cz - side + 0.15].flatMap((z) => [
    { kind: 'cylinder', size: [0.49, 0.49, 0.31], at: [r(x), 0.49, r(z)], rotation: [90, 0, 0], color: 'rubber', tint: DARK },
    { kind: 'cylinder', size: [0.27, 0.27, 0.325], at: [r(x), 0.49, r(z)], rotation: [90, 0, 0], color: 'enamel', tint: BODY },
  ])),
];
add('bus', 'beside', { primitive: bus[0], extra: bus.slice(1), clip: false });
add('hatchling', 'beside', { material: { color: 'plastic', tint: '#a08a6c' }, clip: false });
add('body-skin', 'skin', { material: { color: 'plastic', tint: '#7d7363' }, explode: { dir: [0, 0, 1], dist: 0 }, shell: true });

const group = (id, en, zh, color, more = {}) => ({ id, name: { en, zh }, color, ...more });
const cam = (position, target, fov) => ({ position, target, fov });
const HERO = cam([4.6, 3.3, 21.0], [-0.75, 2.05, 0], 30);
const N = rig.points.nostril, preset = (id, en, zh, camera, view) => ({ id, label: { en, zh }, camera, ...(view ? { view } : {}) });
const label = (en, zh) => ({ en, zh });
const number = (id, en, zh, unit, decimals, tag) => ({ id, label: { en, zh }, kind: 'number', unit, decimals, tag });
const option = (id, en, zh) => ({ id, label: { en, zh } });
const kg = (n) => Math.round(n / 9.81 / 10) * 10;
const bite = (study, end, n, source) => ({ when: { 'bite-study': study, 'bite-end': end }, set: { 'bite-force': n, 'bite-weight': kg(n) }, source: ['S1', source] });
const pace = (id, ms, bones, source) => ({ when: { pace: id }, set: { 'walk-ms': ms, 'walk-kmh': r(Math.round(ms * 36) / 10), 'walk-seconds': Math.round(100 / ms), 'bone-load': bones }, source: ['S1', source] });
const HIP = 3.96, LENGTH = 12.29;
const beside = (id, size, rex, what, sources) => ({ when: { beside: id }, set: { 'beside-size': size, 'rex-size': rex, times: r(Math.round(rex / size * 10) / 10), measured: what }, source: ['S1', ...sources] });

const file = {
  model: '/models/t-rex.glb',
  units: { modelUnit: 'm', scale: 1 },
  parts,
  groups: [
    group('head', 'Head', '头部', 'token:signal'),
    group('trunk-arms', 'Trunk and arms', '躯干与前肢', 'token:ink-2'),
    group('hips-legs', 'Hips and legs', '髋与后腿', 'token:cold'),
    group('tail', 'Tail', '尾', 'token:neutral'),
    group('beside', 'For comparison', '对比', 'token:ink-3'),
    group('skin', 'Skin', '皮肤', 'token:mat-fish', { card: false }),
  ],
  flows: [{
    id: 'scent', group: 'head', color: 'token:air', speed: 0.55, count: 220, size: 1.1, spread: 0.05, whenRun: false, clip: false,
    paths: [1, -1].map((k) => ({ id: k > 0 ? 'right' : 'left', path: [[N[0] + 1.75, N[1] - 0.30, 0.55 * k], [N[0] + 1.1, N[1] - 0.12, 0.42 * k], [N[0] + 0.5, N[1] + 0.02, 0.26 * k], [N[0] + 0.05, N[1], N[2] * k]].map((p) => p.map(r)) })),
  }],
  animations: [],
  // The outline moves to the hip for one beat of chapter 01, and lies along the head for one of chapter 02.
  poses: { 'child-at-hip': { child: { offset: [-3.75, 0, 0.35] } }, 'child-by-head': { child: { pivot: [4.35, 0, 1.25], rotation: [0, 0, -90], offset: [-0.21, 2.98, -1.0] } }, ...rig.poses },
  views: {
    assembled: { camera: HERO }, xray: { camera: HERO }, exploded: { camera: cam([3.0, 4.0, 25.5], [-0.6, 2.2, 0], 30) },
    cutaway: { normal: [0, 0, -1], offset: 0 }, section: { plane: 'xy' }, cover: cam([9.5, 3.4, 16.5], [-0.4, 2.1, 0], 30),
  },
  presets: [
    preset('side', 'Side', '侧面', HERO), preset('front', 'Front', '正面', cam([14.5, 3.4, 1.6], [3.2, 2.5, 0], 26)), preset('head-view', 'Head', '头部', cam([6.7, 4.25, 4.6], [4.7, 3.62, 0], 28)),
    preset('arm', 'Arm', '前肢', cam([4.1, 2.15, 3.1], [2.42, 1.92, 0.3], 28)), preset('foot', 'Foot', '脚', cam([2.5, 1.15, 3.2], [0.42, 0.42, 0.25], 30)), preset('beside-it', 'Beside it', '站在旁边', cam([7.4, 1.15, 9.6], [2.2, 2.15, 0], 38)),
  ],
  spec: [
    { key: label('LENGTH', '全长'), value: label('12.3 m', '12.3 m'), tag: 'typical' }, { key: label('SKULL', '头骨'), value: label('1.28 m', '1.28 m'), tag: 'typical' },
    { key: label('THIGH BONE', '大腿骨'), value: label('1.31 m', '1.31 m'), tag: 'typical' }, { key: label('LIVED', '生活年代'), value: label('68–66 Ma', '6,800–6,600 万年前'), tag: 'typical' },
  ],
  telemetry: [
    { key: label('T. rex is', '霸王龙是它的'), unit: '×', follow: 'times', lag: 0, decimals: 1, scope: 'observe' }, { key: label('Bite force', '咬力'), unit: 'N', follow: 'bite-force', lag: 0, decimals: 0, scope: 'observe' },
    { key: label('Speed', '速度'), unit: 'km/h', follow: 'walk-kmh', lag: 0, decimals: 1, scope: 'observe' }, { key: label('Fastest growth', '长得最快时'), unit: 'kg/yr', follow: 'growth-rate', lag: 0, decimals: 0, scope: 'observe' },
  ],
  sim: {
    kind: 'table',
    controls: [
      { id: 'beside', kind: 'choice', default: 'child', label: label('Stand beside it', '站在旁边的'), options: [option('child', 'A child', '孩子'), option('bus', 'A bus', '巴士'), option('hatchling', 'A hatchling', '幼体')] },
      { id: 'bite-study', kind: 'choice', default: 'y2017', label: label('Study', '哪项研究'), options: [option('y2017', '2017', '2017 年'), option('y2012', '2012', '2012 年')] },
      { id: 'bite-end', kind: 'choice', default: 'low', label: label('End of the range', '范围的哪一头'), options: [option('low', 'Lowest', '最低'), option('high', 'Highest', '最高')] },
      { id: 'pace', kind: 'choice', default: 'middle', label: label('Pace', '步速'), options: [option('slow', 'Slow walk', '慢走'), option('middle', 'Middle walk', '中等'), option('fast', 'Fast walk', '快走'), option('model-limit', 'Bones ignored', '不计骨头强度')] },
      { id: 'growth-study', kind: 'choice', default: 'y2004', label: label('Study', '哪项研究'), options: [option('y2004', '2004', '2004 年'), option('y2026', '2026', '2026 年')] },
    ],
    outputs: [
      number('beside-size', 'Its size', '它的大小', 'm', 2, 'typical'), number('rex-size', 'T. rex, measured the same way', '霸王龙的同一项', 'm', 2, 'typical'), number('times', 'How many times', '是它的几倍', '×', 1, 'sim'),
      { id: 'measured', label: label('What is compared', '比的是什么'), kind: 'state', states: { height: label('Height, the T. rex at the hip', '高度，霸王龙量到髋部'), length: label('Length', '长度') } },
      number('bite-force', 'Force', '力', 'N', 0, 'sim'), number('bite-weight', 'Like this weight pressing down', '相当于这么重的东西压着', 'kg', 0, 'sim'),
      number('walk-ms', 'Speed', '速度', 'm/s', 2, 'sim'), number('walk-kmh', 'Speed in an hour', '每小时', 'km/h', 1, 'sim'), number('walk-seconds', 'Time for 100 m', '走完 100 m', 's', 0, 'sim'),
      { id: 'bone-load', label: label('Can the bones take it', '骨头受得住吗'), kind: 'state', states: { holds: label('Yes, this is walking', '受得住，这是走路'), breaks: label('The model says no', '模型认为受不住') } },
      { id: 'grown-by', label: label('Fully grown after', '多久长到最大'), kind: 'state', states: { twenty: label('About 20 years', '约 20 年'), 'thirty-five': label('About 35 to 40 years', '约 35 到 40 年') } },
      number('growth-rate', 'Fastest growth in a year', '最快一年长多少', 'kg', 0, 'sim'),
    ],
    bind: [
      { control: 'beside', part: 'child', visible: { in: ['child', 'hatchling'] } }, { control: 'beside', part: 'bus', visible: { eq: 'bus' } }, { control: 'beside', part: 'hatchling', visible: { eq: 'hatchling' } },
    ],
    table: {
      experiments: {
        'side-by-side': { keys: ['beside'], rows: [beside('child', 1.33, HIP, 'height', ['S3', 'S31']), beside('bus', 12, r(LENGTH), 'length', ['S2', 'S32']), beside('hatchling', 0.7, r(LENGTH), 'length', ['S2', 'S20'])] },
        bite: { keys: ['bite-study', 'bite-end'], rows: [bite('y2017', 'low', 18014, 'S4'), bite('y2017', 'high', 34522, 'S4'), bite('y2012', 'low', 35000, 'S5'), bite('y2012', 'high', 57000, 'S5')] },
        'hundred-metres': { keys: ['pace'], rows: [pace('slow', 0.8, 'holds', 'S9'), pace('middle', 1.28, 'holds', 'S9'), pace('fast', 1.64, 'holds', 'S9'), pace('model-limit', 7.7, 'breaks', 'S10')] },
        growth: { keys: ['growth-study'], rows: [{ when: { 'growth-study': 'y2004' }, set: { 'grown-by': 'twenty', 'growth-rate': 767 }, source: ['S1', 'S18'] }, { when: { 'growth-study': 'y2026' }, set: { 'grown-by': 'thirty-five', 'growth-rate': 361 }, source: ['S1', 'S19'] }] },
      },
    },
  },
};
const out = `${JSON.stringify(file, null, 1)}\n`;
if (out.length > 122880) throw new Error(`parts.json: ${out.length} bytes`);
writeFileSync(join(here, '../../../src/content/topics/t-rex/data/parts.json'), out);
console.log(`parts.json: ${parts.length} parts, ${out.length} bytes`);
