/** Re-register the original PD USMA raster, independently of all donor caches.
 * Exact WW2 G23 recipe; shared fit/classification/vectorisation implementations.
 * pnpm tsx scripts/geo/southeast-asia-states/build-pd-china.ts
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import type { Feature, Position } from 'geojson';
import { candidates, evaluate } from '../lib/fit';
import { mapshaper, multiPolygonFeature, readJson, toFc, writeJson } from '../lib/common';
import type { Sources } from '../lib/manifest';
import { absorbSmall, classify, fillUnknown, majority, readImage, vectorise } from '../lib/raster';

const dir = 'scripts/geo/southeast-asia-states/';
const fragment = readJson<Sources>(dir + 'pd-china-1940-fragment.json');
const src = fragment.raster!['pd-china-1940']!;
const ds = fragment.datasets[src.dataset]!;
const imageFile = dir + 'raw/' + ds.file;
if (!existsSync(imageFile)) execFileSync('curl', ['--fail', '--location', '--retry', '2', '--max-time', '120', ds.url!, '--output', imageFile], { stdio: 'inherit' });
const img = await readImage(imageFile);
const tried = candidates(src.projection, src.controlPoints).map(c => evaluate(c.proj, c.kind, src.controlPoints));
const key = (x: typeof tried[number]) => Number.isFinite(x.report.looRmsKm) ? x.report.looRmsKm : x.report.rmsKm;
tried.sort((a, b) => key(a) - key(b));
const { model, report } = tried[0]!;
if (report.maxKm > src.maxResidualKm) throw new Error(`USMA China residual ${report.maxKm} exceeds ${src.maxResidualKm} km`);
const { grid, names } = classify(img, src.palette, src.tolerance, src.exclude);
fillUnknown(grid, img.width, img.height);
const classes = majority(grid, img.width, img.height, names.length);
const min = src.minRegionPx ?? 12;
absorbSmall(classes, img.width, img.height, k => typeof min === 'number' ? min : (min[names[k] ?? ''] ?? min.default ?? 12));
const step = Math.max(img.width, img.height) / 300;
function toGeo(ring: Position[]): Position[] {
  const out: Position[] = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i]!;
    out.push(a);
    const b = ring[i + 1];
    if (!b) continue;
    const count = Math.floor(Math.hypot(b[0]! - a[0]!, b[1]! - a[1]!) / step);
    for (let k = 1; k <= count; k++) out.push([a[0]! + (b[0]! - a[0]!) * k / (count + 1), a[1]! + (b[1]! - a[1]!) * k / (count + 1)]);
  }
  return out.map(([u = 0, v = 0]) => model.toLngLat(u, v).map(x => Math.round(x * 1e5) / 1e5));
}
const features: Feature[] = [];
for (const cls of ['occupied', '_sea']) {
  const selected = new Int16Array(classes.length).fill(-1);
  const classIndex = names.indexOf(cls);
  if (classIndex < 0) throw new Error('Missing palette class ' + cls);
  for (let p = 0; p < classes.length; p++) if (classes[p] === classIndex) selected[p] = 0;
  const polygons = await vectorise(selected, img.width, img.height, 0);
  const geo = toFc([multiPolygonFeature(polygons.map(p => p.map(toGeo)), { class: cls })]);
  const clean = await mapshaper('-i in.json -clean', { in: geo });
  features.push(...clean.features.map(f => ({ ...f, properties: { class: cls } })));
}
writeJson(dir + 'raw/pd-china-1940.geojson', toFc(features));
writeJson(dir + 'work/raster-pd-china-1940-fit.json', report, true);
const imageBytes = readFileSync(imageFile);
writeJson(dir + 'raw/pd-china-1940-audit.json', {
  source: ds, inputBytes: imageBytes.length, sha256: createHash('sha256').update(imageBytes).digest('hex'),
  registration: report, originalRasterDimensions: [img.width, img.height],
  method: 'Original USMA JPG palette trace; independently regenerated using shared pipeline functions; no donor work files or BY-SA vector derivatives.',
  historicalLimit: '1940 map retained as approximate on 1942-05-20, following WW2 G23 convention. Does not resolve intervening campaigns or local resistance.',
}, true);
console.log(`USMA China: ${report.points.length} points; ${report.model}; RMS ${report.rmsKm.toFixed(1)} km, max ${report.maxKm.toFixed(1)} km; LOO ${report.looRmsKm.toFixed(1)}/${report.looMaxKm.toFixed(1)} km.`);
