/**
 * Keyframe recipes for compose.ts, the entity list, and the overlap check
 * (docs/85 §4.1–4.2; plan in keyframes.json).
 *
 *   pnpm tsx scripts/geo/europe-states/inventory.ts        # first: raw/cliopatria-subset.geojson
 *   pnpm tsx scripts/geo/lib/ohm-export.ts --topic europe-states   # work/ohm-k7.geojson (check view + HRE outline)
 *   pnpm tsx scripts/geo/europe-states/build-keyframes.ts  # sources.json keyframes + check datasets, data/entities.json, work/overlaps.json
 *   pnpm tsx scripts/geo/lib/compose.ts --topic europe-states
 *   pnpm tsx scripts/geo/lib/simplify.ts --topic europe-states --fine 1.5
 *   pnpm tsx scripts/geo/europe-states/finalize-control.ts
 *   pnpm tsx scripts/geo/lib/colour-holders.ts --topic europe-states --keep --write
 *   pnpm tsx scripts/geo/lib/check.ts --topic europe-states
 *
 * Cliopatria frames: every step is `{ geojson: G1, where: { frame, holder } }`,
 * the records inventory.ts matched for that frame and holder, unchanged (a
 * holder with several records is their union), minus a box that covers
 * overseas parts whole where the plan says so. Frames with `cshapes` / `steps`
 * (today) are expanded as written. compose.ts cuts nothing by hand; simplify.ts
 * then follows the basemap coast (Natural Earth 1:50m).
 *
 * Entities: one per holder of a built frame, `bloc: neutral` (decision 8);
 * `joined` = the first built frame that draws it, `left` = the next planned
 * frame after the last built frame that draws it (none when today's frame
 * draws it). Both are recomputed whenever a frame is added, so they stay
 * "on the map from / until" (topic.yaml `strings`). Colours already written
 * by colour-holders.ts are kept.
 *
 * Overlap check: within each Cliopatria frame every pair of holders is
 * intersected. Under 2 % of the smaller one's area the later step (paint order
 * in keyframes.json) wins silently; 2 % or more is written to
 * work/overlaps.json and the run exits 1 unless keyframes.json
 * `overlapDecisions` (`"K7 ottoman-empire venice"` → reason) decides it.
 */
import { existsSync, readFileSync } from "node:fs";
import type {
  FeatureCollection,
  MultiPolygon,
  Polygon,
  Position,
} from "geojson";
import { mapshaper, pointInPolygon, writeJson } from "../lib/common";
import type {
  Dataset,
  GeomSpec,
  Keyframe,
  Sources,
  Step,
} from "../lib/manifest";

const DIR = "scripts/geo/europe-states";
const ENTITIES = "src/content/topics/europe-states/data/entities.json";
type Label = { en: string; zh: string };
type Pt = [number, number];
interface Holder {
  holder: string;
  names: string[];
  label?: Label;
  /** Records valid in this year instead of the frame year (inventory.ts). */
  year?: number;
  /** Keep only the single polygons of the records that contain one of these points. */
  partsAt?: Pt[];
  /** Drop the single polygons that contain one of these points. */
  dropPartsAt?: Pt[];
  minus?: [number, number, number, number];
  minusNote?: string;
  /** Records subtracted from this holder (valid in `minusYear`, default the holder's year). */
  minusNames?: string[];
  minusYear?: number;
  note?: string;
}
type CEntry = string | { holder: string; label?: Label };
interface Frame {
  id: string;
  t: string;
  approximate?: boolean;
  world?: boolean;
  method?: string;
  /** OpenHistoricalMap relations used by `steps` (set = the frame id in lower case). */
  ohm?: { date: string; relations: Record<string, string> };
  holders?: Holder[];
  /** CShapes-Europe (yearly from 1816): unit Id -> holder, the records valid in `year`. */
  cshapesEurope?: { year: number; holders: Record<string, CEntry> };
  cshapes?: { date: string; holders: Record<string, CEntry> };
  /** Steps painted first, under everything else (full extents the base datasets cut at Europe's edge). */
  stepsBefore?: Step[];
  steps?: Step[];
  checks: Keyframe["checks"];
}
interface CheckImage {
  ref: string;
  title: string;
  file: string;
  page: string;
  author: string;
  role: string;
}
interface Planned {
  id: string;
  t: string;
  built?: boolean;
  world?: boolean;
  plan: string;
  check: string;
}
const plan = JSON.parse(readFileSync(`${DIR}/keyframes.json`, "utf8")) as {
  release: string;
  planned: Planned[];
  entities: Record<string, Label>;
  frames: Frame[];
  overlapDecisions?: Record<string, string>;
  checkImages?: Record<string, CheckImage>;
};
const subset = JSON.parse(
  readFileSync(`${DIR}/raw/cliopatria-subset.geojson`, "utf8"),
) as FeatureCollection;
const manifestPath = `${DIR}/sources.json`;
const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as Sources;

/* ------------------------------------------------------------------ */
/* Datasets                                                            */
/* ------------------------------------------------------------------ */

const CLIO: Dataset = {
  ref: "G1",
  title: `Cliopatria ${plan.release} (Seshat Global History Databank), extract of the records used by this topic`,
  url: `https://github.com/Seshat-Global-History-Databank/cliopatria/releases/tag/${plan.release}`,
  file: "cliopatria-subset.geojson",
  page: "https://zenodo.org/records/13363121",
  author:
    "Seshat Global History Databank (data paper doi:10.1038/s41597-025-04516-9)",
  license: "CC BY 4.0",
  role: "dated polity polygons for the keyframes before 1815 (written by inventory.ts from the release file; geometry unchanged)",
};
const NE_AUTHOR =
  "Natural Earth (naturalearthdata.com), version 5.1.2, GeoJSON from github.com/nvkelso/natural-earth-vector";
manifest.datasets = {
  G1: CLIO,
  cshapes: {
    ref: "G2",
    title:
      "CShapes 2.0 (GW version), borders of independent states and dependent territories 1886-2019",
    url: "https://icr.ethz.ch/data/cshapes/CShapes-2.0.geojson",
    file: "cshapes-2.0.geojson",
    page: "https://icr.ethz.ch/data/cshapes/",
    author:
      "Schvitz, Rüegger, Girardin, Cederman, Weidmann, Gleditsch (ETH Zürich ICR), 2022",
    license: "CC BY-NC-SA 4.0",
    role: "sovereign borders of today’s frame (valid on 2019-12-30, the last day of the dataset)",
  },
  "ne-countries": {
    ref: "G3",
    title: "Natural Earth 1:10m Admin 0 – Countries (de facto boundaries)",
    url: "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_countries.geojson",
    file: "ne_10m_admin_0_countries.geojson",
    page: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/",
    author: NE_AUTHOR,
    license: "public domain",
    role: "microstates, Faroe Islands and Svalbard on today’s frame (not in CShapes); check view of today",
  },
  "ne-disputed": {
    ref: "G4",
    title: "Natural Earth 1:10m Admin 0 – Breakaway, Disputed Areas",
    url: "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_disputed_areas.geojson",
    file: "ne_10m_admin_0_disputed_areas.geojson",
    page: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-breakaway-disputed-areas/",
    author: NE_AUTHOR,
    license: "public domain",
    role: "the lines of Northern Cyprus, Transnistria, Abkhazia and South Ossetia inside their CShapes states on today’s frame; check view",
  },
  "cambridge-1648": {
    ref: "G6",
    title:
      "Europe in 1648, Cambridge Modern History Atlas (Ward, Prothero, Leathes eds., Cambridge University Press, 1912), map 41; Wikimedia Commons scan, 3840 px rendition",
    url: "https://commons.wikimedia.org/wiki/File:C1910s_Continent_of_Europe_in_1648_Coloured_Map_Print_Cambridge_Modern_History.jpg",
    file: "cambridge-europe-1648.jpg",
    page: "https://commons.wikimedia.org/wiki/File:C1910s_Continent_of_Europe_in_1648_Coloured_Map_Print_Cambridge_Modern_History.jpg",
    author: "Cambridge University Press (scan: archives of Rafe Roughton)",
    license: "public domain",
    role: "check view of the 1648 frame (not traced)",
  },
  "shepherd-1648": {
    ref: "G7",
    title:
      "Central Europe about 1648, William R. Shepherd, Historical Atlas (Henry Holt, 1911); Wikimedia Commons scan",
    url: "https://commons.wikimedia.org/wiki/File:C._1648_Central_Europe.jpg",
    file: "shepherd-central-europe-1648.jpg",
    page: "https://commons.wikimedia.org/wiki/File:C._1648_Central_Europe.jpg",
    author: "William R. Shepherd",
    license: "public domain",
    role: "check view of the Holy Roman Empire in the 1648 frame (not traced)",
  },
  "roman-empire-125": {
    ref: "G8",
    title:
      "The Roman Empire in 125 (Roman Empire 125.svg), Wikimedia Commons, 3840 px rendition",
    url: "https://commons.wikimedia.org/wiki/File:Roman_Empire_125.svg",
    file: "roman-empire-125.png",
    page: "https://commons.wikimedia.org/wiki/File:Roman_Empire_125.svg",
    author: "Andrein (English Wikipedia), 2009",
    license: "public domain",
    role: "check view of the 117 frame (not traced; drawn for 125, after Hadrian gave up Trajan’s eastern provinces)",
  },
};
for (const f of plan.frames.filter((x) => x.holders?.length))
  manifest.datasets[`C-${f.id}`] = {
    ...CLIO,
    file: `check-${f.id}.geojson`,
    title: `Cliopatria ${plan.release}: the raw records of ${f.id} (check view only)`,
    role: "check.ts comparison: the records of this frame as published, before coast clipping and simplification",
  };
manifest.datasets["C-K18-ne"] = {
  ...manifest.datasets["ne-countries"]!,
  file: "check-ne-europe.geojson",
  title:
    "Natural Earth 5.1.2 Admin 0 – Countries, Europe and neighbours (check view only)",
  role: "check.ts comparison: an independent dataset for today, drawn as is",
};
manifest.datasets["C-K18-disputed"] = {
  ...manifest.datasets["ne-disputed"]!,
  file: "check-ne-disputed.geojson",
  title:
    "Natural Earth 5.1.2 Admin 0 – Breakaway, Disputed Areas in Europe (check view only)",
  role: "check.ts comparison: the de facto lines of Natural Earth, drawn as is",
};

manifest.datasets["cshapes-europe"] = {
  ref: "G9",
  title:
    "CShapes-Europe: borders of the independent states of Europe, yearly from 1816",
  url: "https://icr.ethz.ch/data/cshapes/CShapes-Europe.geojson",
  file: "cshapes-europe.geojson",
  page: "https://icr.ethz.ch/data/cshapes/",
  author:
    "ETH Zürich ICR; cite Cederman, Girardin, Müller-Crepon, Pengl (2025), Nationalism and the Transformation of the State, Cambridge University Press",
  license: "CC BY-NC-SA 4.0",
  role: "state borders of the frames for 1815 and 1871 (records valid in 1816 and 1871; the dataset is yearly)",
};
for (const [id, img] of Object.entries(plan.checkImages ?? {}))
  manifest.datasets[id] = {
    ref: img.ref,
    title: img.title,
    url: img.page,
    file: img.file,
    page: img.page,
    author: img.author,
    license: "public domain",
    role: img.role,
  };

const K7_OHM: Record<string, string> = {
  "2831515": "Holy Roman Empire",
  "2810169": "Kingdom of France",
  "2860342": "Spain",
  "2878364": "Kingdom of Portugal",
  "2697738": "Kingdom of England",
  "2697544": "Kingdom of Scotland",
  "2802030": "Irish Catholic Confederation",
  "2942107": "Republic of the Seven United Netherlands",
  "2831181": "Swiss Confederacy",
  "2851862": "Denmark–Norway",
  "2851938": "Swedish Empire",
  "2693974": "Poland-Lithuania",
  "2961395": "Tsardom of Russia",
  "2860343": "Ottoman Empire",
  "2750054": "Kingdom of Hungary",
  "2835825": "Republic of Venice",
  "2809353": "Papal States",
  "2832268": "Grand Duchy of Tuscany",
  "2852275": "Republic of Genoa",
  "2963543": "Saadi Sultanate",
};
manifest.ohm = {
  k7: { date: "1648-10-24", relations: K7_OHM },
  // The Holy Roman Empire's outline at the next two frames (build-hre-outline.ts).
  hre1763: {
    date: "1763-02-10",
    relations: { "2815362": "Holy Roman Empire" },
  },
  hre1789: {
    date: "1789-07-14",
    relations: { "2815272": "Holy Roman Empire" },
  },
};
for (const f of plan.frames)
  if (f.ohm) manifest.ohm[f.id.toLowerCase()] = f.ohm;

/* ------------------------------------------------------------------ */
/* Check views (independent datasets drawn beside the product)         */
/* ------------------------------------------------------------------ */

const raw = (f: string) => `${DIR}/raw/${f}`;
const named = (
  fc: FeatureCollection,
  name: (p: Record<string, unknown>) => string,
  keep: (p: Record<string, unknown>) => boolean,
): FeatureCollection => ({
  type: "FeatureCollection",
  features: fc.features
    .filter((f) => keep((f.properties ?? {}) as Record<string, unknown>))
    .map((f) => ({
      ...f,
      properties: {
        name: name((f.properties ?? {}) as Record<string, unknown>),
      },
    })),
});
const EUROPE_SOV = new Set(["Europe"]);
const ne = JSON.parse(
  readFileSync(raw("ne_10m_admin_0_countries.geojson"), "utf8"),
) as FeatureCollection;
writeJson(
  raw("check-ne-europe.geojson"),
  named(
    ne,
    (p) => String(p.NAME),
    (p) =>
      EUROPE_SOV.has(String(p.CONTINENT)) ||
      [
        "Turkey",
        "Georgia",
        "Armenia",
        "Azerbaijan",
        "Kazakhstan",
        "Cyprus",
        "Northern Cyprus",
      ].includes(String(p.ADMIN)),
  ),
);
const disputed = JSON.parse(
  readFileSync(raw("ne_10m_admin_0_disputed_areas.geojson"), "utf8"),
) as FeatureCollection;
writeJson(
  raw("check-ne-disputed.geojson"),
  named(
    disputed,
    (p) => `${String(p.BRK_NAME)} (${String(p.NOTE_BRK ?? p.TYPE)})`,
    (p) =>
      [
        "Crimea",
        "Transnistria",
        "Abkhazia",
        "South Ossetia",
        "N. Cyprus",
        "Cyprus U.N. Buffer Zone",
        "Kosovo",
        "Luhansk People's Republic",
        "Donetsk People's Republic",
      ].includes(String(p.BRK_NAME)),
  ),
);
// OHM sets as independent check views (drawn as is): k7 and every frame set.
for (const set of Object.keys(manifest.ohm).filter(
  (x) => !x.startsWith("hre"),
)) {
  const work = `${DIR}/work/ohm-${set}.geojson`;
  const id = `C-${set.toUpperCase()}-ohm`;
  manifest.datasets[id] = {
    ref: "G5",
    title: `OpenHistoricalMap: the relations of set ${set} (valid on ${manifest.ohm[set]!.date}; check view only)`,
    url: "https://www.openhistoricalmap.org/",
    file: `check-ohm-${set}.geojson`,
    page: "https://www.openhistoricalmap.org/copyright",
    author: "OpenHistoricalMap contributors",
    license: "CC0 1.0",
    role: `check.ts comparison: an independent dataset for ${manifest.ohm[set]!.date}, drawn as is`,
  };
  if (existsSync(work))
    writeJson(
      raw(`check-ohm-${set}.geojson`),
      named(
        JSON.parse(readFileSync(work, "utf8")) as FeatureCollection,
        (p) => String(p.name),
        () => true,
      ),
    );
  else
    console.warn(
      `work/ohm-${set}.geojson missing: run ohm-export.ts first (check view ${id} stays empty)`,
    );
}

/* ------------------------------------------------------------------ */
/* Keyframes                                                           */
/* ------------------------------------------------------------------ */

const srcNote = (step: string) =>
  [
    ...new Set(
      subset.features
        .filter((f) => f.properties?.step === step)
        .map(
          (f) =>
            `${f.properties?.role === "minus" ? "minus " : ""}${String(f.properties?.src)}`,
        ),
    ),
  ].join("; ");
const year = (t: string) =>
  t.startsWith("-")
    ? `${Number(t.slice(1, 5))} BCE`
    : `${Number(t.slice(0, 4))} CE`;
const cse = JSON.parse(
  readFileSync(raw("cshapes-europe.geojson"), "utf8"),
) as FeatureCollection;
const entry = (e: CEntry) => (typeof e === "string" ? { holder: e } : e);

/** The Cliopatria selector of one holder entry (records, then parts kept / dropped). */
function holderSpec(f: Frame, i: number, h: Holder): GeomSpec {
  let sel: GeomSpec = {
    geojson: "G1",
    where: { frame: f.id, step: `${f.id}/${i}`, role: "from" },
  };
  if (h.partsAt) sel = { parts: sel, at: h.partsAt };
  if (h.dropPartsAt) sel = { parts: sel, at: h.dropPartsAt, drop: true };
  return sel;
}
function holderMinus(f: Frame, i: number, h: Holder): GeomSpec | undefined {
  const parts: GeomSpec[] = [];
  if (h.minus) parts.push({ bbox: h.minus });
  if (h.minusNames?.length)
    parts.push({
      geojson: "G1",
      where: { frame: f.id, step: `${f.id}/${i}`, role: "minus" },
    });
  return parts.length > 1 ? { union: parts } : parts[0];
}

manifest.keyframes = plan.frames.map((f): Keyframe => {
  const steps: Step[] = [...(f.stepsBefore ?? [])];
  for (const [i, h] of (f.holders ?? []).entries()) {
    const minus = holderMinus(f, i, h);
    steps.push({
      holder: h.holder,
      ...(h.label ? { label: h.label } : {}),
      src: ["G1"],
      note: [
        srcNote(`${f.id}/${i}`),
        h.partsAt ? `parts at ${JSON.stringify(h.partsAt)}` : "",
        h.dropPartsAt
          ? `parts dropped at ${JSON.stringify(h.dropPartsAt)}`
          : "",
        h.minusNote,
        h.note,
      ]
        .filter(Boolean)
        .join(" · "),
      from: holderSpec(f, i, h),
      ...(minus ? { minus } : {}),
    });
  }
  if (f.cshapesEurope) {
    const y = f.cshapesEurope.year;
    for (const [id, e] of Object.entries(f.cshapesEurope.holders)) {
      const recs = cse.features.filter(
        (x) =>
          String(x.properties?.Id) === id &&
          Number(x.properties?.From) <= y &&
          y <= Number(x.properties?.To),
      );
      if (recs.length !== 1)
        throw new Error(
          `${f.id}: CShapes-Europe unit ${id} has ${recs.length} records valid in ${y}`,
        );
      const p = recs[0]!.properties!;
      const { holder, label } = entry(e);
      steps.push({
        note: `CShapes-Europe ${String(p.Id)} ${String(p.Name)} ${String(p.From)}–${String(p.To)}`,
        holder,
        ...(label ? { label } : {}),
        src: ["G9"],
        from: {
          geojson: "cshapes-europe",
          where: { Id: Number(p.Id), From: Number(p.From) },
        },
      });
    }
  }
  if (f.cshapes)
    for (const [gw, e] of Object.entries(f.cshapes.holders)) {
      const { holder, label } = entry(e);
      steps.push({
        note: `CShapes GW ${gw} on ${f.cshapes.date}`,
        holder,
        ...(label ? { label } : {}),
        src: ["G2"],
        from: { cshapes: [Number(gw)], at: f.cshapes.date },
      });
    }
  steps.push(...(f.steps ?? []));
  const method =
    f.method ??
    `Cliopatria ${plan.release} records valid in ${year(f.t)}, unchanged (a name no record covers borrows its nearest record within 50 years; INVENTORY.md); overseas parts removed where noted; coast of the basemap (Natural Earth 1:50m). Approximate borders.`;
  return {
    id: f.id,
    t: f.t,
    ...(f.ohm ? { ohm: f.id.toLowerCase() } : {}),
    method,
    steps,
    checks: f.checks,
  };
});

manifest.pipeline = {
  plannedKeyframes: plan.planned.length,
  // 19 frames on the world basemap, four of them world frames: the coast cut (every frame follows the
  // 1:50m coast) and Cliopatria's district-level borders keep the file above 2.5 MB at any fine interval
  // (1.5 km: 3,166 KB, 3.75 km: 3,099 KB); 3 MB is the agreed ceiling (SOURCES-GEO.md §0).
  budgetMB: 3.0,
  focus: [[-25, 27, 60, 72]],
  coarseKm: 15,
  islandsKm2: { focus: 30, coarse: 1000 },
  coast: { detailBox: null, detailLand: null, outsideKm: 8, islandKm2: 10 },
};
writeJson(manifestPath, manifest, true);

/* ------------------------------------------------------------------ */
/* Entities                                                            */
/* ------------------------------------------------------------------ */

const built = plan.frames.map((f) => ({
  id: f.id,
  t: f.t,
  holders: new Set(
    manifest.keyframes.find((k) => k.id === f.id)!.steps.map((s) => s.holder),
  ),
}));
const lastBuilt = built[built.length - 1]!;
const order: string[] = [];
for (const b of built)
  for (const h of b.holders) if (!order.includes(h)) order.push(h);
const old = existsSync(ENTITIES)
  ? (JSON.parse(readFileSync(ENTITIES, "utf8")) as {
      id: string;
      color?: string;
    }[])
  : [];
const colour = new Map(old.map((e) => [e.id, e.color]));
const entities = order.map((id) => {
  const name = plan.entities[id];
  if (!name)
    throw new Error(`keyframes.json entities: no name for holder ${id}`);
  const shown = built.filter((b) => b.holders.has(id));
  const last = shown[shown.length - 1]!;
  const next =
    last === lastBuilt ? undefined : plan.planned.find((p) => p.t > last.t)?.t;
  return {
    id,
    name,
    bloc: "neutral",
    joined: shown[0]!.t,
    ...(next ? { left: next } : {}),
    ...(colour.get(id) ? { color: colour.get(id) } : {}),
  };
});
const unused = Object.keys(plan.entities).filter((id) => !order.includes(id));
if (unused.length)
  throw new Error(
    `keyframes.json entities not drawn on any frame: ${unused.join(", ")}`,
  );
writeJson(ENTITIES, entities, true);
for (const b of built) console.log(`${b.id} ${b.t}: ${b.holders.size} holders`);

/* ------------------------------------------------------------------ */
/* Overlap check (Cliopatria frames)                                   */
/* ------------------------------------------------------------------ */

const areaKm2 = async (fc: FeatureCollection): Promise<number> => {
  if (!fc.features.length) return 0;
  const out = await mapshaper('-i a.json -dissolve -each "km2=this.area/1e6"', {
    a: fc,
  });
  return out.features.reduce((s, f) => s + Number(f.properties?.km2 ?? 0), 0);
};
const overlaps: {
  frame: string;
  a: string;
  b: string;
  km2: number;
  share: number;
  decision: string;
}[] = [];
let undecided = 0;
/** The records of one holder entry as compose.ts will use them: parts kept / dropped, subtracted records erased (boxes ignored). */
async function entryGeom(
  f: Frame,
  i: number,
  h: Holder,
): Promise<FeatureCollection> {
  const step = `${f.id}/${i}`;
  const polys: Position[][][] = [];
  for (const x of subset.features.filter(
    (x) => x.properties?.step === step && x.properties?.role === "from",
  )) {
    const g = x.geometry as Polygon | MultiPolygon;
    polys.push(...(g.type === "Polygon" ? [g.coordinates] : g.coordinates));
  }
  const hit = (p: Position[][], pts: Pt[]) =>
    pts.some((pt) => pointInPolygon(pt, p));
  const kept = polys.filter(
    (p) =>
      (!h.partsAt || hit(p, h.partsAt)) &&
      (!h.dropPartsAt || !hit(p, h.dropPartsAt)),
  );
  const fc: FeatureCollection = {
    type: "FeatureCollection",
    features: kept.map((p) => ({
      type: "Feature",
      properties: {},
      geometry: { type: "Polygon", coordinates: p },
    })),
  };
  const minus = subset.features.filter(
    (x) => x.properties?.step === step && x.properties?.role === "minus",
  );
  if (!minus.length || !fc.features.length) return fc;
  return mapshaper("-i a.json b.json combine-files -erase target=a b", {
    a: fc,
    b: { type: "FeatureCollection", features: minus },
  });
}
const bboxOf = (fc: FeatureCollection): [number, number, number, number] => {
  const b: [number, number, number, number] = [180, 90, -180, -90];
  const walk = (c: unknown): void => {
    if (Array.isArray(c) && typeof c[0] === "number") {
      b[0] = Math.min(b[0], c[0] as number);
      b[1] = Math.min(b[1], c[1] as number);
      b[2] = Math.max(b[2], c[0] as number);
      b[3] = Math.max(b[3], c[1] as number);
    } else if (Array.isArray(c)) c.forEach(walk);
  };
  for (const x of fc.features) walk((x.geometry as Polygon).coordinates);
  return b;
};
for (const f of plan.frames.filter((x) => x.holders?.length)) {
  const parts = new Map<string, FeatureCollection>();
  for (const [i, h] of f.holders!.entries()) {
    const g = await entryGeom(f, i, h);
    parts.set(h.holder, {
      type: "FeatureCollection",
      features: [...(parts.get(h.holder)?.features ?? []), ...g.features],
    });
  }
  const ids = [...parts.keys()];
  const boxes = new Map(ids.map((id) => [id, bboxOf(parts.get(id)!)]));
  const area = new Map<string, number>();
  const areaOf = async (id: string) => {
    if (!area.has(id)) area.set(id, await areaKm2(parts.get(id)!));
    return area.get(id)!;
  };
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++) {
      const [ba, bb] = [boxes.get(ids[i]!)!, boxes.get(ids[j]!)!];
      if (ba[2] < bb[0] || bb[2] < ba[0] || ba[3] < bb[1] || bb[3] < ba[1])
        continue;
      const a = parts.get(ids[i]!)!;
      const b = parts.get(ids[j]!)!;
      const inter = await mapshaper(
        "-i a.json b.json combine-files -clip target=a b",
        { a, b },
      );
      const km2 = await areaKm2(inter);
      if (km2 < 1) continue;
      const smaller = Math.min(await areaOf(ids[i]!), await areaOf(ids[j]!));
      const share = km2 / smaller;
      const key = `${f.id} ${ids[i]} ${ids[j]}`;
      const decision =
        share < 0.02
          ? `under 2 %: the later step (${ids[j]}) wins`
          : (plan.overlapDecisions?.[key] ?? "UNDECIDED");
      if (decision === "UNDECIDED") undecided++;
      overlaps.push({
        frame: f.id,
        a: ids[i]!,
        b: ids[j]!,
        km2: Math.round(km2),
        share: Math.round(share * 1000) / 10,
        decision,
      });
      console.log(
        `${key}: ${Math.round(km2).toLocaleString("en")} km² = ${(share * 100).toFixed(1)} % of the smaller · ${decision}`,
      );
    }
}
writeJson(`${DIR}/work/overlaps.json`, overlaps, true);
console.log(
  `${manifest.keyframes.length} keyframe recipes, ${entities.length} entities written; ${overlaps.length} overlapping pairs, ${undecided} undecided`,
);
if (undecided) process.exit(1);
