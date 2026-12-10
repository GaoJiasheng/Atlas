/**
 * Keyframe recipes for compose.ts, the entity list and the overlap check
 * (docs/91 §4.1–4.2; plan in keyframes.json). Same method as europe-states.
 *
 *   pnpm tsx scripts/geo/americas-states/inventory.ts        # raw/cliopatria-subset.geojson
 *   pnpm tsx scripts/geo/americas-states/prepare.ts          # Royce, check views, dated layers
 *   pnpm tsx scripts/geo/americas-states/build-keyframes.ts  # sources.json keyframes, data/entities.json, work/overlaps.json
 *   pnpm tsx scripts/geo/lib/ohm-export.ts --topic americas-states
 *   pnpm tsx scripts/geo/lib/compose.ts --topic americas-states
 *   pnpm tsx scripts/geo/lib/simplify.ts --topic americas-states
 *   pnpm tsx scripts/geo/americas-states/finalize-control.ts
 *   pnpm tsx scripts/geo/lib/colour-holders.ts --topic americas-states --keep --write
 *   pnpm tsx scripts/geo/lib/check.ts --topic americas-states
 *
 * Cliopatria holders: every step is `{ geojson: G1, where: { frame, step } }`,
 * the records inventory.ts matched, unchanged (a holder with several records is
 * their union), clipped to the Americas by AMERICAS (boxes whose edges lie in
 * open ocean, so no box edge is left on land). A holder item `{ step }` is a
 * compose step written as is (OpenHistoricalMap, Natural Earth, the Royce
 * subtraction), painted in list order; `cshapes` (GW code -> holder) follows,
 * then `steps`.
 *
 * Entities: every entity of the spec (keyframes.json `entities`); `joined` /
 * `left` of the drawn ones are recomputed from the frames (first frame drawn;
 * next planned frame after the last one drawn, none when today's frame draws
 * it); geometry-less entities keep the dates written in keyframes.json.
 * Colours already written by colour-holders.ts are kept.
 *
 * Overlap check: as europe-states (Cliopatria holders of one frame, ≥ 2 % of
 * the smaller one needs a decision in `overlapDecisions`).
 */
import { existsSync, readFileSync } from "node:fs";
import type { FeatureCollection, MultiPolygon, Polygon, Position } from "geojson";
import { mapshaper, pointInPolygon, writeJson } from "../lib/common";
import type { Dataset, GeomSpec, Keyframe, Sources, Step } from "../lib/manifest";

const DIR = "scripts/geo/americas-states";
const ENTITIES = "src/content/topics/americas-states/data/entities.json";
type Label = { en: string; zh: string };
type Pt = [number, number];
interface Holder {
  holder: string;
  names: string[];
  label?: Label;
  year?: number;
  partsAt?: Pt[];
  dropPartsAt?: Pt[];
  /** A box erased from the records (Chukotka from the Russian Empire: the American part only). */
  minusBox?: [number, number, number, number];
  note?: string;
}
type RawStep = Step & { certainty?: "approximate" };
type Item = Holder | { step: RawStep };
type CEntry = string | { holder: string; label?: Label };
interface Frame {
  id: string;
  t: string;
  approximate?: boolean;
  method?: string;
  /** Appended to the method (what the frame deliberately leaves undrawn). */
  frameNote?: string;
  ohm?: { date: string; relations: Record<string, string> };
  holders?: Item[];
  cshapes?: { date: string; holders: Record<string, CEntry> };
  steps?: RawStep[];
  checks: Keyframe["checks"];
}
interface Planned {
  id: string;
  t: string;
  plan: string;
  check: string;
}
interface EntityName extends Label {
  joined: string;
  left?: string;
}
const plan = JSON.parse(readFileSync(`${DIR}/keyframes.json`, "utf8")) as {
  release: string;
  planned: Planned[];
  entities: Record<string, EntityName>;
  frames: Frame[];
  overlapDecisions?: Record<string, string>;
};
const subset = JSON.parse(readFileSync(`${DIR}/raw/cliopatria-subset.geojson`, "utf8")) as FeatureCollection;
const manifestPath = `${DIR}/sources.json`;
const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as Sources;
const isStep = (x: Item): x is { step: RawStep } => "step" in x;

/** The Americas incl. Greenland, without Hawaii, Polynesia, Iceland, the Azores and Cape Verde; every box edge lies in open sea. */
export const AMERICAS: GeomSpec = {
  union: [
    { bbox: [-180, 50, -32, 84] },
    { bbox: [-140, 15, -32, 50] },
    { bbox: [-120, -60, -32, 15] },
    { bbox: [-32, 67, -10, 84] },
    { bbox: [170, 50, 180, 56] },
  ],
};

/* ------------------------------------------------------------------ */
/* Datasets                                                            */
/* ------------------------------------------------------------------ */

const NE_AUTHOR = "Natural Earth (naturalearthdata.com), version 5.1.2, GeoJSON from github.com/nvkelso/natural-earth-vector";
const CLIO: Dataset = {
  ref: "G1",
  title: `Cliopatria ${plan.release} (Seshat Global History Databank), extract of the records used by this topic`,
  url: `https://github.com/Seshat-Global-History-Databank/cliopatria/releases/tag/${plan.release}`,
  file: "cliopatria-subset.geojson",
  page: "https://zenodo.org/records/13363121",
  author: "Seshat Global History Databank (data paper doi:10.1038/s41597-025-04516-9)",
  license: "CC BY 4.0",
  role: "dated polity polygons for the keyframes before 1886 (written by inventory.ts from the release file; geometry unchanged)",
};
const OHM_DS = (file: string, title: string, role: string): Dataset => ({
  ref: "G5",
  title,
  url: "https://www.openhistoricalmap.org/",
  file,
  page: "https://www.openhistoricalmap.org/copyright",
  author: "OpenHistoricalMap contributors",
  license: "CC0 1.0",
  role,
});
manifest.datasets = {
  G1: CLIO,
  cshapes: {
    ref: "G2",
    title: "CShapes 2.0 (GW version), borders of independent states and dependent territories 1886-2019",
    url: "https://icr.ethz.ch/data/cshapes/CShapes-2.0.geojson",
    file: "cshapes-2.0.geojson",
    page: "https://icr.ethz.ch/data/cshapes/",
    author: "Schvitz, Rüegger, Girardin, Cederman, Weidmann, Gleditsch (ETH Zürich ICR), 2022",
    license: "CC BY-NC-SA 4.0",
    role: "sovereign and colonial borders of the frames from 1890 to 1983",
  },
  "ne-countries": {
    ref: "G3",
    title: "Natural Earth 1:10m Admin 0 – Countries (de facto boundaries)",
    url: "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_countries.geojson",
    file: "ne_10m_admin_0_countries.geojson",
    page: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-countries/",
    author: NE_AUTHOR,
    license: "public domain",
    role: "today's frame; Greenland, the Falklands, South Georgia, Guantánamo Bay and the small Caribbean islands (not in CShapes) on the frames from 1848",
  },
  "ne-admin1": {
    ref: "G4",
    title: "Natural Earth 1:10m Admin 1 – States, Provinces",
    url: "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_1_states_provinces.geojson",
    file: "ne_10m_admin_1_states_provinces.geojson",
    page: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/",
    author: NE_AUTHOR,
    license: "public domain",
    role: "Tacna and Arica (Chilean-administered 1883–1929) cut out of CShapes Peru; Nunavut layer",
  },
  "ne-lakes": {
    ref: "G7",
    title: "Natural Earth 1:10m Physical – Lakes",
    url: "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_lakes.geojson",
    file: "ne_10m_lakes.geojson",
    page: "https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-lakes/",
    author: NE_AUTHOR,
    license: "public domain",
    role: "the Great Lakes, Lake of the Woods and Lake Champlain taken out of the United States on the frames 1783–1867 (the Newberry outline includes the US half of each lake)",
  },
  "ne-disputed": {
    ref: "G9",
    title: "Natural Earth 1:10m Admin 0 – Breakaway, Disputed Areas",
    url: "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_0_disputed_areas.geojson",
    file: "ne_10m_admin_0_disputed_areas.geojson",
    page: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-0-breakaway-disputed-areas/",
    author: NE_AUTHOR,
    license: "public domain",
    role: "the hatched claim layers (Falklands / Malvinas, South Georgia and South Sandwich, Essequibo, Belize)",
  },
  "royce-uncessed": {
    ref: "G6",
    title: "Tribal Lands Ceded to the United States (Royce, Indian Land Cessions in the United States, 1899), USFS digitisation; per keyframe: land inside the US not yet ceded by treaty (prepare.ts)",
    url: "https://apps.fs.usda.gov/arcx/rest/services/EDW/EDW_TribalCessionLands_01/MapServer/0",
    file: "royce-uncessed.geojson",
    page: "https://catalog.data.gov/dataset/tribal-lands-ceded-to-the-united-states-feature-layer",
    author: "USDA Forest Service, Office of the Chief Information Officer and Office of Tribal Relations (after C. C. Royce, Bureau of American Ethnology, 18th Annual Report, 1899)",
    license: "CC0 1.0",
    role: "subtracted from the United States on the frames 1783–1867 (land not yet ceded under treaty left uncoloured)",
  },
};
// Public-domain plates shown beside the product in check.ts (not traced).
const PLATE = (ref: string, title: string, file: string, page: string, author: string, role: string): Dataset => ({ ref, title, url: page, file, page, author, license: "public domain", role });
manifest.datasets["shepherd-1600"] = PLATE("G10", "The Age of Discovery 1340–1600 (European colonial empires in the 16th century), W. R. Shepherd, Historical Atlas (Holt, 1911), pp. 107–110; Wikimedia Commons scan", "shepherd-colonial-16c.jpg", "https://commons.wikimedia.org/wiki/File:(Shepherd,_1911_Atlas)_European_colonial_empires_in_the_16th_century.jpg", "William R. Shepherd", "check view of K3 and K5 (not traced)");
manifest.datasets["poole-1763"] = PLATE("G11", "European colonies and dependencies c. 1763, R. L. Poole (ed.), Historical Atlas of Modern Europe (Clarendon Press, 1902), W. & A. K. Johnston; Wikimedia Commons scan", "poole-1763-colonies.jpg", "https://commons.wikimedia.org/wiki/File:C._1763_European_colonies_and_dependencies.jpg", "W. & A. K. Johnston for Poole (1902)", "check view of K7 (not traced)");
manifest.datasets["shepherd-us"] = PLATE("G12", "Territorial Expansion of the United States since 1803, W. R. Shepherd, Historical Atlas (1911/1926); Wikimedia Commons scan (1908×1432)", "shepherd-us-expansion.jpg", "https://commons.wikimedia.org/wiki/File:Territorial_Expansion_of_the_United_States_since_1803.jpg", "William R. Shepherd", "check view of K8–K11 (not traced)");
for (const f of plan.frames.filter((x) => x.holders?.some((h) => !isStep(h))))
  manifest.datasets[`C-${f.id}`] = {
    ...CLIO,
    file: `check-${f.id}.geojson`,
    title: `Cliopatria ${plan.release}: the raw records of ${f.id} (check view only)`,
    role: "check.ts comparison: the records of this frame as published, before clipping, coast cut and simplification",
  };
for (const f of plan.frames.filter((x) => x.cshapes))
  manifest.datasets[`C-${f.id}`] = {
    ...manifest.datasets.cshapes!,
    file: `check-cshapes-${f.id}.geojson`,
    title: `CShapes 2.0 on ${f.cshapes!.date}, the Americas as published (check view only)`,
    role: "check.ts comparison: the dataset as published, before coast cut and simplification",
  };
manifest.datasets["C-K17-ne"] = {
  ...manifest.datasets["ne-countries"]!,
  file: "check-ne-americas.geojson",
  title: "Natural Earth 5.1.2 Admin 0 – Countries, the Americas (check view only)",
  role: "check.ts comparison: an independent dataset for today, drawn as is",
};
manifest.ohm = {};
for (const f of plan.frames) if (f.ohm) manifest.ohm[f.id.toLowerCase()] = f.ohm;
for (const set of Object.keys(manifest.ohm))
  manifest.datasets[`C-${set.toUpperCase()}-ohm`] = OHM_DS(
    `check-ohm-${set}.geojson`,
    `OpenHistoricalMap: the relations of set ${set} (valid on ${manifest.ohm[set]!.date}; check view only)`,
    `check.ts comparison: the relations of ${set} drawn as is`,
  );

/* ------------------------------------------------------------------ */
/* Keyframes                                                           */
/* ------------------------------------------------------------------ */

const srcNote = (step: string) =>
  [...new Set(subset.features.filter((f) => f.properties?.step === step).map((f) => String(f.properties?.src)))].join("; ");
const yearOf = (t: string) => (t.startsWith("-") ? `${Number(t.slice(1, 5))} BCE` : `${Number(t.slice(0, 4))} CE`);
const entry = (e: CEntry) => (typeof e === "string" ? { holder: e } : e);
const clean = (s: RawStep): Step => {
  const { certainty: _c, ...rest } = s;
  return rest;
};

function holderSpec(f: Frame, i: number, h: Holder): GeomSpec {
  let sel: GeomSpec = { geojson: "G1", where: { frame: f.id, step: `${f.id}/${i}`, role: "from" } };
  if (h.partsAt) sel = { parts: sel, at: h.partsAt };
  if (h.dropPartsAt) sel = { parts: sel, at: h.dropPartsAt, drop: true };
  return sel;
}

manifest.keyframes = plan.frames.map((f): Keyframe => {
  const steps: Step[] = [];
  for (const [i, h] of (f.holders ?? []).entries()) {
    if (isStep(h)) {
      steps.push(clean(h.step));
      continue;
    }
    steps.push({
      holder: h.holder,
      ...(h.label ? { label: h.label } : {}),
      src: ["G1"],
      note: [
        srcNote(`${f.id}/${i}`),
        h.partsAt ? `parts at ${JSON.stringify(h.partsAt)}` : "",
        h.dropPartsAt ? `parts dropped at ${JSON.stringify(h.dropPartsAt)}` : "",
        h.minusBox ? `minus box ${JSON.stringify(h.minusBox)} (Chukotka)` : "",
        "clipped to the Americas",
        h.note,
      ]
        .filter(Boolean)
        .join(" · "),
      from: holderSpec(f, i, h),
      clip: AMERICAS,
      ...(h.minusBox ? { minus: { bbox: h.minusBox } } : {}),
    });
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
        clip: AMERICAS,
      });
    }
  steps.push(...(f.steps ?? []).map(clean));
  // Every step is clipped to the Americas: OHM and Natural Earth units of the US, France, the Netherlands and the UK reach the Pacific, Europe and Africa.
  for (const s of steps) if (!s.clip) s.clip = AMERICAS;
  const method =
    f.method ??
    `Cliopatria ${plan.release} records valid in ${yearOf(f.t)}, unchanged, clipped to the Americas (a name no record covers borrows its nearest record within 50 years; INVENTORY.md)${f.ohm ? "; OpenHistoricalMap relations as listed in the steps" : ""}; coast of the basemap (Natural Earth 1:50m). ${f.approximate ? "Approximate borders." : "Approximate where marked."}`;
  return { id: f.id, t: f.t, ...(f.ohm ? { ohm: f.id.toLowerCase() } : {}), method: f.frameNote ? `${method} ${f.frameNote}` : method, steps, checks: f.checks };
});

manifest.pipeline = {
  plannedKeyframes: plan.planned.length,
  budgetMB: 2.5,
  // Survey §6: the areas chapters zoom into (Mesoamerica, Caribbean, eastern US–Great Plains, Andes, Río de la Plata).
  focus: [
    [-106, 7, -59, 27],
    [-105, 25, -66, 50],
    [-82, -40, -44, 5],
  ],
  coarseKm: 20,
  islandsKm2: { focus: 30, coarse: 1000 },
  coast: { detailBox: null, detailLand: null, outsideKm: 8, islandKm2: 10, keepHoles: true },
};
writeJson(manifestPath, manifest, true);

/* ------------------------------------------------------------------ */
/* Entities                                                            */
/* ------------------------------------------------------------------ */

const built = plan.frames.map((f) => ({
  id: f.id,
  t: f.t,
  holders: new Set(manifest.keyframes.find((k) => k.id === f.id)!.steps.map((s) => s.holder)),
}));
const lastBuilt = built[built.length - 1]!;
const old = existsSync(ENTITIES) ? (JSON.parse(readFileSync(ENTITIES, "utf8")) as { id: string; color?: string }[]) : [];
const colour = new Map(old.map((e) => [e.id, e.color]));
for (const b of built)
  for (const h of b.holders) if (!plan.entities[h]) throw new Error(`keyframes.json entities: no name for holder ${h}`);
const entities = Object.entries(plan.entities).map(([id, e]) => {
  const shown = built.filter((b) => b.holders.has(id));
  let joined = e.joined;
  let left = e.left;
  if (shown.length) {
    const last = shown[shown.length - 1]!;
    joined = shown[0]!.t;
    left = last === lastBuilt ? undefined : plan.planned.find((p) => p.t > last.t)?.t;
  }
  return {
    id,
    name: { en: e.en, zh: e.zh },
    bloc: "neutral",
    joined,
    ...(left ? { left } : {}),
    ...(colour.get(id) ? { color: colour.get(id) } : {}),
  };
});
writeJson(ENTITIES, entities, true);
for (const b of built) console.log(`${b.id} ${b.t}: ${b.holders.size} holders`);
const undrawn = entities.filter((e) => !built.some((b) => b.holders.has(e.id))).map((e) => e.id);
console.log(`geometry-less entities (story only): ${undrawn.join(", ")}`);

/* ------------------------------------------------------------------ */
/* Overlap check (Cliopatria holders)                                  */
/* ------------------------------------------------------------------ */

const areaKm2 = async (fc: FeatureCollection): Promise<number> => {
  if (!fc.features.length) return 0;
  const out = await mapshaper('-i a.json -dissolve -each "km2=this.area/1e6"', { a: fc });
  return out.features.reduce((s, f) => s + Number(f.properties?.km2 ?? 0), 0);
};
const clipBox = (fc: FeatureCollection) =>
  mapshaper("-i a.json -clip bbox=-180,-60,-10,84", { a: fc });
async function entryGeom(f: Frame, i: number, h: Holder): Promise<FeatureCollection> {
  const step = `${f.id}/${i}`;
  const polys: Position[][][] = [];
  for (const x of subset.features.filter((x) => x.properties?.step === step && x.properties?.role === "from")) {
    const g = x.geometry as Polygon | MultiPolygon;
    polys.push(...(g.type === "Polygon" ? [g.coordinates] : g.coordinates));
  }
  const hit = (p: Position[][], pts: Pt[]) => pts.some((pt) => pointInPolygon(pt, p));
  const kept = polys.filter((p) => (!h.partsAt || hit(p, h.partsAt)) && (!h.dropPartsAt || !hit(p, h.dropPartsAt)));
  return clipBox({
    type: "FeatureCollection",
    features: kept.map((p) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: p } })),
  });
}
const overlaps: { frame: string; a: string; b: string; km2: number; share: number; decision: string }[] = [];
let undecided = 0;
for (const f of plan.frames.filter((x) => x.holders?.some((h) => !isStep(h)))) {
  const parts = new Map<string, FeatureCollection>();
  for (const [i, h] of f.holders!.entries()) {
    if (isStep(h)) continue;
    const g = await entryGeom(f, i, h);
    parts.set(h.holder, { type: "FeatureCollection", features: [...(parts.get(h.holder)?.features ?? []), ...g.features] });
  }
  const ids = [...parts.keys()];
  const area = new Map<string, number>();
  const areaOf = async (id: string) => {
    if (!area.has(id)) area.set(id, await areaKm2(parts.get(id)!));
    return area.get(id)!;
  };
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++) {
      const inter = await mapshaper("-i a.json b.json combine-files -clip target=a b", { a: parts.get(ids[i]!)!, b: parts.get(ids[j]!)! });
      const km2 = await areaKm2(inter);
      if (km2 < 1) continue;
      const share = km2 / Math.min(await areaOf(ids[i]!), await areaOf(ids[j]!));
      const key = `${f.id} ${ids[i]} ${ids[j]}`;
      const decision = share < 0.02 ? `under 2 %: the later step (${ids[j]}) wins` : (plan.overlapDecisions?.[key] ?? "UNDECIDED");
      if (decision === "UNDECIDED") undecided++;
      overlaps.push({ frame: f.id, a: ids[i]!, b: ids[j]!, km2: Math.round(km2), share: Math.round(share * 1000) / 10, decision });
      console.log(`${key}: ${Math.round(km2).toLocaleString("en")} km² = ${(share * 100).toFixed(1)} % of the smaller · ${decision}`);
    }
}
writeJson(`${DIR}/work/overlaps.json`, overlaps, true);
console.log(`${manifest.keyframes.length} keyframe recipes, ${entities.length} entities written; ${overlaps.length} overlapping pairs, ${undecided} undecided`);
if (undecided) process.exit(1);
