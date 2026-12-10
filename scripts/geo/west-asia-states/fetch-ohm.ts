/** Download OHM supplements, retaining all member tags for the licence audit.
 * GET is used because this endpoint returned HTTP 403 for POST on 2026-12-11.
 * Geometry is assembled by the shared pipeline's osmtogeojson; no tracing.
 */
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { osmToGeoJson, writeJson } from '../lib/common';

const root = resolve(import.meta.dirname);
const raw = resolve(root, 'raw');
const endpoint = 'https://overpass-api.openhistoricalmap.org/api/interpreter';
const groups: Record<string, number[]> = {
  gulf: [2840192, 2848364, 2848318, 2848319, 2848320, 2849400, 2849421],
  arabia: [2921514, 2848224, 2848223, 2921507, 2848485, 2979244, 2979245, 2979246, 2698094],
  occupied: [2734972, 2734973, 2734970, 2742225, 2744261, 2744262, 2855299, 2734967, 2855297],
  corrections: [2748556, 2801348, 2863761, 2863760, 2979634],
  mandates: [2848317, 2831357, 2863992, 2863993, 2863996, 2863999],
  rivers: [376743, 1240469, 1547019, 2397367],
  colonial: [2848136, 2848135, 2801349],
};
type Element = { type: string; id: number; members?: { type: string; ref: number }[]; nodes?: number[]; tags?: Record<string, string> };
type Response = { elements: Element[]; osm3s?: unknown };
const inventory: Record<string, unknown> = {
  retrieved: '2026-12-11', endpoint,
  copyrightUrl: 'https://www.openhistoricalmap.org/copyright',
  copyrightQuote: 'Except where otherwise noted, OpenHistoricalMap data is dedicated to the public domain under a Creative Commons CC0 dedication.',
  policy: 'Every recursive member relation, way and node is checked for license/licence tags. CC BY-SA and other non-CC0 explicit licences are rejected; absent tags use OHM default CC0. Source links are recorded, not independently traced.',
  limitations: [
    'Relations without source tags remain contributor-drawn geometry of unspecified cartographic provenance.',
    'Artsakh has year-only dates (1994–2020) and no source tag; approximate, cross-check against NE administrative districts.',
    'Northern Cyprus has no source tag; use NE geometry with this relation only as cross-check.',
    'Southern Lebanon relation 2863761 lasts 1982-06-06–1994-11-16, and relation 2863760 starts 1994-11-16: the survey description of a 1985 segment was not found.',
    'Qatar protectorate starts 1916-11-03, so it must not be described as a protectorate in the 1914 frame.',
    'Aden protectorate sources are separate dated relations: 2921507 (1895–1917), 2848485 (1917–1959).',
  ], groups: {}, relations: [],
};
const entries: unknown[] = [];
const exports: any[] = [];
for (const [group, ids] of Object.entries(groups)) {
  const file = resolve(raw, `ohm-${group}.json`);
  const query = `[out:json][timeout:600];rel(id:${ids.join(',')});(._;>>;);out body;`;
  if (!existsSync(file)) execFileSync('curl', ['-fsSL', '--retry', '2', '--max-time', '660', '--get', endpoint, '--data-urlencode', `data=${query}`, '-o', file], { stdio: 'inherit' });
  const data: Response = JSON.parse(readFileSync(file, 'utf8'));
  if (!data.elements?.length) throw new Error(`Empty response: ${file}`);
  const byId = new Map(data.elements.map(e => [`${e.type}/${e.id}`, e]));
  const fc = osmToGeoJson(data);
  const groupFeatures: any[] = [];
  for (const id of ids) {
    const relation = byId.get(`relation/${id}`);
    if (!relation) throw new Error(`Missing relation ${id}`);
    const seen = new Set<string>();
    const walk = (e: Element) => {
      const key = `${e.type}/${e.id}`;
      if (seen.has(key)) return;
      seen.add(key);
      for (const m of e.members ?? []) { const child = byId.get(`${m.type}/${m.ref}`); if (child) walk(child); }
      for (const n of e.nodes ?? []) { const child = byId.get(`node/${n}`); if (child) walk(child); }
    };
    walk(relation);
    // Nodes are part of way geometry but only a tagged node can alter provenance.
    const tagged = [...seen].map(k => byId.get(k)!).filter(e => Object.keys(e.tags ?? {}).some(k => /licen[cs]e/i.test(k)));
    const bad = tagged.filter(e => Object.entries(e.tags ?? {}).some(([k,v]) => /licen[cs]e/i.test(k) && !/^(CC0(?:-1\.0)?|public domain)$/i.test(v)));
    const f = fc.features.find(f => f.id === `relation/${id}`);
    const t = relation.tags ?? {};
    const name = t['name:en'] ?? t.name ?? '';
    const sources = Object.fromEntries(Object.entries(t).filter(([k]) => k.startsWith('source')));
    const entry = { id, name, url: `https://www.openhistoricalmap.org/relation/${id}`, group, tags: t, sources, recursiveMembers: seen.size - 1, licenceTags: tagged.map(e => ({ type: e.type, id: e.id, tags: e.tags })), accepted: bad.length === 0, geometry: f?.geometry?.type ?? null, tainted: f?.properties?.tainted ?? false };
    entries.push(entry);
    if (bad.length) { process.stderr.write(`REJECT ${id}: ${JSON.stringify(bad)}\n`); continue; }
    const expectedTypes = group === 'rivers' ? ['LineString', 'MultiLineString'] : ['Polygon', 'MultiPolygon'];
    if (!f || !expectedTypes.includes(f.geometry?.type)) throw new Error(`No expected geometry: ${id} ${name}`);
    const out = { ...f, properties: { ohm: id, name, start_date: t.start_date ?? null, end_date: t.end_date ?? null, license: 'CC0-1.0', url: entry.url, sources } };
    groupFeatures.push(out); if (group !== 'rivers') exports.push(out);
    process.stdout.write(`${id}\t${name}\t${out.geometry.type}\t${seen.size - 1} members\t${tagged.length} licence tags\n`);
  }
  writeJson(resolve(raw, `ohm-${group}.geojson`), { type: 'FeatureCollection', features: groupFeatures });
  (inventory.groups as any)[group] = { ids, query, raw: `raw/ohm-${group}.json`, geojson: `raw/ohm-${group}.geojson`, responseMetadata: data.osm3s };
}
inventory.relations = entries;
writeJson(resolve(raw, 'ohm-supplements.geojson'), { type: 'FeatureCollection', features: exports });
writeJson(resolve(root, 'ohm-inventory.json'), inventory, true);
