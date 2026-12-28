/**
 * After a deploy: every script and style of the staged build must come back from the live site as itself.
 * An edge that does not have a new file yet answers 404 for a few seconds, so what is missing is asked again for up
 * to two minutes. A page of HTML in place of a script is a wrong answer in the cache and will not go away: change
 * SCRIPT_NAMES in astro.config.mjs and deploy again (docs/07).
 *
 *   pnpm tsx scripts/check-live.ts [--dist dist-pages] [--site https://atlas.gavin.pub]
 */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback;
};
const site = arg('--site', 'https://atlas.gavin.pub');
const files = readdirSync(join(arg('--dist', 'dist-pages'), '_astro')).filter((f) => /\.(?:js|css)$/.test(f));

/** Module scripts are asked for with an Origin, preloads and styles without: the edge may keep the two apart. */
async function answer(file: string): Promise<'ok' | 'missing' | 'html'> {
  for (const headers of [{ Origin: site }, {}] as Record<string, string>[]) {
    const res = await fetch(`${site}/_astro/${file}`, { method: 'HEAD', headers }).catch(() => null);
    if (!res?.ok) return 'missing';
    if (res.headers.get('content-type')?.includes('html')) return 'html';
  }
  return 'ok';
}

let left = files;
const html: string[] = [];
for (const end = Date.now() + 120_000; left.length; await new Promise((r) => setTimeout(r, 5000))) {
  const missing: string[] = [];
  for (let i = 0; i < left.length; i += 12) {
    const part = left.slice(i, i + 12);
    (await Promise.all(part.map(answer))).forEach((a, k) => a !== 'ok' && (a === 'html' ? html : missing).push(part[k]!));
  }
  left = missing;
  if (!left.length || Date.now() > end) break;
}
console.log(`check-live: ${files.length} scripts and styles, ${html.length} cached wrongly, ${left.length} missing`);
for (const f of [...html, ...left]) console.error(`  ${f}`);
if (html.length || left.length) process.exit(1);
