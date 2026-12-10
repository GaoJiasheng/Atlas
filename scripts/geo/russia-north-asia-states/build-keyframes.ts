/**
 * Keyframe recipes for compose.ts, the Cliopatria extract, and the entity
 * dates (docs/92 §4.1–4.2; docs/92-russia-north-asia-map-sources.md §4).
 *
 *   pnpm tsx scripts/geo/lib/ohm-export.ts --topic russia-north-asia-states       # work/ohm-<set>.geojson
 *   python3 -I scripts/geo/russia-north-asia-states/parse-ua-list.py               # raw/ualist/occupied.json
 *   pnpm tsx scripts/geo/russia-north-asia-states/build-occupied.ts                # raw/ua-occupied.geojson
 *   pnpm tsx scripts/geo/russia-north-asia-states/build-keyframes.ts               # this file
 *   pnpm tsx scripts/geo/lib/compose.ts --topic russia-north-asia-states
 *   pnpm tsx scripts/geo/lib/simplify.ts --topic russia-north-asia-states
 *   pnpm tsx scripts/geo/russia-north-asia-states/finalize-control.ts
 *   pnpm tsx scripts/geo/lib/colour-holders.ts --topic russia-north-asia-states --keep --write
 *   pnpm tsx scripts/geo/lib/check.ts --topic russia-north-asia-states
 *
 * Frames K0–K10b (keyframes.json `frames`): Cliopatria v0.2.2 records valid in
 * the frame year, unchanged; a name no record covers borrows its nearest
 * record within 50 years (INVENTORY.md says which). Every holder entry is one
 * step `{ geojson: G1, where: { step } }`; `minus` / `clipBoxes` boxes only
 * select parts of the records (Alaska: the claimed interior is left out,
 * decision 9). Paint order = order in keyframes.json (later wins).
 *
 * Frames K11–K21: CShapes 2.0 units on the frame date (2019-12-30 for the
 * frames after the dataset ends), then OpenHistoricalMap relations (Outer
 * Mongolia, Tuva, Manchukuo, Japanese northern Sakhalin), Natural Earth
 * (Kurils, Crimea, breakaway areas, 2015 Donbas) and the occupied hromadas of
 * Ukraine's official list (raw/ua-occupied.geojson). Soviet republics from 1940:
 * each SSR = its 1991 CShapes successor state ∩ the Soviet Union on the frame
 * date (decision 10; docs/92 map sources §7.4).
 *
 * Entities: name table entity-names.json (spec §4.1 plus the neighbours the
 * frames draw); `joined` / `left` = first frame that draws the holder and the
 * next planned frame after the last one (none when K21 draws it); entities no
 * frame draws keep their historical dates (geometry-less: movement holders,
 * states shown only in text). Colours written by colour-holders.ts are kept.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { Feature, FeatureCollection } from 'geojson';
import { writeJson } from '../lib/common';
import type { Dataset, GeomSpec, Keyframe, Sources, Step } from '../lib/manifest';

const DIR = 'scripts/geo/russia-north-asia-states';
const ENTITIES = 'src/content/topics/russia-north-asia-states/data/entities.json';
type Label = { en: string; zh: string };
type Box = [number, number, number, number];
const L = (en: string, zh: string): Label => ({ en, zh });

interface Holder {
  holder: string;
  names: string[];
  label?: Label;
  year?: number;
  minus?: Box[];
  minusNote?: string;
  clipBoxes?: Box[];
}
interface Frame {
  id: string;
  t: string;
  approximate?: boolean;
  holders: Holder[];
  steps?: Step[];
  ohm?: { date: string; relations: Record<string, string> };
}
const plan = JSON.parse(readFileSync(`${DIR}/keyframes.json`, 'utf8')) as {
  release: string;
  planned: { id: string; t: string }[];
  frames: Frame[];
};
const manifestPath = `${DIR}/sources.json`;
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as Sources;

/* ------------------------------------------------------------------ */
/* Datasets                                                            */
/* ------------------------------------------------------------------ */

const NE_AUTHOR = 'Natural Earth (naturalearthdata.com), version 5.1.2, GeoJSON from github.com/nvkelso/natural-earth-vector';
const CLIO: Dataset = {
  ref: 'G1',
  title: `Cliopatria ${plan.release} (Seshat Global History Databank), extract of the records used by this topic`,
  url: `https://github.com/Seshat-Global-History-Databank/cliopatria/releases/tag/${plan.release}`,
  file: 'cliopatria-subset.geojson',
  page: 'https://github.com/Seshat-Global-History-Databank/cliopatria',
  author: 'Seshat Global History Databank (data paper doi:10.1038/s41597-025-04516-9)',
  license: 'CC BY 4.0',
  role: 'dated polity polygons of the frames 800–1868 (geometry unchanged; written by build-keyframes.ts from the release file)',
};
const datasets: Record<string, Dataset> = {
  G1: CLIO,
  cshapes: {
    ref: 'G2',
    title: 'CShapes 2.0 (GW version), borders of independent states and dependent territories 1886-2019',
    url: 'https://icr.ethz.ch/data/cshapes/CShapes-2.0.geojson',
    file: 'cshapes-2.0.geojson',
    page: 'https://icr.ethz.ch/data/cshapes/',
    author: 'Schvitz, Rüegger, Girardin, Cederman, Weidmann, Gleditsch (ETH Zürich ICR), 2022',
    license: 'CC BY-NC-SA 4.0',
    role: 'state borders of the frames 1914–2025 (units valid on the frame date; 2019-12-30, the last day of the dataset, for the later frames)',
  },
  'ne-countries': {
    ref: 'G3',
    title: 'Natural Earth 1:10m Admin 0 – Countries (default de facto view)',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_countries.geojson',
    file: 'ne_10m_admin_0_countries.geojson',
    page: 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/',
    author: NE_AUTHOR,
    license: 'public domain',
    role: 'the Kuril Islands (CShapes leaves out the southern islands and gives Shumshu to Russia before 1945)',
  },
  'ne-disputed': {
    ref: 'G4',
    title: 'Natural Earth 1:10m Admin 0 – Breakaway, Disputed Areas',
    url: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_disputed_areas.geojson',
    file: 'ne_10m_admin_0_disputed_areas.geojson',
    page: 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-breakaway-disputed-areas/',
    author: NE_AUTHOR,
    license: 'public domain',
    role: 'Crimea (RSFSR until 1954; occupied since 2014), Transnistria, Abkhazia, South Ossetia, the 2015 Donetsk / Luhansk line; the southern Kurils claim layer',
  },
  'ua-occupied': {
    ref: 'G6',
    title: 'Occupied hromadas of Ukraine on the frame dates: Ukraine’s official List of territories where hostilities are (were) conducted or which are temporarily occupied by the Russian Federation (section II) joined to OCHA COD-AB Ukraine admin-3 boundaries',
    url: 'https://data.humdata.org/dataset/cod-ab-ukr',
    file: 'ua-occupied.geojson',
    page: 'https://mindev.gov.ua/npas/pro-zatverdzhennia-pereliku-terytorii-na-iakykh-vedutsia-velysia-boiovi-dii-abo-tymchasovo-okupovanykh-rosiiskoiu-federatsiieiu',
    author: 'Ministry for Communities and Territories Development of Ukraine (order No. 376 of 2025-02-28 and amendments); OCHA / SSPE “Kartographia” (COD-AB, version 01, 2025-12-18)',
    license: 'official document (list, not subject to copyright) · CC BY-IGO (COD-AB)',
    role: 'areas of Ukraine occupied by Russia on 2022-03-25, 2022-11-12 and 2025-12-31, at hromada precision (build-occupied.ts)',
  },
};
// OHM relation sets and their check views.
manifest.ohm = {};
const ohmSets: Record<string, { date: string; relations: Record<string, string> }> = {
  k10: { date: '1860-12-01', relations: { '2965979': 'Circassia' } },
  k11: { date: '1914-06-28', relations: { '2957591': 'Outer Mongolia' } },
  k12: { date: '1924-12-01', relations: { '2849759': "Tuvan People's Republic", '2851273': 'Empire of Japan' } },
  k13: { date: '1940-08-06', relations: { '2849759': "Tuvan People's Republic", '2885965': 'Manchukuo' } },
};
manifest.ohm = ohmSets;
datasets['ohm'] = {
  ref: 'G5',
  title: 'OpenHistoricalMap boundary relations (Circassia r2965979, Outer Mongolia r2957591, Tuvan People’s Republic r2849759, Empire of Japan 1920–1925 r2851273, Manchukuo r2885965)',
  url: 'https://www.openhistoricalmap.org/',
  file: 'ohm-k10.json',
  page: 'https://www.openhistoricalmap.org/copyright',
  author: 'OpenHistoricalMap contributors',
  license: 'CC0 1.0',
  role: 'dated polities no other dataset draws (ohm-export.ts)',
};
// Check views: public-domain atlas plates (not traced) and independent datasets drawn as they are.
const pd = (ref: string, title: string, file: string, page: string, author: string, role: string): Dataset => ({ ref, title, url: page, file, page, author, license: 'public domain', role });
datasets['shepherd-russia'] = pd('G7', 'The Growth of Russia in Europe 1300–1796, William R. Shepherd, Historical Atlas (Henry Holt, 1911), pp. 138–139; Wikimedia Commons scan (University of Texas PCL)', 'shepherd-russia-1300-1796.jpg', 'https://commons.wikimedia.org/wiki/File:Shepherd-c-138-139.jpg', 'William R. Shepherd', 'check view of the frames 1300–1796 (not traced)');
datasets['shepherd-mongol'] = pd('G8', 'The Mongol Dominions 1300–1405, William R. Shepherd, Historical Atlas (1923); Wikimedia Commons scan', 'shepherd-mongol-1300-1405.jpg', 'https://commons.wikimedia.org/wiki/File:Mongol_dominions.jpg', 'William R. Shepherd', 'check view of the 1300 frame (not traced)');
datasets['shepherd-asia'] = pd('G9', 'Growth of European and Japanese Dominions in Asia since 1801, William R. Shepherd, Historical Atlas (1923); Wikimedia Commons scan (University of Texas PCL)', 'shepherd-asia-1801.jpg', 'https://commons.wikimedia.org/wiki/File:Japan_euro_growth_1800.jpg', 'William R. Shepherd', 'check view of the frames 1796–1914 in Asia (not traced)');
datasets['shepherd-1796'] = pd('G10', 'Eastern Europe about 1796, William R. Shepherd, Historical Atlas (1923); Wikimedia Commons scan', 'shepherd-eastern-europe-1796.jpg', 'https://commons.wikimedia.org/wiki/File:C._1796_Eastern_Europe.jpg', 'William R. Shepherd', 'check view of the 1796 frame (not traced)');
for (const f of plan.frames)
  datasets[`C-${f.id}`] = { ...CLIO, file: `check-${f.id}.geojson`, title: `Cliopatria ${plan.release}: the records of ${f.id} as published (check view only)`, role: 'check.ts comparison: the records of this frame before coast clipping and simplification' };
datasets['C-ne'] = { ...datasets['ne-countries']!, file: 'check-ne.geojson', title: 'Natural Earth 5.1.2 Admin 0 – Countries and breakaway areas, northern Eurasia (check view only)', role: 'check.ts comparison: an independent dataset for today' };
datasets['C-cshapes'] = { ...datasets.cshapes!, file: 'check-cshapes-K.geojson', title: 'CShapes 2.0 units on the frame date (check view only)', role: 'check.ts comparison' };
for (const set of Object.keys(ohmSets))
  datasets[`C-ohm-${set}`] = { ...datasets.ohm!, file: `check-ohm-${set}.geojson`, title: `OpenHistoricalMap relations of set ${set} (check view only)`, role: 'check.ts comparison: drawn as exported' };

/* ------------------------------------------------------------------ */
/* Cliopatria extract                                                  */
/* ------------------------------------------------------------------ */

const raw = (f: string) => `${DIR}/raw/${f}`;
interface Props { Name: string; FromYear: number; ToYear: number; Area: number; Type: string }
const clio = JSON.parse(readFileSync(raw('cliopatria/cliopatria.geojson'), 'utf8')) as FeatureCollection;
const recs = clio.features.filter((f) => f.geometry && (f.properties as Props).Type !== 'RELATION') as Feature<NonNullable<Feature['geometry']>, Props>[];
const subset: Feature[] = [];
const table = ['# Cliopatria v0.2.2 records used by each frame', '', 'Generated by build-keyframes.ts. A record is used when FromYear ≤ year ≤ ToYear (README of the release); a name no record covers borrows its nearest record within 50 years. Geometry unchanged in raw/cliopatria-subset.geojson; boxes in the step notes only select parts.', '', '| K | year | holder | record (FromYear–ToYear, km²) | note |', '|---|---|---|---|---|'];
let missing = 0;
for (const f of plan.frames) {
  const frameYear = Number(f.t.slice(0, 4));
  for (const [i, h] of f.holders.entries()) {
    const y = h.year ?? frameYear;
    for (const name of h.names) {
      const cands = recs.filter((r) => r.properties.Name === name);
      let hit = cands.filter((r) => r.properties.FromYear <= y && y <= r.properties.ToYear);
      let note = y === frameYear ? 'covers the year' : `holder reads ${y}`;
      if (!hit.length) {
        const near = cands.map((r) => ({ r, d: Math.min(Math.abs(r.properties.FromYear - y), Math.abs(r.properties.ToYear - y)) })).filter((x) => x.d <= 50).sort((a, b) => a.d - b.d);
        if (!near.length) {
          missing++;
          table.push(`| ${f.id} | ${y} | \`${h.holder}\` | ${name} | NO RECORD within 50 years |`);
          continue;
        }
        const best = near[0]!.r.properties;
        hit = cands.filter((r) => r.properties.FromYear === best.FromYear && r.properties.ToYear === best.ToYear);
        note = `no record covers ${y}; nearest: ${best.FromYear}–${best.ToYear}`;
      }
      for (const r of hit) {
        subset.push({ type: 'Feature', geometry: r.geometry, properties: { frame: f.id, holder: h.holder, step: `${f.id}/${i}`, name: r.properties.Name, src: `Cliopatria ${plan.release}: ${r.properties.Name} ${r.properties.FromYear}–${r.properties.ToYear}` } });
        table.push(`| ${f.id} | ${y} | \`${h.holder}\` | ${r.properties.Name} ${r.properties.FromYear}–${r.properties.ToYear}, ${Math.round(r.properties.Area).toLocaleString('en')} | ${note} |`);
      }
    }
  }
  writeJson(raw(`check-${f.id}.geojson`), { type: 'FeatureCollection', features: subset.filter((x) => x.properties?.frame === f.id) });
}
if (missing) throw new Error(`${missing} Cliopatria name(s) without a record within 50 years (see INVENTORY.md)`);
writeJson(raw('cliopatria-subset.geojson'), { type: 'FeatureCollection', features: subset });
writeFileSync(`${DIR}/INVENTORY.md`, `${table.join('\n')}\n`);

/* ------------------------------------------------------------------ */
/* Check views from datasets                                           */
/* ------------------------------------------------------------------ */

const named = (fc: FeatureCollection, name: (p: Record<string, unknown>) => string, keep: (p: Record<string, unknown>, f: Feature) => boolean): FeatureCollection => ({
  type: 'FeatureCollection',
  features: fc.features.filter((f) => keep((f.properties ?? {}) as Record<string, unknown>, f)).map((f) => ({ ...f, properties: { name: name((f.properties ?? {}) as Record<string, unknown>) } })),
});
const ne = JSON.parse(readFileSync(raw('ne_10m_admin_0_countries.geojson'), 'utf8')) as FeatureCollection;
const neDisputed = JSON.parse(readFileSync(raw('ne_10m_admin_0_disputed_areas.geojson'), 'utf8')) as FeatureCollection;
const NE_KEEP = new Set(['Russia', 'Ukraine', 'Belarus', 'Moldova', 'Georgia', 'Armenia', 'Azerbaijan', 'Kazakhstan', 'Uzbekistan', 'Turkmenistan', 'Kyrgyzstan', 'Tajikistan', 'Estonia', 'Latvia', 'Lithuania', 'Finland', 'Poland', 'Mongolia', 'China', 'Japan', 'North Korea', 'South Korea', 'United States of America', 'Norway', 'Romania', 'Slovakia', 'Hungary', 'Turkey', 'Iran']);
const DISPUTES = ['Crimea', 'Kuril Is.', 'Abkhazia', 'South Ossetia', 'Transnistria', "Donetsk People's Republic", "Luhansk People's Republic"];
writeJson(raw('check-ne.geojson'), {
  type: 'FeatureCollection',
  features: [
    ...named(ne, (p) => String(p.NAME), (p) => NE_KEEP.has(String(p.ADMIN))).features,
    ...named(neDisputed, (p) => `${String(p.BRK_NAME)} (${String(p.NOTE_BRK)})`, (p) => DISPUTES.includes(String(p.BRK_NAME))).features,
  ],
});
for (const set of Object.keys(ohmSets)) {
  const work = `${DIR}/work/ohm-${set}.geojson`;
  if (!existsSync(work)) throw new Error(`${work} missing: run ohm-export.ts first`);
  writeJson(raw(`check-ohm-${set}.geojson`), named(JSON.parse(readFileSync(work, 'utf8')) as FeatureCollection, (p) => `${String(p.name)} (${String(p.start_date ?? '')}–${String(p.end_date ?? '')})`, () => true));
}
const cshapesRaw = JSON.parse(readFileSync(raw('cshapes-2.0.geojson'), 'utf8')) as FeatureCollection;
const cshapesOn = (date: string) => {
  const day = Number(date.replaceAll('-', ''));
  return cshapesRaw.features.filter((x) => {
    const p = x.properties as Record<string, number>;
    return p.gwsyear! * 10000 + p.gwsmonth! * 100 + p.gwsday! <= day && day < p.gweyear! * 10000 + p.gwemonth! * 100 + p.gweday!;
  });
};

/* ------------------------------------------------------------------ */
/* Keyframes                                                           */
/* ------------------------------------------------------------------ */

/** Alaska and the Aleutians (both sides of the antimeridian); Chukotka lies outside every box. */
const ALASKA: Box[] = [[-169, 50, -125, 75], [-180, 50, -169, 62], [-172, 62.5, -169, 64.5], [170, 50, 180, 53.6]];
const KURILS: Box = [145.3, 43.3, 156.55, 50.92];
const boxes = (b: Box[]): GeomSpec => (b.length === 1 ? { bbox: b[0]! } : { union: b.map((x) => ({ bbox: x })) });

function cliopatriaFrame(f: Frame): Keyframe {
  const steps: Step[] = f.holders.map((h, i) => {
    const notes = [...new Set(subset.filter((x) => x.properties?.step === `${f.id}/${i}`).map((x) => String(x.properties?.src)))];
    return {
      holder: h.holder,
      ...(h.label ? { label: h.label } : {}),
      src: ['G1'],
      note: [notes.join('; '), h.clipBoxes ? `parts inside ${JSON.stringify(h.clipBoxes)}` : '', h.minus ? `parts inside ${JSON.stringify(h.minus)} left out${h.minusNote ? ` (${h.minusNote})` : ''}` : ''].filter(Boolean).join(' · '),
      from: { geojson: 'G1', where: { step: `${f.id}/${i}` } },
      ...(h.clipBoxes ? { clip: boxes(h.clipBoxes) } : {}),
      ...(h.minus ? { minus: boxes(h.minus) } : {}),
    };
  });
  steps.push(...(f.steps ?? []));
  return {
    id: f.id,
    t: f.t,
    ...(f.ohm ? { ohm: f.id.toLowerCase() } : {}),
    method: `Cliopatria ${plan.release} records valid in ${Number(f.t.slice(0, 4))} (INVENTORY.md), unchanged; boxes only select parts (Alaska: coastal posts only, decision 9)${f.steps?.length ? '; OpenHistoricalMap relations painted over them where noted' : ''}; coast of the basemap. All borders approximate.`,
    steps,
    checks: [],
  };
}

/** One CShapes unit (or several) on a date, optionally restricted. */
const cs = (gw: number[], at: string): GeomSpec => ({ cshapes: gw, at });
const step = (holder: string, from: GeomSpec, note: string, src: string[], label?: Label, extra: Partial<Step> = {}): Step => ({ note, holder, ...(label ? { label } : {}), src, from, ...extra });
const csStep = (gw: number, at: string, holder: string, label?: Label): Step => {
  const unit = cshapesOn(at).find((x) => Number(x.properties?.gwcode) === gw);
  if (!unit) throw new Error(`CShapes: no unit ${gw} on ${at}`);
  return step(holder, cs([gw], at), `CShapes GW ${gw} ${String(unit.properties?.cntry_name)} on ${at}`, ['G2'], label);
};
const ne0 = (admin: string): GeomSpec => ({ geojson: 'ne-countries', where: { ADMIN: admin } });
const neBrk = (name: string): GeomSpec => ({ geojson: 'ne-disputed', where: { BRK_NAME: name } });
const alaska = (gw: number, at: string, label: Label): Step =>
  step('usa', { intersect: [cs([gw], at), boxes(ALASKA)] }, `Alaska: CShapes GW ${gw} on ${at}, parts inside the Alaska boxes`, ['G2'], label);

const NEIGHBOURS_1914: [number, string, Label?][] = [
  [255, 'germany', L('German Empire', '德意志帝国')], [300, 'austria-hungary'], [360, 'romania'], [380, 'sweden'], [385, 'norway'],
  [640, 'ottoman-empire'], [630, 'persia', L('Iran (Qajar)', '伊朗（恺加王朝）')], [710, 'republic-of-china'], [740, 'japan', L('Empire of Japan', '日本帝国')],
  [730, 'japan', L('Korea (Japanese colony since 1910)', '朝鲜（1910 年起为日本殖民地）')], [7351, 'japan', L('Karafuto: southern Sakhalin (Japanese since 1905)', '库页岛南部（桦太；1905 年起属日本）')],
];
const SSR_1991: [number, string][] = [
  [369, 'ukrainian-ssr'], [370, 'byelorussian-ssr'], [359, 'moldavian-ssr'], [366, 'estonian-ssr'], [367, 'latvian-ssr'], [368, 'lithuanian-ssr'],
  [372, 'georgian-ssr'], [371, 'armenian-ssr'], [373, 'azerbaijan-ssr'], [705, 'kazakh-ssr'], [704, 'uzbek-ssr'], [701, 'turkmen-ssr'], [702, 'tajik-ssr'], [703, 'kirghiz-ssr'],
];
const names = JSON.parse(readFileSync(`${DIR}/entity-names.json`, 'utf8')) as Record<string, [string, string, string, string?]>;
const nameOf = (id: string): Label => {
  const n = names[id];
  if (!n) throw new Error(`entity-names.json: no ${id}`);
  return L(n[0], n[1]);
};

/** Soviet Union on a date split into union republics: RSFSR base, each SSR = 1991 successor ∩ USSR on the date. */
function sovietSteps(at: string, opts: { crimeaInRsfsr: boolean; west1940?: boolean; rsfsrLabel: Label }): Step[] {
  const out: Step[] = [step('rsfsr', cs([365], at), `CShapes GW 365 Soviet Union on ${at}: the RSFSR is what the other republics leave`, ['G2'], opts.rsfsrLabel)];
  for (const [gw, holder] of SSR_1991)
    out.push(step(holder, { intersect: [cs([gw], '1991-12-26'), cs([365], at)] }, `${holder}: CShapes GW ${gw} on 1991-12-26 (the republic's border at independence) ∩ Soviet Union on ${at}`, ['G2'], nameOf(holder)));
  if (opts.west1940) {
    // Land the Soviet Union held in 1940 outside every 1991 republic: Białystok (Byelorussian SSR 1939–1944). (CShapes draws the 1940 line in the San valley on today’s Polish–Ukrainian border, so no Ukrainian piece is left over.)
    const rest: GeomSpec = { difference: [cs([365], at), cs([365, 369, 370, 359, 366, 367, 368], '1991-12-26')] };
    out.push(step('byelorussian-ssr', { intersect: [rest, { bbox: [14, 51.6, 26, 56] }] }, 'Byelorussian SSR 1939–1944 west of today’s Belarus (Białystok): Soviet Union 1940 minus the 1991 republics, the part north of 51.6°N and west of 26°E', ['G2'], L('Byelorussian SSR (Soviet Union; incl. Białystok, 1939–1944)', '白俄罗斯苏维埃社会主义共和国（苏联；含比亚韦斯托克，1939—1944 年）')));
  }
  if (opts.crimeaInRsfsr)
    out.push(step('rsfsr', { intersect: [neBrk('Crimea'), cs([365], at)] }, `Crimea (Crimean ASSR / oblast of the RSFSR until 1954): Natural Earth outline ∩ Soviet Union on ${at}`, ['G2', 'G4'], L('Crimea (Russian SFSR until 1954)', '克里米亚（1954 年前属俄罗斯联邦共和国）')));
  return out;
}
const kurils = (holder: string, label: Label): Step =>
  step(holder, { intersect: [ne0('Russia'), { bbox: KURILS }] }, 'Kuril Islands: Natural Earth Russia, the islands inside the Kuril box (CShapes leaves out the southern islands)', ['G3'], label);
const breakaways = (at: string): Step[] => [
  step('transnistria', { intersect: [cs([359], at), neBrk('Transnistria')] }, 'Transnistria: CShapes Moldova cut along the Natural Earth line', ['G2', 'G4'], L('Transnistria (de facto; recognised by no UN member; claimed by Moldova; Russian troops stationed)', '德涅斯特河沿岸（事实上的政权；无联合国成员国承认；摩尔多瓦主张其主权；有俄军驻扎）')),
  step('abkhazia', { intersect: [cs([372], at), neBrk('Abkhazia')] }, 'Abkhazia: CShapes Georgia cut along the Natural Earth line (the post-2008 extent)', ['G2', 'G4'], L('Abkhazia (de facto; recognised by Russia and a few states; claimed by Georgia)', '阿布哈兹（事实上的政权；获俄罗斯等少数国家承认；格鲁吉亚主张其主权）')),
  step('south-ossetia', { intersect: [cs([372], at), neBrk('South Ossetia')] }, 'South Ossetia: CShapes Georgia cut along the Natural Earth line (the post-2008 extent)', ['G2', 'G4'], L('South Ossetia (de facto; recognised by Russia and a few states; claimed by Georgia)', '南奥塞梯（事实上的政权；获俄罗斯等少数国家承认；格鲁吉亚主张其主权）')),
];
const CRIMEA_2014 = L('Crimea (Ukrainian territory occupied by Russia; annexation in 2014 not recognised by most states, UN General Assembly resolution 68/262)', '克里米亚（被俄罗斯占领的乌克兰领土；2014 年的吞并不获多数国家承认，联合国大会第 68/262 号决议）');
const OCCUPIED_2022 = L('Ukrainian territory occupied by Russia (annexation claimed in 2022 not recognised by most states, UN General Assembly resolution ES-11/4; approximate, hromada precision)', '被俄罗斯占领的乌克兰领土（2022 年宣称的吞并不获多数国家承认，联合国大会第 ES-11/4 号决议；按社区精度示意）');
const OCCUPIED_2022_EARLY = L('Ukrainian territory occupied by Russia (approximate, hromada precision)', '被俄罗斯占领的乌克兰领土（按社区精度示意）');
const DONBAS = L('Parts of Donetsk and Luhansk held by Russian-backed forces (Ukrainian territory; approximate)', '顿涅茨克州、卢甘斯克州由俄罗斯支持的武装控制的部分（乌克兰领土；示意）');

/** Independent states 1991–2025 around the former Soviet Union (CShapes on `at`). */
function modernSteps(at: string, frame: string): Step[] {
  const czech = Number(at.slice(0, 4)) < 1993;
  const pairs: [number, string, Label?][] = [
    [365, 'russia', L('Russian Federation', '俄罗斯联邦')], [369, 'ukraine'], [370, 'belarus'], [359, 'moldova'], [366, 'estonia'], [367, 'latvia'], [368, 'lithuania'],
    [372, 'georgia'], [371, 'armenia'], [373, 'azerbaijan'], [705, 'kazakhstan'], [704, 'uzbekistan'], [701, 'turkmenistan'], [702, 'tajikistan'], [703, 'kyrgyzstan'],
    [712, 'mongolia'], [710, 'china'], [740, 'japan'], [731, 'north-korea'], [732, 'south-korea'], [375, 'finland'], [385, 'norway'], [290, 'poland'],
    ...(czech ? [[315, 'czechoslovakia'] as [number, string]] : [[317, 'slovakia'] as [number, string]]), [310, 'hungary'], [360, 'romania'], [640, 'turkey'], [630, 'persia', L('Iran', '伊朗')],
  ];
  return [
    ...pairs.map(([gw, h, lab]) => csStep(gw, at, h, lab)),
    alaska(2, at, L('Alaska (United States)', '阿拉斯加（美国）')),
    kurils('russia', L(frame === 'K17' ? 'Kuril Islands (Russian Federation; the southern islands are claimed by Japan)' : 'Kuril Islands (Russian-administered; the southern islands are claimed by Japan)', frame === 'K17' ? '千岛群岛（俄罗斯联邦；南部诸岛日本主张主权）' : '千岛群岛（俄罗斯管辖；南部诸岛日本主张主权）')),
  ];
}

const cshapesFrames: Keyframe[] = [];
const kf = (id: string, t: string, method: string, steps: Step[], ohm?: string): Keyframe => ({ id, t, ...(ohm ? { ohm } : {}), method, steps, checks: [] });
// K11 1914-06-28
cshapesFrames.push(kf('K11', '1914-06-28', 'CShapes 2.0 units valid on 1914-06-28; Outer Mongolia from OpenHistoricalMap (CShapes leaves it out of China after 1912 without drawing it); Tuva (Russian protectorate from 1914, inside CShapes Russia) labelled from the OHM outline of the later Tuvan People’s Republic; all Kuril Islands Japanese (Natural Earth, correcting CShapes, which gives Shumshu to Russia).', [
  csStep(365, '1914-06-28', 'russia', L('Russian Empire (incl. the Grand Duchy of Finland and the Kingdom of Poland)', '俄罗斯帝国（含芬兰大公国、波兰王国）')),
  ...NEIGHBOURS_1914.map(([gw, h, lab]) => csStep(gw, '1914-06-28', h, lab)),
  alaska(3, '1914-06-28', L('Alaska (United States)', '阿拉斯加（美国）')),
  step('russia', { intersect: [{ ohm: 2849759, set: 'k12' }, cs([365], '1914-06-28')] }, 'Uryankhai (Tuva): OHM outline of the Tuvan People’s Republic ∩ CShapes Russia 1914', ['G2', 'G5'], L('Uryankhai Krai / Tuva (Russian protectorate from 1914)', '乌梁海边区／图瓦（1914 年起为俄国保护地）')),
  step('mongolia', { ohm: 2957591 }, 'Outer Mongolia 1911-12-01 – 1924-11-26: OHM relation 2957591', ['G5'], L('Mongolia (Bogd Khanate; autonomy under nominal Chinese suzerainty 1915–1919)', '蒙古（博格达汗国；1915—1919 年在名义上的中国宗主权下自治）')),
  kurils('japan', L('Kuril Islands (Japanese since 1875)', '千岛群岛（1875 年起属日本）')),
], 'k11'));
// K12 1924-12-01
cshapesFrames.push(kf('K12', '1924-12-01', 'CShapes 2.0 units valid on 1924-12-01; the Soviet Union drawn as one area (no republishable dataset of the 1922–1939 republic borders, map sources §7.4); Tuvan People’s Republic and the Japanese occupation of northern Sakhalin from OpenHistoricalMap; Kurils Japanese (Natural Earth).', [
  csStep(365, '1924-12-01', 'soviet-union', L('Soviet Union (Russian SFSR, Ukrainian SSR, Byelorussian SSR, Transcaucasian SFSR)', '苏联（俄罗斯联邦、乌克兰、白俄罗斯、外高加索联邦各共和国）')),
  ...([[255, 'germany', L('Germany', '德国')], [290, 'poland'], [315, 'czechoslovakia'], [360, 'romania', L('Romania (incl. Bessarabia)', '罗马尼亚（含比萨拉比亚）')], [366, 'estonia'], [367, 'latvia'], [368, 'lithuania'], [375, 'finland'], [380, 'sweden'], [385, 'norway'], [640, 'turkey'], [630, 'persia', L('Iran (Persia)', '伊朗（波斯）')], [710, 'republic-of-china'], [712, 'mongolia', L("Mongolian People's Republic", '蒙古人民共和国')], [740, 'japan', L('Empire of Japan', '日本帝国')], [730, 'japan', L('Korea (Japanese colony)', '朝鲜（日本殖民地）')], [7351, 'japan', L('Karafuto: southern Sakhalin (Japanese)', '库页岛南部（桦太；属日本）')]] as [number, string, Label?][]).map(([gw, h, lab]) => csStep(gw, '1924-12-01', h, lab)),
  alaska(3, '1924-12-01', L('Alaska (United States)', '阿拉斯加（美国）')),
  step('japan', { intersect: [{ ohm: 2851273 }, { bbox: [141, 50, 145.5, 55] }] }, 'Northern Sakhalin under Japanese occupation 1920–1925: OHM Empire of Japan 1920–1925-01-20 (r2851273), the part north of 50°N', ['G5'], L('Northern Sakhalin (Japanese occupation 1920–1925)', '库页岛北部（日本占领，1920—1925 年）')),
  step('tuva', { ohm: 2849759 }, "Tuvan People's Republic 1921-08-14 – 1944-10-11: OHM relation 2849759", ['G5'], L("Tuvan People's Republic (recognised only by the Soviet Union and Mongolia; joined the Soviet Union in 1944)", '图瓦人民共和国（中国旧称唐努乌梁海；只获苏联、蒙古承认；1944 年并入苏联）')),
  kurils('japan', L('Kuril Islands (Japanese)', '千岛群岛（属日本）')),
], 'k12'));
// K13 1940-08-06
cshapesFrames.push(kf('K13', '1940-08-06', 'CShapes 2.0 units valid on 1940-08-06 (the Soviet Union after the annexation of the Baltic states, Bessarabia and northern Bukovina); union republics = 1991 CShapes successor states ∩ the Soviet Union of 1940, the Soviet-held land outside them (Białystok) given to the Byelorussian SSR, Crimea to the RSFSR (Natural Earth outline); Tuva and Manchukuo from OpenHistoricalMap; Kurils Japanese.', [
  ...sovietSteps('1940-08-06', { crimeaInRsfsr: true, west1940: true, rsfsrLabel: L('Russian SFSR (Soviet Union; incl. the Karelo-Finnish SSR of 1940–1956, not drawn separately)', '俄罗斯苏维埃联邦社会主义共和国（苏联；含 1940—1956 年的卡累利阿—芬兰共和国，未单独画出）') }),
  ...([[255, 'germany', L('Germany', '德国')], [310, 'hungary'], [360, 'romania'], [375, 'finland'], [380, 'sweden'], [385, 'norway'], [640, 'turkey'], [630, 'persia', L('Iran', '伊朗')], [710, 'republic-of-china'], [712, 'mongolia', L("Mongolian People's Republic", '蒙古人民共和国')], [740, 'japan', L('Empire of Japan', '日本帝国')], [730, 'japan', L('Korea (Japanese colony)', '朝鲜（日本殖民地）')], [7351, 'japan', L('Karafuto: southern Sakhalin (Japanese)', '库页岛南部（桦太；属日本）')]] as [number, string, Label?][]).map(([gw, h, lab]) => csStep(gw, '1940-08-06', h, lab)),
  alaska(3, '1940-08-06', L('Alaska (United States)', '阿拉斯加（美国）')),
  step('manchukuo', { ohm: 2885965 }, 'Manchukuo 1932 – 1945-08-17: OHM relation 2885965', ['G5'], nameOf('manchukuo')),
  step('tuva', { ohm: 2849759 }, "Tuvan People's Republic: OHM relation 2849759", ['G5'], L("Tuvan People's Republic (recognised only by the Soviet Union and Mongolia)", '图瓦人民共和国（只获苏联、蒙古承认）')),
  kurils('japan', L('Kuril Islands (Japanese)', '千岛群岛（属日本）')),
], 'k13'));
// K14 1945-09-02
cshapesFrames.push(kf('K14', '1945-09-02', 'CShapes 2.0 units valid on 1945-09-02 (southern Sakhalin Soviet from 1945-08-15, Tuva inside the Soviet Union); union republics as in K13 (1991 successors ∩ Soviet Union 1945), Crimea to the RSFSR; Kuril Islands Soviet (Natural Earth; Shikotan and the Habomais were occupied 1–5 September 1945, around the frame date).', [
  ...sovietSteps('1945-09-02', { crimeaInRsfsr: true, rsfsrLabel: L('Russian SFSR (Soviet Union; incl. the Karelo-Finnish SSR, not drawn separately)', '俄罗斯苏维埃联邦社会主义共和国（苏联；含卡累利阿—芬兰共和国，未单独画出）') }),
  ...([[290, 'poland'], [315, 'czechoslovakia'], [310, 'hungary'], [360, 'romania'], [375, 'finland'], [385, 'norway'], [640, 'turkey'], [630, 'persia', L('Iran', '伊朗')], [710, 'republic-of-china'], [712, 'mongolia', L("Mongolian People's Republic", '蒙古人民共和国')], [740, 'japan'], [731, 'north-korea', L('Korea north of the 38th parallel (Soviet occupation)', '北纬 38 度线以北的朝鲜（苏军占领）')], [732, 'south-korea', L('Korea south of the 38th parallel (US occupation)', '北纬 38 度线以南的朝鲜（美军占领）')]] as [number, string, Label?][]).map(([gw, h, lab]) => csStep(gw, '1945-09-02', h, lab)),
  alaska(3, '1945-09-02', L('Alaska (United States)', '阿拉斯加（美国）')),
  kurils('rsfsr', L('Kuril Islands (taken by the Soviet Union, August–September 1945)', '千岛群岛（1945 年 8—9 月被苏联占领）')),
]));
for (const [id, t] of [['K15', '1955-01-01'], ['K16', '1988-12-31']] as const)
  cshapesFrames.push(kf(id, t, `CShapes 2.0 units valid on ${t}; union republics = 1991 CShapes successor states ∩ the Soviet Union (Crimea in the Ukrainian SSR since 1954)${id === 'K16' ? '; the same borders as K15' : ''}; Kurils Soviet (Natural Earth).`, [
    ...sovietSteps(t, { crimeaInRsfsr: false, rsfsrLabel: id === 'K15' ? L('Russian SFSR (Soviet Union; incl. the Karelo-Finnish SSR until 1956, not drawn separately)', '俄罗斯苏维埃联邦社会主义共和国（苏联；含 1956 年前的卡累利阿—芬兰共和国，未单独画出）') : L('Russian SFSR (Soviet Union)', '俄罗斯苏维埃联邦社会主义共和国（苏联）') }),
    ...([[290, 'poland'], [315, 'czechoslovakia'], [310, 'hungary'], [360, 'romania'], [375, 'finland'], [385, 'norway'], [640, 'turkey'], [630, 'persia', L('Iran', '伊朗')], [710, 'prc'], [712, 'mongolia', L("Mongolian People's Republic", '蒙古人民共和国')], [740, 'japan'], [731, 'north-korea'], [732, 'south-korea']] as [number, string, Label?][]).map(([gw, h, lab]) => csStep(gw, t, h, lab)),
    alaska(id === 'K15' ? 3 : 2, t, L('Alaska (United States)', '阿拉斯加（美国）')),
    kurils('rsfsr', L('Kuril Islands (Soviet; the southern islands are claimed by Japan)', '千岛群岛（属苏联；南部诸岛日本主张主权）')),
  ]));
cshapesFrames.push(kf('K17', '1991-12-26', 'CShapes 2.0 units valid on 1991-12-26 (the fifteen successor states); Kurils Russian (Natural Earth). Breakaway areas start in 1992 and are not drawn.', modernSteps('1991-12-26', 'K17')));
cshapesFrames.push(kf('K18', '2008-08-26', 'CShapes 2.0 units valid on 2008-08-26; Transnistria, Abkhazia and South Ossetia cut out of their CShapes states along the Natural Earth lines (post-2008 extent); Kurils Russian (Natural Earth).', [...modernSteps('2008-08-26', 'K18'), ...breakaways('2008-08-26')]));
cshapesFrames.push(kf('K19', '2015-02-18', 'CShapes 2.0 units valid on 2015-02-18 (Crimea already moved to Russia on 2014-03-18; drawn as occupied Ukrainian territory, decision 5); the parts of Donetsk and Luhansk held by Russian-backed forces = the Natural Earth 2015 Minsk II line ∩ CShapes Ukraine; breakaway areas as K18.', [
  ...modernSteps('2015-02-18', 'K19'), ...breakaways('2015-02-18'),
  step('russia-occupied-ukraine', { intersect: [cs([365, 369], '2015-02-18'), neBrk('Crimea')] }, 'Crimea: CShapes Russia and Ukraine 2015 ∩ the Natural Earth outline of Crimea (the two datasets differ at the Perekop isthmus and the Arabat Spit)', ['G2', 'G4'], CRIMEA_2014),
  step('russia-occupied-ukraine', { intersect: [cs([369], '2015-02-18'), { union: [neBrk("Donetsk People's Republic"), neBrk("Luhansk People's Republic")] }] }, 'Donbas: CShapes Ukraine 2015 ∩ the Natural Earth Donetsk / Luhansk areas (2015 line)', ['G2', 'G4'], DONBAS),
]));
for (const [id, t] of [['K19b', '2022-03-25'], ['K20', '2022-11-12'], ['K21', '2025-12-31']] as const)
  cshapesFrames.push(kf(id, t, `CShapes 2.0 units valid on 2019-12-30 (the last day of the dataset; no border in the region changed by treaty since); Crimea as in K19; the rest of the occupied area = the hromadas of Ukraine’s official list occupied on ${t} (raw/ua-occupied.geojson, build-occupied.ts) ∩ CShapes Ukraine; breakaway areas as K18. Approximate, hromada precision.`, [
    ...modernSteps('2019-12-30', id), ...breakaways('2019-12-30'),
    step('russia-occupied-ukraine', { intersect: [cs([365, 369], '2019-12-30'), neBrk('Crimea')] }, 'Crimea: CShapes Russia and Ukraine 2019 ∩ the Natural Earth outline of Crimea (the two datasets differ at the Perekop isthmus and the Arabat Spit)', ['G2', 'G4'], CRIMEA_2014),
    step('russia-occupied-ukraine', { intersect: [cs([369], '2019-12-30'), { geojson: 'ua-occupied', where: { frame: id } }] }, `Occupied on ${t}: official list (section II) × COD-AB hromadas, ∩ CShapes Ukraine`, ['G2', 'G6'], id === 'K19b' ? OCCUPIED_2022_EARLY : OCCUPIED_2022),
  ]));

const CHECK: Record<string, { name: string; center: [number, number]; zoom: number; source: string }[]> = {
  K0: [{ name: 'Northern Eurasia', center: [80, 52], zoom: 2.2, source: 'C-K0' }],
  K1: [{ name: 'Rus and the steppe', center: [55, 52], zoom: 2.7, source: 'C-K1' }],
  K2: [{ name: 'Rus principalities', center: [36, 53], zoom: 4.0, source: 'C-K2' }],
  K3: [{ name: 'Golden Horde and Rus', center: [45, 52], zoom: 3.0, source: 'shepherd-russia' }, { name: 'Mongol dominions', center: [80, 48], zoom: 2.2, source: 'shepherd-mongol' }],
  K4: [{ name: 'Muscovy and the khanates', center: [48, 54], zoom: 3.0, source: 'shepherd-russia' }, { name: 'Records as published', center: [70, 55], zoom: 2.4, source: 'C-K4' }],
  K5: [{ name: 'Tsardom, Sibir and the steppe', center: [50, 54], zoom: 3.0, source: 'shepherd-russia' }],
  K6: [{ name: 'Into Siberia', center: [100, 58], zoom: 2.2, source: 'C-K6' }],
  K7: [{ name: 'After Nerchinsk', center: [100, 55], zoom: 2.2, source: 'C-K7' }, { name: 'Western border', center: [35, 52], zoom: 3.6, source: 'shepherd-russia' }],
  K8: [{ name: 'Russian Empire 1725', center: [100, 58], zoom: 2.0, source: 'C-K8' }],
  K9: [{ name: 'Eastern Europe 1796', center: [32, 50], zoom: 3.6, source: 'shepherd-1796' }, { name: 'Russian America', center: [-155, 58], zoom: 3.4, source: 'C-K9' }],
  K10: [{ name: 'Amur and Ussuri', center: [125, 50], zoom: 2.8, source: 'shepherd-asia' }, { name: 'Caucasus and Circassia', center: [42, 43.5], zoom: 5, source: 'C-ohm-k10' }, { name: 'Russian America', center: [-150, 60], zoom: 3, source: 'C-K10' }],
  K10b: [{ name: 'Alaska sold', center: [-155, 60], zoom: 3, source: 'C-K10b' }],
  K11: [{ name: 'Northern Eurasia 1914', center: [100, 55], zoom: 1.9, source: 'shepherd-asia' }, { name: 'Mongolia and Tuva', center: [100, 48], zoom: 3.6, source: 'C-ohm-k11' }],
  K12: [{ name: 'Soviet Union 1924', center: [90, 55], zoom: 1.9, source: 'C-ohm-k12' }],
  K13: [{ name: 'Western border 1940', center: [30, 53], zoom: 3.6, source: 'C-ne' }, { name: 'Tuva and Manchukuo', center: [115, 47], zoom: 3, source: 'C-ohm-k13' }],
  K14: [{ name: 'Sakhalin and the Kurils', center: [148, 48], zoom: 4, source: 'C-ne' }],
  K15: [{ name: 'Union republics', center: [60, 50], zoom: 2.4, source: 'C-ne' }],
  K16: [{ name: 'Union republics', center: [60, 50], zoom: 2.4, source: 'C-ne' }],
  K17: [{ name: 'Successor states', center: [60, 50], zoom: 2.4, source: 'C-ne' }],
  K18: [{ name: 'Caucasus 2008', center: [43, 42.5], zoom: 5.4, source: 'C-ne' }],
  K19: [{ name: 'Ukraine 2015', center: [34, 48], zoom: 5, source: 'C-ne' }],
  K19b: [{ name: 'Ukraine 2022-03', center: [33, 49], zoom: 4.8, source: 'C-ne' }],
  K20: [{ name: 'Ukraine 2022-11', center: [34, 48], zoom: 5, source: 'C-ne' }],
  K21: [{ name: 'Ukraine 2025', center: [34, 48], zoom: 5, source: 'C-ne' }, { name: 'Northern Eurasia today', center: [100, 58], zoom: 1.9, source: 'C-ne' }],
};
const all = [...plan.frames.map(cliopatriaFrame), ...cshapesFrames];
for (const k of all) k.checks = CHECK[k.id] ?? [];
const order = plan.planned.map((p) => p.id);
all.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
for (const p of plan.planned) if (!all.find((k) => k.id === p.id)) throw new Error(`planned frame ${p.id} has no recipe`);
manifest.datasets = datasets;
manifest.keyframes = all;
manifest.pipeline = {
  plannedKeyframes: plan.planned.length,
  budgetMB: 2.5,
  focus: [[20, 43, 60, 62], [36, 40, 50, 46], [118, 41, 158, 56], [-180, 51, -130, 62], [87, 41, 120, 54], { box: [22, 44, 41, 53], fineKm: 1.5 }],
  coarseKm: 25,
  islandsKm2: { focus: 30, coarse: 1000 },
  coast: { detailBox: null, detailLand: null, outsideKm: 8, islandKm2: 10 },
};
writeJson(manifestPath, manifest, true);

/* ------------------------------------------------------------------ */
/* Entities                                                            */
/* ------------------------------------------------------------------ */

const drawn = all.map((k) => ({ id: k.id, t: k.t, holders: new Set(k.steps.map((s) => s.holder)) }));
const last = drawn[drawn.length - 1]!;
const old = new Map((existsSync(ENTITIES) ? (JSON.parse(readFileSync(ENTITIES, 'utf8')) as { id: string; color?: string }[]) : []).map((e) => [e.id, e.color]));
for (const d of drawn) for (const h of d.holders) if (!names[h]) throw new Error(`${d.id}: holder ${h} has no name in entity-names.json`);
const entities = Object.entries(names).map(([id, [en, zh, joined, left]]) => {
  const shown = drawn.filter((d) => d.holders.has(id));
  let from = joined;
  let until = left;
  if (shown.length) {
    const lastShown = shown[shown.length - 1]!;
    from = shown[0]!.t;
    until = lastShown === last ? undefined : plan.planned.find((p) => p.t > lastShown.t)?.t;
  }
  return { id, name: { en, zh }, bloc: 'neutral', joined: from, ...(until ? { left: until } : {}), ...(old.get(id) ? { color: old.get(id) } : {}) };
});
writeJson(ENTITIES, entities, true);
for (const d of drawn) console.log(`${d.id} ${d.t}: ${d.holders.size} holders`);
console.log(`${all.length} keyframe recipes, ${entities.length} entities (${entities.filter((e) => drawn.some((d) => d.holders.has(e.id))).length} drawn), ${subset.length} Cliopatria records`);
