/**
 * Deploy staging for the website (scripts/audio/README.md, docs/07): build
 * `dist-pages/` = `dist/` + the recorded narration, and upload that, so
 * `dist/` (which `npx cap sync ios` copies into the iPad app) never holds a
 * single clip.
 *
 *   pnpm build && pnpm tsx scripts/audio/stage.ts && pnpm dlx wrangler@4.148.0 pages deploy dist-pages --project-name atlas --branch main
 *
 * The app's entry page (`/<locale>/play/`, `/play/*.webp`) is left out.
 * Files are hard-linked where the file system allows (copied otherwise).
 * Every topic with a presentation gets `narration/<slug>.json` listing the
 * clips present for its current text (empty lists without an audio folder),
 * so the page never asks for a file that is not there. Fails (exit 1) when
 * the upload would break a Cloudflare Pages limit: 20,000 files per
 * deployment, 25 MiB per file.
 */
import { copyFileSync, existsSync, linkSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { clipPath, indexPath, NARRATION_DIR } from '../../src/lib/narration-clips';
import { AUDIO_DIR, buildManifest, loadTopics, SHARED_DIR, TOPICS_DIR } from './lib';
import { indexes } from './coverage';

export const PAGES_MAX_FILES = 20_000;
export const PAGES_MAX_FILE_BYTES = 25 * 1024 * 1024;

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(name);
  return resolve(i >= 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback);
};
const DIST = arg('--dist', 'dist');
const OUT = arg('--out', 'dist-pages');

function place(from: string, to: string): void {
  mkdirSync(dirname(to), { recursive: true });
  try {
    linkSync(from, to);
  } catch {
    copyFileSync(from, to);
  }
}

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
}

if (!existsSync(join(DIST, 'index.html'))) {
  console.error(`stage: ${DIST} has no build (run pnpm build first)`);
  process.exit(1);
}
if (existsSync(join(DIST, NARRATION_DIR))) {
  console.error(`stage: ${join(DIST, NARRATION_DIR)} exists; narration must never be in dist/ (the iPad app copies it)`);
  process.exit(1);
}

rmSync(OUT, { recursive: true, force: true });
// The iPad app's entry page and its art stay in the app (docs/94): the website keeps its catalogue.
const site = walk(DIST).filter((file) => !/^(?:(?:en|zh)\/)?play\//.test(relative(DIST, file)));
for (const file of site) place(file, join(OUT, relative(DIST, file)));

// Every topic, drafts included (they are built and reachable): their indexes are simply empty until clips exist.
const topics = loadTopics(TOPICS_DIR, SHARED_DIR);
const manifest = buildManifest(topics);
const published = new Set(topics.filter((t) => t.meta.status === 'published').map((t) => t.slug));
const present = new Set(manifest.clips.filter((c) => existsSync(join(AUDIO_DIR, c.file))).map((c) => c.file));
const tooBig: string[] = [];
let bytes = 0;
for (const file of [...present]) {
  const from = join(AUDIO_DIR, file);
  const size = statSync(from).size;
  if (size > PAGES_MAX_FILE_BYTES) {
    tooBig.push(`${file} (${(size / 1024 / 1024).toFixed(1)} MiB)`);
    present.delete(file);
    continue;
  }
  bytes += size;
  place(from, join(OUT, file));
}
const index = indexes(manifest, present);
for (const [topic, value] of index) {
  const path = join(OUT, indexPath(topic));
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(value));
}

const total = site.length + present.size + index.size;
console.log(`stage: ${OUT}`);
console.log(`  site ${site.length} file(s) + narration ${present.size} clip(s) (${(bytes / 1024 / 1024).toFixed(1)} MiB) + ${index.size} index(es) = ${total} / ${PAGES_MAX_FILES.toLocaleString('en')} files`);
if (!existsSync(AUDIO_DIR)) console.log(`  no audio folder at ${AUDIO_DIR}: indexes are empty, every beat is spoken by the device`);
// Published beats whose current text has no clip (a caption edited since the last generation): the device voice reads
// them. Never a failure, but listed so the clips get made.
const unrecorded = existsSync(AUDIO_DIR) ? manifest.entries.filter((e) => published.has(e.topic) && !present.has(clipPath(e.locale, e.hash))) : [];
if (unrecorded.length) {
  console.log(`  ${unrecorded.length} published part(s) have no clip and are read by the device voice:`);
  for (const e of unrecorded.slice(0, 20)) console.log(`    ${e.key}`);
  if (unrecorded.length > 20) console.log(`    … and ${unrecorded.length - 20} more (pnpm tsx scripts/audio/check.ts)`);
  console.log('  to record them: pnpm tsx scripts/audio/extract.ts, then scripts/audio/generate_voice.py (scripts/audio/README.md), then deploy again');
}
if (tooBig.length) console.error(`  over the 25 MiB per-file limit, left out: ${tooBig.join(', ')}`);
if (total > PAGES_MAX_FILES) {
  console.error(
    `  over the Cloudflare Pages limit of ${PAGES_MAX_FILES} files per deployment: serve the clips from an R2 bucket on a custom subdomain instead (docs/02 exception, scripts/audio/README.md)`,
  );
  process.exit(1);
}
if (tooBig.length) process.exit(1);
