/**
 * Inputs and dated layers that are not a keyframe (docs/91 §4.0, docs/91-americas-map-sources.md §1.6, §7).
 *
 *   pnpm tsx scripts/geo/americas-states/prepare.ts
 *
 * Run after build-keyframes.ts and ohm-export.ts (it reads sources.json and work/ohm-*.geojson).
 *
 * 1. USFS Royce cessions (raw/royce/q*.geojson, the ArcGIS layer
 *    EDW_TribalCessionLands_01/0 queried in pages of 25 with
 *    maxAllowableOffset 0.003° ≈ 300 m; CC0): each polygon dated by the
 *    latest of its cessdate1…5 (a tract claimed by several nations, or first
 *    reserved and later ceded, is taken as ceded when the last treaty is made). For each US keyframe (K8–K11) the land not
 *    yet ceded on that date = union(polygons ceded after it) − union(polygons
 *    ceded on or before it), grown by 12 km -> raw/royce-uncessed.geojson
 *    `{ frame }`, which the keyframes subtract from the United States.
 * 2. Dated area layers (public/geo/americas-states-*.json, TopoJSON, one object each):
 *    `us-land-cessions` (Royce polygons dissolved by cession year, `f` = year),
 *    the claim areas of Natural Earth's disputed-areas layer (Falklands,
 *    South Georgia / South Sandwich, Essequibo, Belize) and Nunavut (NE admin-1).
 *    The datedLayers block of topic.yaml is rewritten from LAYERS.
 * 3. Check views for check.ts: raw/check-cshapes-K#.geojson, raw/check-ne-americas.geojson,
 *    raw/check-ohm-<set>.geojson.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Feature, FeatureCollection } from "geojson";
import { mapshaper, mapshaperApi, writeJson } from "../lib/common";
import type { Sources } from "../lib/manifest";

const DIR = "scripts/geo/americas-states";
const raw = (f: string) => `${DIR}/raw/${f}`;
const read = (f: string) => JSON.parse(readFileSync(f, "utf8")) as FeatureCollection;
const manifest = JSON.parse(readFileSync(`${DIR}/sources.json`, "utf8")) as Sources;
const ms = mapshaperApi();

/* 1. Royce ----------------------------------------------------------- */
const seen = new Set<number>();
const cessions: Feature[] = [];
for (const file of readdirSync(raw("royce")).filter((f) => /^q\d+\.geojson$/.test(f)).sort()) {
  for (const f of read(raw(`royce/${file}`)).features) {
    const p = f.properties ?? {};
    const get = (k: string) => Object.entries(p).find(([key]) => key.endsWith(`.${k}`))?.[1];
    const id = Number(get("objectid"));
    if (seen.has(id) || !f.geometry) continue;
    seen.add(id);
    const dates = [1, 2, 3, 4, 5].map((n) => get(`cessdate${n}`)).filter((d): d is number => typeof d === "number");
    if (!dates.length) continue;
    const d = new Date(Math.max(...dates));
    const year = d.getUTCFullYear() + d.getUTCMonth() / 12 + (d.getUTCDate() - 1) / 365;
    cessions.push({ type: "Feature", properties: { cession: String(get("cessnum")), year: Math.round(year * 100) / 100 }, geometry: f.geometry });
  }
}
const undated = seen.size - cessions.length;
console.log(`Royce: ${seen.size} polygons read, ${cessions.length} dated (${undated} without a cession date skipped)`);
const fc = (features: Feature[]): FeatureCollection => ({ type: "FeatureCollection", features });
const yearOfT = (t: string) => {
  const [y, m, d] = t.split("-").map(Number);
  return (y ?? 0) + ((m ?? 1) - 1) / 12 + ((d ?? 1) - 1) / 365;
};
const uncessed: Feature[] = [];
for (const k of manifest.keyframes.filter((x) => x.steps.some((s) => JSON.stringify(s).includes("royce-uncessed")))) {
  const T = yearOfT(k.t);
  const later = fc(cessions.filter((f) => Number(f.properties!.year) > T));
  const earlier = fc(cessions.filter((f) => Number(f.properties!.year) <= T));
  const a = await mapshaper("-i a.json -dissolve2", { a: later });
  const out = earlier.features.length
    ? await mapshaper("-i a.json b.json combine-files -erase target=a b -dissolve2", { a, b: await mapshaper("-i b.json -dissolve2", { b: earlier }) })
    : a;
  // Grown by 12 km so the thin strips between Royce's hand-drawn cession edges and the
  // Newberry line (rivers, digitising gaps between neighbouring cessions) do not stay coloured.
  const grown = await mapshaper("-i a.json -buffer radius=12km -dissolve2", { a: out });
  for (const f of grown.features) uncessed.push({ ...f, properties: { frame: k.id } });
  console.log(`${k.id} ${k.t}: ${later.features.length} cessions still to come, ${earlier.features.length} made`);
}
writeJson(raw("royce-uncessed.geojson"), fc(uncessed));

/* 2. Dated layers ---------------------------------------------------- */
interface Layer {
  id: string;
  file: string;
  kind: "area";
  color: string;
  label: { en: string; zh: string };
}
const LAYERS: Layer[] = [];
async function writeLayer(layer: Layer, features: Feature[], interval: number): Promise<void> {
  const simple = await mapshaper(`-i a.json -simplify dp interval=${interval} keep-shapes`, { a: fc(features) });
  const out = await ms.applyCommands(`-i a.json name=${layer.file} -o out.json format=topojson quantization=100000`, { "a.json": simple });
  const text = out["out.json"]!.toString();
  writeFileSync(`public/geo/${layer.file}.json`, text);
  LAYERS.push(layer);
  console.log(`${layer.id}: ${simple.features.length} feature(s), ${Math.round(text.length / 1024)} KB`);
}
// Royce cessions dissolved by year.
const byYear = new Map<number, Feature[]>();
for (const f of cessions) {
  const y = Math.floor(Number(f.properties!.year));
  byYear.set(y, [...(byYear.get(y) ?? []), f]);
}
const cessionLayer: Feature[] = [];
for (const [y, list] of [...byYear.entries()].sort((a, b) => a[0] - b[0])) {
  const d = await mapshaper("-i a.json -dissolve2", { a: fc(list) });
  for (const f of d.features) cessionLayer.push({ ...f, properties: { f: y, src: "G6" } });
}
await writeLayer(
  {
    id: "us-land-cessions",
    file: "americas-states-us-land-cessions",
    kind: "area",
    color: "token:ink-2",
    label: { en: "Land ceded to the United States by Native nations, by year of treaty or act (Royce 1899)", zh: "原住民割让给美国的土地，按条约或法令年份（据 Royce 1899）" },
  },
  cessionLayer,
  4000,
);
// Claim areas (Natural Earth disputed areas, default view) and Nunavut.
const disputed = read(raw("ne_10m_admin_0_disputed_areas.geojson"));
const pick = (names: string[]) => disputed.features.filter((f) => names.includes(String(f.properties?.BRK_NAME)));
const CLAIMS: [string, string[], number, string, string][] = [
  ["claim-falklands-am", ["Falkland Is."], 1833, "Falkland Islands (Malvinas): UK-administered since 1833; claimed by Argentina", "福克兰群岛（马尔维纳斯群岛）：1833 年起英国管辖；阿根廷主张主权"],
  ["claim-south-georgia-am", ["S. Georgia", "S. Sandwich Is."], 1927, "South Georgia and the South Sandwich Islands: UK-administered; claimed by Argentina (from 1927 and 1938)", "南乔治亚和南桑威奇群岛：英国管辖；阿根廷主张主权（分别始于 1927 年和 1938 年）"],
  ["claim-essequibo-am", ["West of Essequibo River"], 1962, "Essequibo (Guyana-administered; claimed by Venezuela)", "埃塞奎博（圭亚那管辖；委内瑞拉主张）"],
  ["claim-belize-am", ["Belize"], 1945, "Belize: claimed in part or whole by Guatemala", "伯利兹：危地马拉主张其部分或全部领土"],
];
for (const [id, names, from, en, zh] of CLAIMS) {
  const feats = pick(names);
  if (feats.length !== names.length) throw new Error(`${id}: Natural Earth disputed areas ${names.join(", ")} not all found`);
  await writeLayer(
    { id, file: `americas-states-${id}`, kind: "area", color: "token:ink-2", label: { en, zh } },
    feats.map((f) => ({ ...f, properties: { f: from, certainty: "approximate", src: "G9", label: { en, zh } } })),
    500,
  );
}
const admin1 = read(raw("ne_10m_admin_1_states_provinces.geojson"));
await writeLayer(
  { id: "nunavut-1999", file: "americas-states-nunavut-1999", kind: "area", color: "token:ink-2", label: { en: "Nunavut (Canadian territory since 1 April 1999)", zh: "努纳武特（1999 年 4 月 1 日起为加拿大的地区）" } },
  admin1.features.filter((f) => f.properties?.admin === "Canada" && f.properties?.name === "Nunavut").map((f) => ({ ...f, properties: { f: 1999.25, src: "G4" } })),
  8000,
);
const yaml = "src/content/topics/americas-states/topic.yaml";
const text = readFileSync(yaml, "utf8").split("\ndatedLayers:")[0]!.trimEnd();
writeFileSync(yaml, `${text}\ndatedLayers:\n${LAYERS.map((l) => `  - ${JSON.stringify(l)}`).join("\n")}\n`);

/* 3. Check views ----------------------------------------------------- */
const named = (features: Feature[], name: (p: Record<string, unknown>) => string): FeatureCollection =>
  fc(features.map((f) => ({ ...f, properties: { name: name((f.properties ?? {}) as Record<string, unknown>) } })));
const cs = read(raw("cshapes-2.0.geojson"));
for (const k of manifest.keyframes) {
  const date = k.steps.map((s) => ("cshapes" in s.from ? s.from.at : undefined)).find(Boolean);
  if (!date) continue;
  const [y, m, d] = date.split("-").map(Number);
  const day = y! * 10000 + m! * 100 + d!;
  const valid = cs.features.filter((f) => {
    const p = f.properties as Record<string, number>;
    const lng = Number(p.caplong);
    return p.gwsyear! * 10000 + p.gwsmonth! * 100 + p.gwsday! <= day && day <= p.gweyear! * 10000 + p.gwemonth! * 100 + p.gweday! && (lng < -30 || p.gwcode === 3);
  });
  writeJson(raw(`check-cshapes-${k.id}.geojson`), named(valid, (p) => String(p.cntry_name)));
}
const ne = read(raw("ne_10m_admin_0_countries.geojson"));
writeJson(
  raw("check-ne-americas.geojson"),
  named(
    ne.features.filter((f) => ["North America", "South America"].includes(String(f.properties?.CONTINENT)) || ["Falkland Islands", "South Georgia and the Islands"].includes(String(f.properties?.ADMIN))),
    (p) => String(p.NAME),
  ),
);
for (const set of Object.keys(manifest.ohm ?? {})) {
  const work = `${DIR}/work/ohm-${set}.geojson`;
  if (existsSync(work)) writeJson(raw(`check-ohm-${set}.geojson`), named(read(work).features, (p) => String(p.name)));
  else console.warn(`work/ohm-${set}.geojson missing: run ohm-export.ts first`);
}
console.log(`${LAYERS.length} dated layers written; topic.yaml datedLayers updated`);
