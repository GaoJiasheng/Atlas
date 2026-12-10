/**
 * Rebuild the SEA May 1942 administrative occupation approximation from clean
 * source datasets. Does not read WW2 work/K*.geojson: some local caches predate
 * the licence replacement. No hand-drawn polygon or traced BY-SA input.
 *
 * pnpm tsx scripts/geo/southeast-asia-states/build-occupation.ts --fetch
 *
 * Inputs are cached in this topic's ignored raw/ directory. The dated OHM
 * relations are secondary checks (none carries source=*); their unaltered
 * geometry and a tag/licence audit are also exported for the 1600/1700 frames.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';
import { areaFeatures, mapshaper, osmToGeoJson, pointInPolygon, readJson, toFc, writeJson } from '../lib/common';

const raw = 'scripts/geo/southeast-asia-states/raw/';
const date = '1942-05-20';
const overpass = 'https://overpass-api.openhistoricalmap.org/api/interpreter';
const geometryQuery = '[out:json][timeout:180];rel(id:2860737,2864424,2864417,2801989,2848254,2848292,2745895,2874870,2889833,2961652);out geom;';
const districtBase = 'https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/main/releaseData/gbOpen/MMR/ADM2/';
if (process.argv.includes('--fetch')) {
  mkdirSync(raw, { recursive: true });
  const curl = (file: string, url: string, extra: string[] = []) => {
    if (!existsSync(raw + file)) execFileSync('curl', ['--fail', '--location', '--retry', '2', '--max-time', '240', '--user-agent', 'AtlasGeoPipeline/0.1', ...extra, url, '--output', raw + file], { stdio: 'inherit' });
  };
  curl('ohm-sea-supplements.json', overpass, ['--data-urlencode', 'data=' + geometryQuery]);
  curl('gb-myanmar-adm2.geojson', districtBase + 'geoBoundaries-MMR-ADM2_simplified.geojson');
  curl('gb-myanmar-adm2-meta.json', districtBase + 'geoBoundaries-MMR-ADM2-metaData.json');
}
const cshapes = readJson<FeatureCollection>(raw + 'cshapes-2.0.geojson');
const admin1 = readJson<FeatureCollection>(raw + 'ne_10m_admin_1_states_provinces.geojson');
const districts = readJson<FeatureCollection>(raw + 'gb-myanmar-adm2.geojson');
const osm = readJson<{ elements: { type: string; id: number; tags?: Record<string, string> }[] }>(raw + 'ohm-sea-supplements.json');
const relations = osmToGeoJson(osm);
const tags = new Map(osm.elements.filter(e => e.type === 'relation').map(e => [e.id, e.tags ?? {}]));
const relationIds = [2860737, 2864424, 2864417, 2801989, 2848254, 2848292, 2745895, 2874870, 2889833, 2961652];

function iso(p: Record<string, any>, prefix: string): string {
  return `${p[prefix + 'year']}`.padStart(4, '0') + '-' + `${p[prefix + 'month']}`.padStart(2, '0') + '-' + `${p[prefix + 'day']}`.padStart(2, '0');
}
function country(code: number): FeatureCollection {
  const features = cshapes.features.filter(f => {
    const p = f.properties ?? {};
    return Number(p.gwcode) === code && iso(p, 'gws') <= date && iso(p, 'gwe') > date;
  });
  if (features.length !== 1) throw new Error(`CShapes code ${code}: expected one dated record, found ${features.length}`);
  return toFc(features);
}
function parts(fc: FeatureCollection, pred: (p: Position[][]) => boolean): FeatureCollection {
  const polygons: Position[][][] = [];
  for (const f of areaFeatures(fc)) {
    for (const p of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) if (pred(p)) polygons.push(p);
  }
  return toFc(polygons.map(p => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: p } })));
}
async function intersect(a: FeatureCollection, b: FeatureCollection): Promise<FeatureCollection> {
  return mapshaper('-i a.json b.json combine-files -clip target=a b', { a, b });
}
async function difference(a: FeatureCollection, b: FeatureCollection): Promise<FeatureCollection> {
  return mapshaper('-i a.json b.json combine-files -erase target=a b', { a, b });
}
const features: Feature[] = [];
function add(fc: FeatureCollection, holder: string, label: [string, string], src: string[], note: string) {
  for (const f of areaFeatures(fc)) features.push({ type: 'Feature', geometry: f.geometry, properties: {
    holder, label_en: label[0], label_zh: label[1], src, certainty: 'approximate', note, date,
  } });
}

// Secondary OHM export retains IDs/dates and the complete source tags in the audit.
const supplementFeatures: Feature<Polygon | MultiPolygon>[] = [];
const audit = relationIds.map(id => {
  const t = tags.get(id);
  if (!t) throw new Error(`OHM relation ${id} missing`);
  const exceptions = Object.fromEntries(Object.entries(t).filter(([k]) => /licen[cs]e/i.test(k)));
  if (Object.values(exceptions).some(v => !/cc0|public.domain/i.test(v))) throw new Error(`OHM relation ${id}: inspect licence exception`);
  const f = relations.features.find(f => f.id === `relation/${id}`);
  if (!f || !f.geometry || !['Polygon', 'MultiPolygon'].includes(f.geometry.type)) throw new Error(`OHM relation ${id} has no polygon`);
  supplementFeatures.push({ type: 'Feature', geometry: f.geometry as Polygon | MultiPolygon, properties: {
    ohm: id, name: t['name:en'] ?? t.name, start_date: t.start_date, end_date: t.end_date,
    source_status: 'secondary-only-no-source-tag',
  } });
  return { id, tags: t, licenceExceptions: exceptions, sourceStatus: 'secondary-only-no-source-tag' };
});
writeJson(raw + 'ohm-sea-supplements.geojson', toFc(supplementFeatures));
writeJson(raw + 'ohm-sea-supplements-audit.json', audit, true);

// The May OHM occupation is an administrative envelope, not an exact front.
// Keep the actual CShapes coast and cite the official CMH/RAF chronology for dates.
const putao = toFc(districts.features.filter(f => /^puta-?o$/i.test(String(f.properties?.shapeName))));
if (putao.features.length !== 1) throw new Error('Expected exactly one geoBoundaries Putao district');
const farNorth = await intersect(country(775), putao);
add(await difference(country(775), farNorth), 'japan',
  ['Burma (Japanese occupation; approximate extent)', '缅甸（日军占领，范围示意）'], ['G1', 'GB-MMR-ADM2', 'CMH-chronology', 'RAF-air-supply'],
  'Country envelope minus 2019 Putao district; district boundary is only an administrative approximation around British-held Fort Hertz, not a surveyed 1942 front. Eastern Shan and retreating forces remain unresolved.');
add(farNorth, 'britain', ['Far northern Burma (British-held Fort Hertz area; approximate)', '缅甸极北部（英方控制的赫兹堡一带，示意）'],
  ['G1', 'GB-MMR-ADM2', 'RAF-air-supply'], '2019 Putao district proxy; British Fort Hertz confirmed by official RAF narrative.');

// Siam/Indochina reuse the same OHM relation pair as WW2 K6/K7. These encode
// the 1941 Franco-Thai settlement; no 1943 Malay/Shan transfers are anticipated.
for (const [id, holder, label] of [
  [2874870, 'siam', ['Thailand (1941 borders)', '泰国（1941 年边界）']],
  [2745895, 'japan', ['French Indochina (Japanese military presence; French administration)', '法属印度支那（日军进驻，法国行政管理）']],
] as [number, string, [string, string]][]) {
  const f = supplementFeatures.find(f => f.properties?.ohm === id)!;
  add(toFc([f]), holder, label, ['G2'], `WW2 dated OHM selector r${id}; secondary-only relation without source tag.`);
}
for (const [codes, label] of [
  [[821, 822, 827], ['Malaya and Singapore (Japanese-occupied)', '马来亚与新加坡（日军占领）']],
  [[823, 824, 835], ['British Borneo (Japanese-occupied)', '英属婆罗洲（日军占领）']],
  [[840], ['Philippines (Japanese occupation; resistance continued)', '菲律宾（日军占领，抵抗仍持续）']],
  [[860], ['Portuguese Timor (Japanese occupation; resistance continued)', '葡属帝汶（日军占领，抵抗仍持续）']],
] as [number[], [string, string]][]) {
  for (const code of codes) add(country(code), 'japan', label, ['G1', 'G9', 'CMH-chronology'],
    code === 840 ? 'Countrywide administrative approximation following May surrender orders; local surrenders continued through June and guerrillas remained.' : 'Dated CShapes administrative boundary, not a claim of uniform ground occupation.');
}

// Retain real complete island components: the box tests below only SELECT
// sourced islands and never cut a polygon or create a displayed straight edge.
const dei = country(850);
const newGuinea = parts(dei, p => pointInPolygon([138.5, -5], p));
const southernMoluccas = parts(dei, p => {
  const ring = p[0] ?? [];
  return ring.length > 0 && ring.every(([x, y]) => x! >= 129.7 && x! <= 135.2 && y! <= -4.7 && y! >= -9);
});
const birdHead = toFc(admin1.features.filter(f => f.properties?.admin === 'Indonesia' && f.properties?.name === 'Papua Barat'));
if (birdHead.features.length !== 1) throw new Error('Expected NE Papua Barat');
const occupiedBirdHead = await intersect(newGuinea, birdHead);
const dutchGuinea = await difference(newGuinea, occupiedBirdHead);
const occupiedDei = await difference(await difference(dei, newGuinea), southernMoluccas);
add(occupiedDei, 'japan', ['Netherlands East Indies (Japanese occupation; approximate)', '荷属东印度（日军占领，示意）'],
  ['G1', 'G9', 'CMH-chronology'], 'CShapes island envelopes; southeastern Moluccan components retained Netherlands because July invasions postdate the frame. Local occupation/resistance is not resolved.');
add(occupiedBirdHead, 'japan', ['Dutch New Guinea, Bird’s Head (Japanese occupation; approximate)', '荷属新几内亚鸟首半岛（日军占领，示意）'],
  ['G1', 'G4', 'G9'], 'WW2 K7 Papua Barat selector reused as administrative proxy for April 1942 occupation; not a traced front.');
add(toFc([...dutchGuinea.features, ...southernMoluccas.features]), 'netherlands',
  ['Dutch New Guinea and southeastern Moluccas (outside Japanese occupation; approximate)', '荷属新几内亚与摩鹿加东南部（日军占领区以外，示意）'],
  ['G1', 'G4', 'CMH-chronology'], 'New Guinea interior/south from WW2 K7 selector; Aru/Kei/Tanimbar and adjacent sourced island components retained pending July 1942 invasions.');
// The Andamans are independent CShapes India parts; do not colour mainland India.
const andaman = parts(country(750), p => {
  const r = p[0] ?? [];
  return r.length > 0 && r.every(([x, y]) => x! > 92 && x! < 95 && y! > 6 && y! < 14);
});
add(andaman, 'japan', ['Andaman and Nicobar Islands (Japanese-occupied)', '安达曼—尼科巴群岛（日军占领）'], ['G1', 'G2'],
  'Real CShapes India island components cross-checked against OHM r2961652, start 1942-03-23.');

// Re-register the original public-domain USMA image if needed. Never consume
// the former BY-SA SVG or the stale donor work/raster-China cache.
if (!existsSync(raw + 'pd-china-1940.geojson')) execFileSync('pnpm', ['tsx', 'scripts/geo/southeast-asia-states/build-pd-china.ts'], { stdio: 'inherit' });
const chinaRaster = readJson<FeatureCollection>(raw + 'pd-china-1940.geojson');
const chinaClass = toFc(chinaRaster.features.filter(f => f.properties?.class === 'occupied'));
const chinaSea = toFc(chinaRaster.features.filter(f => f.properties?.class === '_sea'));
const nearChina = await mapshaper('-i in.json -buffer radius=40km', { in: chinaClass });
const sourceSeaFill = await intersect(chinaSea, nearChina);
const occupiedChina = await intersect(toFc([...chinaClass.features, ...sourceSeaFill.features]), country(710));
add(occupiedChina, 'japan', ['Japanese-occupied China (1940 map; approximate for 1942)', '日占中国（据 1940 年地图，1942 年范围示意）'], ['G1', 'S926'],
  'Independent original PD USMA palette trace, 29 controls; 1940 extent retained as approximate for May 1942. 40 km coastal fill only in the SOURCE MAP sea, then clipped to dated CShapes China; inland fronts not buffered.');
add(parts(country(710), p => pointInPolygon([109.7, 19.2], p)), 'japan', ['Hainan (Japanese occupation; island envelope, interior resistance)', '海南（日军占领的岛屿示意，内陆抵抗持续）'], ['G1', 'S929', 'S930'],
  'Complete dated CShapes Hainan island, following WW2 selector; administrative envelope only. FRUS confirms February 1939 occupation; US 1943 Hainan survey records coastal Japanese control and guerrilla-held interior, including April 1942 fighting. No exact internal front source.');
const chinaFit = readJson<{ rmsKm: number; maxKm: number; looRmsKm: number; looMaxKm: number; model: string }>('scripts/geo/southeast-asia-states/work/raster-pd-china-1940-fit.json');

writeJson(raw + 'ww2-1942.geojson', toFc(features));
const inputFiles = ['cshapes-2.0.geojson', 'ne_10m_admin_1_states_provinces.geojson', 'gb-myanmar-adm2.geojson', 'gb-myanmar-adm2-meta.json', 'ohm-sea-supplements.json', 'Japanese_Occupation_-_Map.jpg', 'pd-china-1940.geojson'];
writeJson(raw + 'ww2-1942-audit.json', {
  date, outputLicence: 'CC BY-NC-SA 4.0', sourceLicences: { G1: 'CC BY-NC-SA 4.0', G2: 'CC0; no tagged licence exceptions', G4: 'Public domain', G8: 'Public domain (US Government work)', G9: 'Public domain (US Government work)', S926: 'Public domain (US Government work)', 'GB-MMR-ADM2': 'CC BY 4.0' },
  method: 'Dated vector administrative envelopes and complete island components; China from registered original PD USMA raster; historical control approximate.',
  fetch: { overpass, query: geometryQuery, geoBoundaries: districtBase, cachedOnlyByDefault: true },
  chinaRegistration: chinaFit, residualNote: 'Fitted residual applies only to original USMA China raster; administrative-versus-front errors for all regions remain unquantified.',
  files: inputFiles.map(file => { const b = readFileSync(raw + file); return { file, bytes: b.length, sha256: createHash('sha256').update(b).digest('hex') }; }),
  featureCount: features.length, holders: [...new Set(features.map(f => f.properties?.holder))], southernMoluccanComponents: southernMoluccas.features.length,
}, true);
console.log(`May 1942: ${features.length} features; ${new Set(features.map(f => f.properties?.holder)).size} holders; ${southernMoluccas.features.length} Dutch southeastern-Moluccan components; OHM ${supplementFeatures.length} secondary relations.`);
