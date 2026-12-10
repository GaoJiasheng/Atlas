/**
 * Keyframe recipes for compose.ts, the Cliopatria extract, the check views
 * and the entity list of africa-states (docs/90 §4.1–4.2; plan in
 * keyframes.json, survey docs/90-africa-map-sources.md).
 *
 *   pnpm tsx scripts/geo/africa-states/build-keyframes.ts      # sources.json, raw/cliopatria-subset.geojson, raw/check-*.geojson, INVENTORY.md
 *   pnpm tsx scripts/geo/lib/ohm-export.ts --topic africa-states
 *   pnpm tsx scripts/geo/lib/compose.ts --topic africa-states
 *   pnpm tsx scripts/geo/lib/simplify.ts --topic africa-states
 *   pnpm tsx scripts/geo/africa-states/finalize-control.ts
 *   pnpm tsx scripts/geo/lib/colour-holders.ts --topic africa-states --keep --write
 *   pnpm tsx scripts/geo/lib/check.ts --topic africa-states
 *
 * Layers of a frame are painted in order over the CShapes base (later wins):
 * - `clio`: Cliopatria records valid in the frame year (FromYear ≤ year ≤
 *   ToYear, no borrowing from other years), geometry unchanged. `parts` /
 *   `dropParts` keep / drop the single polygons whose centroid lies in one of
 *   the boxes (a named box set in keyframes.json `boxes`, or a list of boxes):
 *   this takes the African forts and islands out of a European empire's world
 *   record without cutting any polygon. `clipOhm` intersects with an
 *   OpenHistoricalMap relation of the frame's set.
 * - `ohm`: an OpenHistoricalMap relation of the frame's set.
 * - `ne` / `neDisputed`: a Natural Earth admin-0 country (ADMIN) or a
 *   disputed-area polygon (BRK_NAME); `admin1`: Natural Earth provinces.
 * - `"modern"` / `"today"`: the shared recipe of the frames from 1994 on
 *   (disputed areas after Natural Earth's de facto view, spec decision 8).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';
import { writeJson } from '../lib/common';
import type { Dataset, GeomSpec, Keyframe, Sources, Step } from '../lib/manifest';

const DIR = 'scripts/geo/africa-states';
const ENTITIES = 'src/content/topics/africa-states/data/entities.json';
type Box = [number, number, number, number];
type Label = { en: string; zh: string };
type BaseEntry = string | [string, string, string];
interface Layer {
  holder: string;
  label?: Label;
  approximate?: boolean;
  clio?: string[];
  parts?: string | Box[];
  dropParts?: string | Box[];
  clipOhm?: number;
  ohm?: number;
  ne?: string;
  neDisputed?: string;
  admin1?: { admin: string; names: string[] };
  cshapes?: number[];
  minus?: GeomSpec;
  clip?: GeomSpec;
  src?: string[];
  note?: string;
}
interface Frame {
  id: string;
  t: string;
  approximate?: boolean;
  approximateHolders?: [string, string][];
  ohm?: { date: string; relations: Record<string, string> };
  base?: Record<string, BaseEntry>;
  layers: Layer[] | 'modern' | 'today';
  /** A public-domain atlas plate (check-images.json), shown beside the product with its view. */
  check?: { source: string; name: string; center: [number, number]; zoom: number };
  note: string;
}
const plan = JSON.parse(readFileSync(`${DIR}/keyframes.json`, 'utf8')) as {
  release: string;
  boxes: Record<string, Box[]>;
  frames: Frame[];
};
const names = (JSON.parse(readFileSync(`${DIR}/entity-names.json`, 'utf8')) as { names: Record<string, Label>; starts: Record<string, string> });
const manifestPath = `${DIR}/sources.json`;
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as Sources & { _comment?: string };
delete manifest._comment;
const raw = (f: string) => `${DIR}/raw/${f}`;
const read = (f: string) => JSON.parse(readFileSync(f, 'utf8')) as FeatureCollection;

/* ------------------------------------------------------------------ */
/* Datasets                                                            */
/* ------------------------------------------------------------------ */

const NE_AUTHOR = 'Natural Earth (naturalearthdata.com), 1:10m cultural vectors, GeoJSON from github.com/nvkelso/natural-earth-vector';
const CLIO: Dataset = {
  ref: 'G1',
  title: `Cliopatria ${plan.release} (Seshat Global History Databank), extract of the records used by this topic`,
  url: `https://github.com/Seshat-Global-History-Databank/cliopatria/releases/tag/${plan.release}`,
  file: 'cliopatria-subset.geojson',
  page: 'https://github.com/Seshat-Global-History-Databank/cliopatria',
  author: 'Seshat Global History Databank (data paper doi:10.1038/s41597-025-04516-9)',
  license: 'CC BY 4.0',
  role: 'dated polity polygons of the frames from 500 BCE to 1880 and of the independent states on the 1896 frame (records unchanged; African parts of world records selected whole)',
};
const checkImages = existsSync(`${DIR}/check-images.json`)
  ? (JSON.parse(readFileSync(`${DIR}/check-images.json`, 'utf8')) as Record<string, Dataset>)
  : {};
manifest.datasets = {
  cliopatria: CLIO,
  cshapes: {
    ref: 'G2',
    title: 'CShapes 2.0 (GW version), borders of independent states and dependent territories 1886–2019',
    url: 'https://icr.ethz.ch/data/cshapes/CShapes-2.0.geojson',
    file: 'cshapes-2.0.geojson',
    page: 'https://icr.ethz.ch/data/cshapes/',
    author: 'Schvitz, Rüegger, Girardin, Cederman, Weidmann, Gleditsch (ETH Zürich ICR), 2022',
    license: 'CC BY-NC-SA 4.0',
    role: 'state and colonial borders of the frames from 1896 to 2011 (each unit mapped to its holder on the frame date)',
  },
  'ne-countries': {
    ref: 'G3',
    title: 'Natural Earth 1:10m Admin 0 – Countries (default de facto view)',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson',
    file: 'ne_10m_admin_0_countries.geojson',
    page: 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/',
    author: NE_AUTHOR,
    license: 'public domain',
    role: 'every state on the 2025 frame; Seychelles and São Tomé and Príncipe (not in CShapes) on the frames from 1896; Western Sahara east of the berm and Somaliland from 1994',
  },
  'ne-disputed': {
    ref: 'G4',
    title: 'Natural Earth 1:10m Admin 0 – Breakaway, Disputed Areas',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_disputed_areas.geojson',
    file: 'ne_10m_admin_0_disputed_areas.geojson',
    page: 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-breakaway-disputed-areas/',
    author: NE_AUTHOR,
    license: 'public domain',
    role: 'Western Sahara west of the berm, Somaliland, Ilemi, Halayib, Abyei and Mayotte as separate labelled areas from 1975 / 1994',
  },
  'ne-admin1': {
    ref: 'G6',
    title: 'Natural Earth 1:10m Admin 1 – States, Provinces',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_1_states_provinces.geojson',
    file: 'ne_10m_admin_1_states_provinces.geojson',
    page: 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/',
    author: NE_AUTHOR,
    license: 'public domain',
    role: 'Darfur on the 1914 frame (the five Darfur states) and Sinai on the 1975 frame (the two Sinai governorates), both approximate',
  },
  ...checkImages,
};

/* ------------------------------------------------------------------ */
/* Cliopatria extract                                                  */
/* ------------------------------------------------------------------ */

const clio = read(raw('cliopatria/cliopatria.geojson'));
const subset: Feature[] = [];
const inventory = [
  `# Cliopatria ${plan.release} records used by africa-states`,
  '',
  'Written by build-keyframes.ts. A record is used in a frame when FromYear ≤ frame year ≤ ToYear (no borrowing from other years). Geometry is unchanged; "parts" lists how many single polygons of the record were kept when only its African forts and islands are drawn (by centroid in a box, no polygon cut).',
  '',
  '| Frame | Layer | Holder | Record | From–to | Area km² | Parts kept |',
  '|---|---|---|---|---|---|---|',
];
const boxes = (b: string | Box[] | undefined): Box[] | undefined => (b === undefined ? undefined : typeof b === 'string' ? plan.boxes[b] : b);
const centroid = (ring: Position[]): [number, number] => {
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [x1, y1] = ring[i] as [number, number];
    const [x2, y2] = ring[i + 1] as [number, number];
    const k = x1 * y2 - x2 * y1;
    a += k;
    cx += (x1 + x2) * k;
    cy += (y1 + y2) * k;
  }
  if (Math.abs(a) < 1e-12) return ring[0] as [number, number];
  return [cx / (3 * a), cy / (3 * a)];
};
const inBoxes = (p: [number, number], bs: Box[]) => bs.some(([w, s, e, n]) => p[0] >= w && p[0] <= e && p[1] >= s && p[1] <= n);
const frameYear = (t: string) => Number(t.startsWith('-') ? t.slice(0, 5) : t.slice(0, 4));
const checkByFrame = new Map<string, Feature[]>();

function clioLayer(f: Frame, i: number, l: Layer): GeomSpec {
  const year = frameYear(f.t);
  const keep = boxes(l.parts);
  const drop = boxes(l.dropParts);
  for (const n of l.clio!) {
    const hits = clio.features.filter((r) => r.properties?.Name === n && r.geometry && Number(r.properties.FromYear) <= year && year <= Number(r.properties.ToYear));
    if (hits.length !== 1) throw new Error(`${f.id}: ${hits.length} Cliopatria records named "${n}" valid in ${year}`);
    const r = hits[0]!;
    const g = r.geometry as Polygon | MultiPolygon;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    const kept = polys.filter((p) => {
      const c = centroid(p[0]!);
      return (!keep || inBoxes(c, keep)) && (!drop || !inBoxes(c, drop));
    });
    if (!kept.length) throw new Error(`${f.id}: no part of "${n}" kept`);
    subset.push({ type: 'Feature', properties: { frame: f.id, layer: i, holder: l.holder, name: n }, geometry: { type: 'MultiPolygon', coordinates: kept } });
    checkByFrame.set(f.id, [...(checkByFrame.get(f.id) ?? []), { type: 'Feature', properties: { name: n }, geometry: r.geometry }]);
    inventory.push(`| ${f.id} | ${i} | ${l.holder} | ${n} | ${r.properties?.FromYear}–${r.properties?.ToYear} | ${Math.round(Number(r.properties?.Area)).toLocaleString('en')} | ${keep || drop ? `${kept.length} of ${polys.length}` : 'all'} |`);
  }
  return { geojson: 'cliopatria', where: { frame: f.id, layer: i } };
}

/* ------------------------------------------------------------------ */
/* The frames from 1994 on                                             */
/* ------------------------------------------------------------------ */

const L = (en: string, zh: string): Label => ({ en, zh });
const WS_MOROCCO = L('Western Sahara (Moroccan-administered; claimed by the Sahrawi Arab Democratic Republic)', '西撒哈拉（摩洛哥管辖；阿拉伯撒哈拉民主共和国主张）');
const WS_POLISARIO = L('Western Sahara (Polisario-held; claimed by Morocco)', '西撒哈拉（波利萨里奥阵线控制；摩洛哥主张）');
const SOMALILAND = L('Somaliland (self-declared 1991; internationally recognised as part of Somalia)', '索马里兰（1991 年自行宣布独立；国际上普遍视为索马里的一部分）');
const SOMALILAND_2025 = L(
  'Somaliland (self-declared 1991; internationally recognised as part of Somalia; Las Anod and much of Sool held since 2023 by SSC-Khaatumo, now Somalia’s North Eastern State)',
  '索马里兰（1991 年自行宣布独立；国际上普遍视为索马里的一部分；拉斯阿诺德与苏勒大部 2023 年起由 SSC-Khaatumo 控制，今为索马里的东北州）',
);
const MAYOTTE = L('Mayotte (French; claimed by Comoros)', '马约特（法属；科摩罗主张）');
const modernLayers = (f: Frame): Layer[] => {
  const southSudan = f.t >= '2011-07-09';
  const out: Layer[] = [
    // Egypt and Sudan from Natural Earth on these frames too, so that Bir Tawil (claimed by neither, left
    // uncoloured) is a gap between two outlines of one dataset (CShapes gives it to Sudan).
    { holder: 'egypt', ne: 'Egypt' },
    { holder: 'sudan', ne: 'Sudan' },
    !southSudan ? { holder: 'sudan', ne: 'South Sudan', note: 'Natural Earth South Sudan (part of Sudan until 9 July 2011)' } : { holder: 'south-sudan', ne: 'South Sudan' },
    { holder: 'egypt', neDisputed: 'Halayib Triangle', label: L('Halayib Triangle (administered by Egypt; claimed by Sudan)', '哈拉伊卜三角（埃及管辖；苏丹主张）') },
    { holder: 'kenya', neDisputed: 'Ilemi Triangle', label: !southSudan ? L('Ilemi Triangle (administered by Kenya; claimed by Sudan)', '伊莱米三角（肯尼亚管辖；苏丹主张）') : L('Ilemi Triangle (administered by Kenya; claimed by South Sudan)', '伊莱米三角（肯尼亚管辖；南苏丹主张）') },
    { holder: 'morocco', neDisputed: 'W. Sahara', label: WS_MOROCCO, note: 'Natural Earth "W. Sahara" admin. by Morocco (west of the berm)' },
    { holder: 'polisario', ne: 'Western Sahara', label: WS_POLISARIO, note: 'Natural Earth "Western Sahara" (east of the berm)' },
    { holder: 'somaliland', ne: 'Somaliland', label: SOMALILAND },
    { holder: 'france', neDisputed: 'Mayotte', label: MAYOTTE },
    { holder: 'seychelles', ne: 'Seychelles' },
    { holder: 'sao-tome-and-principe', ne: 'São Tomé and Principe' },
  ];
  if (southSudan) out.push({ holder: 'sudan', neDisputed: 'Abyei', label: L('Abyei (administered by Sudan; claimed by South Sudan; UN force since 2011)', '阿卜耶伊（苏丹管辖；南苏丹主张；2011 年起联合国部队驻扎）') });
  return out;
};
const NE_TODAY: Record<string, string | [string, string, string]> = {
  Algeria: 'algeria', Angola: 'angola', Benin: 'benin', Botswana: 'botswana', 'Burkina Faso': 'burkina-faso', Burundi: 'burundi',
  'Cabo Verde': 'cabo-verde', Cameroon: 'cameroon', 'Central African Republic': 'central-african-republic', Chad: 'chad', Comoros: 'comoros',
  'Republic of the Congo': 'republic-of-the-congo', 'Democratic Republic of the Congo': 'dr-congo', 'Ivory Coast': 'cote-divoire', Djibouti: 'djibouti',
  Egypt: 'egypt', 'Equatorial Guinea': 'equatorial-guinea', Eritrea: 'eritrea', eSwatini: 'eswatini', Ethiopia: 'ethiopia', Gabon: 'gabon', Gambia: 'gambia',
  Ghana: 'ghana', Guinea: 'guinea', 'Guinea-Bissau': 'guinea-bissau', Kenya: 'kenya', Lesotho: 'lesotho', Liberia: 'liberia',
  Libya: ['libya', 'Libya (rival governments in Tripoli and the east since 2014)', '利比亚（2014 年起的黎波里与东部两个对立政府）'],
  Madagascar: 'madagascar', Malawi: 'malawi', Mali: 'mali', Mauritania: 'mauritania', Mauritius: 'mauritius', Morocco: 'morocco', Mozambique: 'mozambique',
  Namibia: 'namibia', Niger: 'niger', Nigeria: 'nigeria', Rwanda: 'rwanda', 'São Tomé and Principe': 'sao-tome-and-principe', Senegal: 'senegal',
  Seychelles: 'seychelles', 'Sierra Leone': 'sierra-leone', Somalia: 'somalia', 'South Africa': 'south-africa', 'South Sudan': 'south-sudan',
  Sudan: ['sudan', 'Sudan (at war since April 2023)', '苏丹（2023 年 4 月起内战）'], 'United Republic of Tanzania': 'tanzania', Togo: 'togo', Tunisia: 'tunisia',
  Uganda: 'uganda', Zambia: 'zambia', Zimbabwe: 'zimbabwe',
  France: ['france', 'France', '法国'], Spain: ['spain', 'Spain (with the Canary Islands, Ceuta and Melilla)', '西班牙（含加那利群岛、休达、梅利利亚）'], Portugal: ['portugal', 'Portugal (with Madeira)', '葡萄牙（含马德拉群岛）'],
};
const todayLayers = (): Layer[] => [
  ...Object.entries(NE_TODAY).map(([admin, e]): Layer => {
    const [holder, en, zh] = typeof e === 'string' ? [e] : e;
    return {
      holder,
      ne: admin,
      ...(en ? { label: L(en, zh!) } : {}),
      ...(['France', 'Spain', 'Portugal'].includes(admin) ? { clip: { bbox: plan.boxes.europeMetro![0]! }, note: `Natural Earth ${admin}: parts in Europe and Africa (the box cuts no polygon; it leaves out the Americas)` } : {}),
    };
  }),
  { holder: 'egypt', neDisputed: 'Halayib Triangle', label: L('Halayib Triangle (administered by Egypt; claimed by Sudan)', '哈拉伊卜三角（埃及管辖；苏丹主张）') },
  { holder: 'kenya', neDisputed: 'Ilemi Triangle', label: L('Ilemi Triangle (administered by Kenya; claimed by South Sudan)', '伊莱米三角（肯尼亚管辖；南苏丹主张）') },
  { holder: 'sudan', neDisputed: 'Abyei', label: L('Abyei (administered by Sudan; claimed by South Sudan; UN force since 2011)', '阿卜耶伊（苏丹管辖；南苏丹主张；2011 年起联合国部队驻扎）') },
  { holder: 'morocco', neDisputed: 'W. Sahara', label: WS_MOROCCO },
  { holder: 'polisario', ne: 'Western Sahara', label: WS_POLISARIO },
  { holder: 'somaliland', ne: 'Somaliland', label: SOMALILAND_2025 },
  { holder: 'france', neDisputed: 'Mayotte', label: MAYOTTE },
];

/* ------------------------------------------------------------------ */
/* Steps                                                               */
/* ------------------------------------------------------------------ */

const DISPUTED_ADMIN: Record<string, string> = { 'W. Sahara': 'Morocco', 'Ilemi Triangle': 'Kenya', 'Halayib Triangle': 'Egypt', Abyei: 'Sudan', Mayotte: 'France' };
function toStep(f: Frame, i: number, l: Layer): Step {
  let from: GeomSpec;
  let src: string[];
  let note: string;
  if (l.clio) {
    from = clioLayer(f, i, l);
    src = ['G1'];
    note = `Cliopatria ${plan.release}: ${l.clio.join(' + ')} (valid in ${frameYear(f.t)})${l.parts || l.dropParts ? '; African parts only' : ''}`;
    if (l.clipOhm) {
      from = { intersect: [from, { ohm: l.clipOhm }] };
      src = ['G1', 'G5'];
      note += `; cut to OpenHistoricalMap r${l.clipOhm}`;
    }
  } else if (l.ohm) {
    from = { ohm: l.ohm };
    src = ['G5'];
    note = `OpenHistoricalMap r${l.ohm} ${f.ohm?.relations[String(l.ohm)] ?? ''}`;
  } else if (l.ne) {
    from = { geojson: 'ne-countries', where: { ADMIN: l.ne } };
    src = ['G3'];
    note = `Natural Earth admin-0 ${l.ne}`;
  } else if (l.neDisputed) {
    const where: Record<string, string> = { BRK_NAME: l.neDisputed };
    if (DISPUTED_ADMIN[l.neDisputed]) where.ADMIN = DISPUTED_ADMIN[l.neDisputed]!;
    from = { geojson: 'ne-disputed', where };
    src = ['G4'];
    note = `Natural Earth disputed area ${l.neDisputed}`;
  } else if (l.admin1) {
    from = { admin1: l.admin1.admin, names: l.admin1.names };
    src = ['G6'];
    note = `Natural Earth admin-1 ${l.admin1.names.join(', ')}`;
  } else if (l.cshapes) {
    from = { cshapes: l.cshapes };
    src = ['G2'];
    note = `CShapes GW ${l.cshapes.join(', ')}`;
  } else throw new Error(`${f.id} layer ${i}: no geometry`);
  return {
    note: l.note ?? note,
    holder: l.holder,
    ...(l.label ? { label: l.label } : {}),
    src: l.src ?? src,
    from,
    ...(l.clip ? { clip: l.clip } : {}),
    ...(l.minus ? { minus: l.minus } : {}),
  };
}

const AFRICA_VIEW = { name: 'Africa', center: [18, 4] as [number, number], zoom: 2.35 };
const year = (t: string) => (t.startsWith('-') ? `${Number(t.slice(1, 5))} BCE` : t.length > 4 ? t : `${Number(t)} CE`);
const approximateList: { frame: string; holder: string; label?: string }[] = [];
manifest.ohm = {};
for (const f of plan.frames) if (f.ohm) manifest.ohm[f.id.toLowerCase()] = f.ohm;
manifest.ohm.biafra = { date: '1968-01-01', relations: { '2828654': 'Biafra' } };

manifest.keyframes = plan.frames.map((f): Keyframe => {
  const layers = f.layers === 'modern' ? modernLayers(f) : f.layers === 'today' ? todayLayers() : f.layers;
  const steps = layers.map((l, i) => toStep(f, i, l));
  for (const l of layers) if (l.approximate) approximateList.push({ frame: f.id, holder: l.holder, ...(l.label ? { label: l.label.en } : {}) });
  for (const [holder, label] of f.approximateHolders ?? []) approximateList.push({ frame: f.id, holder, label });
  const base: Keyframe['base'] = {};
  for (const [gw, e] of Object.entries(f.base ?? {})) base[gw] = typeof e === 'string' ? e : { holder: e[0], label: L(e[1], e[2]) };
  const kinds = [f.base ? 'CShapes 2.0 on the frame date (units mapped to holders)' : '', layers.some((l) => l.clio) ? `Cliopatria ${plan.release} records valid in ${year(f.t)}, unchanged` : '', layers.some((l) => l.ohm || l.clipOhm) ? 'OpenHistoricalMap relations valid on the date' : '', layers.some((l) => l.ne || l.neDisputed || l.admin1) ? 'Natural Earth (de facto view)' : ''].filter(Boolean);
  const plate = f.check && manifest.datasets[f.check.source] ? [f.check] : [];
  return {
    id: f.id,
    t: f.t,
    ...(f.base ? { base } : {}),
    ...(f.ohm ? { ohm: f.id.toLowerCase() } : {}),
    method: `${kinds.join(' + ')}; coast of the basemap (Natural Earth 1:50m)${f.approximate ? '; all borders approximate' : ''}. ${f.note}`,
    steps,
    checks: [...plate, { ...AFRICA_VIEW, source: `check-${f.id}` }],
  };
});

/* ------------------------------------------------------------------ */
/* Check views (drawn beside the product by check.ts)                  */
/* ------------------------------------------------------------------ */

const view = (ref: string, title: string, file: string, license: string, url: string, role: string): Dataset => ({ ref, title, file, license, url, page: url, role });
for (const f of plan.frames) {
  const id = `check-${f.id}`;
  let fc: FeatureCollection;
  if (checkByFrame.has(f.id)) {
    fc = { type: 'FeatureCollection', features: checkByFrame.get(f.id)! };
    manifest.datasets[id] = view('G1', `Cliopatria ${plan.release}: the records of ${f.id} as published (check view)`, `${id}.geojson`, 'CC BY 4.0', CLIO.url, 'input check: the whole records before parts were selected and the coast cut');
  } else if (f.base) {
    const cs = read(raw('cshapes-2.0.geojson'));
    const day = Number(f.t.replaceAll('-', ''));
    fc = {
      type: 'FeatureCollection',
      features: cs.features
        .filter((x) => {
          const p = x.properties!;
          return p.gwsyear * 10000 + p.gwsmonth * 100 + p.gwsday <= day && day <= p.gweyear * 10000 + p.gwemonth * 100 + p.gweday && f.base![String(p.gwcode)];
        })
        .map((x) => ({ ...x, properties: { name: x.properties!.cntry_name } })),
    };
    manifest.datasets[id] = view('G2', `CShapes 2.0 units valid on ${f.t} (check view)`, `${id}.geojson`, 'CC BY-NC-SA 4.0', 'https://icr.ethz.ch/data/cshapes/', 'input check: the CShapes units as published, with their CShapes names');
  } else {
    const ne = read(raw('ne_10m_admin_0_countries.geojson'));
    fc = { type: 'FeatureCollection', features: ne.features.filter((x) => NE_TODAY[String(x.properties?.ADMIN)] || x.properties?.ADMIN === 'Bir Tawil' || x.properties?.ADMIN === 'Somaliland' || x.properties?.ADMIN === 'Western Sahara').map((x) => ({ ...x, properties: { name: x.properties!.ADMIN } })) };
    manifest.datasets[id] = view('G3', 'Natural Earth admin-0 countries, Africa (check view)', `${id}.geojson`, 'public domain', 'https://www.naturalearthdata.com/', 'input check: the countries as published');
  }
  writeJson(raw(`${id}.geojson`), fc);
}
manifest.datasets['ohm-ghana'] = view('G5', 'OpenHistoricalMap r2822617 “Ghana Empire” (0200–1250; source tag: Levtzion, Ancient Ghana and Mali, 1973)', 'check-ohm-ghana.geojson', 'CC0 1.0', 'https://www.openhistoricalmap.org/relation/2822617', 'independent check view of the 1200 frame');
manifest.ohm['ghana'] = { date: '1200-01-01', relations: { '2822617': 'Ghana Empire' } };
const ghana = `${DIR}/work/ohm-ghana.geojson`;
if (existsSync(ghana)) writeJson(raw('check-ohm-ghana.geojson'), read(ghana));

manifest.pipeline = {
  plannedKeyframes: 20,
  budgetMB: 2.5,
  focus: [[-26, -36, 58.5, 38]],
  coarseKm: 15,
  islandsKm2: { focus: 20, coarse: 1000 },
  coast: { detailBox: null, detailLand: null, outsideKm: 8, islandKm2: 10 },
};
writeJson(manifestPath, manifest, true);
writeJson(raw('cliopatria-subset.geojson'), { type: 'FeatureCollection', features: subset });
writeJson(`${DIR}/work/approximate.json`, approximateList, true);
writeFileSync(`${DIR}/INVENTORY.md`, `${inventory.join('\n')}\n`);

/* ------------------------------------------------------------------ */
/* Entities                                                            */
/* ------------------------------------------------------------------ */

const holders = new Set(manifest.keyframes.flatMap((k) => [...k.steps.map((s) => s.holder), ...Object.values(k.base ?? {}).map((e) => (typeof e === 'string' ? e : e.holder))]));
const missing = [...holders].filter((h) => !names.names[h]);
if (missing.length) throw new Error(`entity-names.json has no name for ${missing.join(', ')}`);
const old = existsSync(ENTITIES) ? (JSON.parse(readFileSync(ENTITIES, 'utf8')) as { id: string; color?: string }[]) : [];
const colour = new Map(old.map((e) => [e.id, e.color]));
const entities = Object.entries(names.names).map(([id, name]) => ({ id, name, bloc: 'neutral', joined: names.starts[id]!, ...(colour.get(id) ? { color: colour.get(id) } : {}) }));
writeJson(ENTITIES, entities, true);
for (const k of manifest.keyframes) {
  const hs = new Set([...k.steps.map((s) => s.holder), ...Object.values(k.base ?? {}).map((e) => (typeof e === 'string' ? e : e.holder))]);
  console.log(`${k.id} ${k.t}: ${hs.size} holders`);
}
console.log(`${manifest.keyframes.length} frame recipes; ${subset.length} Cliopatria record extracts; ${entities.length} entities`);
