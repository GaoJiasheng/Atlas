/**
 * Dated OHM overlays; run from repository root:
 *   pnpm tsx scripts/geo/south-asia-states/build-overlays.ts
 *
 * Raw Overpass responses remain in ignored raw/. No new geometry is drawn:
 * osmtogeojson assembles the downloaded relation member ways, and mapshaper
 * unions the explicitly listed smaller states into a partial coverage class.
 * A feature can be selected by its stable `id` in compose.ts's geojson selector.
 */
import { existsSync, readFileSync } from 'node:fs';
import type { Feature, FeatureCollection } from 'geojson';
import { mapshaper, osmToGeoJson, writeJson } from '../lib/common';

const DIR = 'scripts/geo/south-asia-states';
const queries: Record<string, number[]> = {
  'ohm-overlays': [2847581,2848329,2857299,2857308,2922008,2922111,2922136,2922150,2922156,2922158,2922159,2922162,2922170,2922172,2922315,2922316,2922413,2922439,2922440,2922441,2922445,2922448,2922449,2922469,2922470,2922714,2923117,2923306,2923675,2923681,2923710,2923777,2926487,2926492,2961649,2962690,2962691,2965458,2962693,2965464,2962689,2962685,2922067,2965460,2965467,2922074,2965459],
  'ohm-medieval': [2847901,2847911],
  'ohm-colonial': [2962694,2962709,2922309,2961641],
  'ohm-tibet': [2828810],
  'ohm-more-polities': [2847908,2847615],
};
async function fetchMissing(file: string, query: string): Promise<void> {
  const path = `${DIR}/raw/${file}.json`;
  if (existsSync(path)) return;
  const response = await fetch('https://overpass-api.openhistoricalmap.org/api/interpreter', {
    method: 'POST', body: new URLSearchParams({data: query}), signal: AbortSignal.timeout(240_000),
  });
  if (!response.ok) throw new Error(`OHM ${file}: HTTP ${response.status}`);
  writeJson(path, await response.json());
}
for (const [file, ids] of Object.entries(queries)) await fetchMissing(file, `[out:json][timeout:220];rel(id:${ids.join(',')});out geom;`);
const auditSets: Record<string, number[]> = {
  'ohm-license-audit': Object.entries(queries).filter(([file]) => !['ohm-tibet', 'ohm-more-polities'].includes(file)).flatMap(([,ids]) => ids),
  'ohm-tibet-audit': [2828810],
  'ohm-more-polities-audit': [2847908,2847615],
};
for (const [file, ids] of Object.entries(auditSets)) await fetchMissing(file, `[out:json][timeout:220];rel(id:${ids.join(',')});(._;>>;);out tags;`);
const files = Object.keys(queries);
type Tags = Record<string, string>;
type Relation = { type: string; id: number; tags?: Tags };
const elements = files.flatMap(file => JSON.parse(readFileSync(`${DIR}/raw/${file}.json`, 'utf8')).elements as Relation[]);
const tags = new Map(elements.filter(e => e.type === 'relation').map(e => [e.id, e.tags ?? {}]));
const areaFeatures = osmToGeoJson({ elements }).features;
const geometries = new Map(areaFeatures.filter(f => f.geometry && ['Polygon', 'MultiPolygon'].includes(f.geometry.type)).map(f => [Number(String(f.id).split('/').at(-1)), f]));

// Audit every member way/node, not merely the parent relation's license tag.
const audit = { elements: Object.keys(auditSets).flatMap(file => (JSON.parse(readFileSync(`${DIR}/raw/${file}.json`, 'utf8')) as { elements: Relation[] }).elements) };
audit.elements = [...new Map(audit.elements.map(e => [`${e.type}/${e.id}`, e])).values()];
const exceptions = audit.elements.filter(e => e.tags?.license && !/^(cc0|CC0|CC0-1\.0|public.?domain)$/i.test(e.tags.license));
if (exceptions.length) throw new Error(`Incompatible/unreviewed member licenses: ${JSON.stringify(exceptions.map(e => [e.type, e.id, e.tags?.license]))}`);
console.log(`OHM licence audit: ${audit.elements.length} elements; ${exceptions.length} non-CC0 exceptions`);

const features: Feature[] = [];
function append(id: string, holder: string, ids: number[], date: string, note?: string): void {
  const sourceTags = ids.map(r => {
    const t = tags.get(r);
    if (!t) throw new Error(`Relation ${r} absent from raw responses`);
    const s = t.start_date ?? ''; const e = t.end_date ?? '9999';
    if (s > date || e <= date) throw new Error(`Relation ${r} invalid on ${date}: ${s}–${e}`);
    return { relation: r, name: t['name:en'] ?? t.name, start_date: s, end_date: e, source: t.source ?? null, source_name: t['source:name'] ?? null, fixme: t.fixme ?? null };
  });
  const input: FeatureCollection = { type: 'FeatureCollection', features: ids.map(r => {
    const f = geometries.get(r);
    if (!f) throw new Error(`Relation ${r} lacks closed polygon geometry`);
    return f;
  }) };
  // Stored temporarily for the sequential dissolve below.
  features.push({ type: 'Feature', geometry: input.features[0]!.geometry, properties: { id, holder, src: 'G4', sourceId: 'S903', date, license: 'CC0-1.0', relations: ids, sourceTags, note, _input: input } });
}
append('maratha-1707', 'maratha', [2847581], '1707-03-03', 'Approximate: one OHM 1674–1739 envelope; OHM flags missing chronological evolution. Based on Shepherd 1923 India 1700–1792, not an independently surveyed 1707 frontier.');
append('gujarat-sultanate-1398', 'gujarat-sultanate', [2847901], '1398-01-01', 'Approximate OHM 1394–1535 envelope; source map is Joppen 1525, a later depiction.');
append('gujarat-sultanate-1525', 'gujarat-sultanate', [2847901], '1525-01-01', 'Approximate OHM 1394–1535 envelope, source-tagged Joppen 1907 India in 1525.');
append('malwa-1525', 'malwa', [2847908], '1525-01-01', 'Approximate OHM 1401–1562 envelope, source-tagged Joppen 1907 India in 1525. Not valid for 1398.');
append('sikh-1761', 'sikh', [2847615], '1761-01-14', 'Approximate OHM Sikh Confederacy 1707–1799 envelope; source-tagged Shepherd 1923 India 1700–1792. This is the misls confederacy footprint, not a consolidated Sikh Empire or an exact frontier on the date of Panipat.');
append('kashmir-sultanate-1398', 'kashmir-sultanate', [2847911], '1398-01-01', 'Approximate OHM 1339–1586 envelope; no source tag supplied.');

const named: [string, number, number][] = [
  ['hyderabad', 2923306, 2922156], ['kashmir', 2922316, 2922316],
  ['gwalior', 2923117, 2923117], ['baroda', 2922111, 2922111],
  ['travancore', 2922413, 2922413], ['kalat', 2922445, 2922449],
];
// This is an explicitly partial inventory. In particular Mysore, the Central
// India states and many Kathiawar/Orissa states are missing from OHM.
const smaller1857 = [2848329,2857308,2922008,2922136,2922150,2922162,2922170,2922172,2922469,2922470,2923675,2923710,2923777,2926492];
const smaller1937 = [...smaller1857,2857299,2922439,2922440,2922441,2923681,2926487];
for (const year of [1857, 1937] as const) {
  for (const [holder, first, second] of named) append(`${holder}-${year}`, holder, [year === 1857 ? first : second], `${year}-04-01`, 'Dated OHM relation; source precision and completeness are not independently established.');
  append(`princely-states-${year}`, 'princely-states', year === 1857 ? smaller1857 : smaller1937, `${year}-04-01`, 'PARTIAL mapped other princely states only. Rajputana Agency is an aggregate. This class omits unmapped states and must not be labelled the complete extent of princely India.');
}
append('mysore-1937-proxy', 'mysore', [2922159], '1947-08-15', 'Approximate temporal proxy: OHM Mysore State outline valid 1947-08-15–1953-10-01 borrowed ten years earlier for 1937-04-01. Visually cross-checked against the public-domain Imperial Gazetteer 1908 political map: the older Mysore footprint around Mysore/Bangalore, excluding Bellary. This is not the enlarged 1956 Mysore/Karnataka outline. Original OHM source tags and name retained; no boundary reconstruction or exact 1937 survey is claimed.');
Object.assign(features.at(-1)!.properties!, { target_date: '1937-04-01', source_date: '1947-08-15', certainty: 'approximate', crossCheck: 'British Indian Empire, Imperial Gazetteer of India, 1908 (public domain); footprint comparison only' });
append('hyderabad-1947', 'hyderabad', [2922158], '1947-08-17', 'Not yet acceded; OHM end date is constitutional reorganisation in 1950, not the end of Hyderabad control in September 1948.');
append('kashmir-1947', 'kashmir', [2922315], '1947-08-17', 'Whole pre-accession princely state; accession still undecided. Boundary represents the historical state extent, not effective administration in the remote Aksai Chin/Shaksgam areas.');
append('kalat-1947', 'kalat', [2922448], '1947-08-17', 'Kalat proper; Makran, Las Bela and Kharan are separate OHM relations. Not yet acceded.');
append('tibet-1947', 'china', [2828810], '1947-08-17', 'Approximate 1912–1951 OHM envelope sourced to National Geographic 1912. Includes Tawang, excludes Bomdila/Itanagar/Walong. Use label Tibet (Kashag administration), not Chinese government control. OHM fixme warns inclusion of Qinghai outside actual Kashag control; avoid extending interpretation beyond the southern plate.');
append('sikkim', 'sikkim', [2922714], '1947-08-17', 'OHM relation valid 1642–1975-05-16; its single envelope does not encode all earlier territorial changes. Safe only as approximate for the 1947–1975 interval.');
const portuguese: [string, number][] = [['1525',2962685],['1605',2962694],['1707',2962709],['1761',2962693],['1857',2965458],['1937',2965458],['1947',2965458],['1949',2965458]];
for (const [year, relation] of portuguese) append(`portuguese-india-${year}`, Number(year) < 1947 ? 'portuguese-india' : 'goa-portuguese', [relation], `${year}-01-01`, 'Dated OHM colonial footprint; may contain overseas outposts beyond the South Asia plate. Clip by existing regional land geometry.');
for (const [year, relation] of [['1707',2922309],['1761',2961641],['1857',2961649],['1937',2961649],['1947',2961649],['1949',2961649]] as const) append(`french-india-${year}`, 'french-india', [relation], `${year}-01-01`, Number(year) === 1761 ? 'OHM 1759–1816 envelope does not distinguish wartime British occupations; this is a French-possession footprint, not verified actual control for 1761.' : 'Dated OHM colonial footprint; small settlements may be below final simplification threshold.');

for (const f of features) {
  const input = f.properties!._input as FeatureCollection;
  if (input.features.length > 1) f.geometry = (await mapshaper('-i a.json -clean -dissolve', { a: input })).features[0]!.geometry;
  delete f.properties!._input;
}
writeJson(`${DIR}/work/overlays.geojson`, { type: 'FeatureCollection', features });
console.log(`Wrote work/overlays.geojson: ${features.length} real area features`);
console.log(features.map(f => `${f.properties!.id}: ${f.geometry.type}`).join('\n'));
