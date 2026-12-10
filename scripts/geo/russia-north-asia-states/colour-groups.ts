/**
 * Holder colours with two shared-colour groups (docs/92 decisions 5 and 10, §8 G2):
 * - the Soviet Union, the RSFSR and every union republic share one colour, so
 *   the 1940–1991 maps read as one state with internal borders;
 * - `russia-occupied-ukraine` shares the colour of `russia`.
 * The groups are merged into one node each, the merged graph is coloured with
 * the engine's DSatur (lib/holders.ts, as colour-holders.ts does), and every
 * member gets its group's token. Neighbours outside a group never share its
 * colour; inside a group they do on purpose (`pnpm validate` warns, which the
 * spec accepts).
 *
 *   pnpm tsx scripts/geo/russia-north-asia-states/colour-groups.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { controlFile, entitiesFile } from '../../../src/engines/time-scene/schema';
import { assignHolderColours, holderAdjacency, holderToken } from '../../../src/engines/time-scene/lib/holders';

const DATA = 'src/content/topics/russia-north-asia-states/data';
const raw = JSON.parse(readFileSync(`${DATA}/entities.json`, 'utf8')) as Record<string, unknown>[];
const entities = entitiesFile.parse(raw);
const control = controlFile.parse(JSON.parse(readFileSync(`${DATA}/control.json`, 'utf8')));
const SOVIET = new Set(['soviet-union', 'rsfsr', ...entities.map((e) => e.id).filter((id) => id.endsWith('-ssr') || id === 'transcaucasian-sfsr')]);
const group = (id: string) => (SOVIET.has(id) ? 'group-soviet' : id === 'russia-occupied-ukraine' || id === 'russia' ? 'group-russia' : id);

const adj = holderAdjacency(control);
const merged = new Map<string, Set<string>>();
for (const [a, set] of adj) {
  const ga = group(a);
  if (!merged.has(ga)) merged.set(ga, new Set());
  for (const b of set) {
    const gb = group(b);
    if (gb === ga) continue;
    merged.get(ga)!.add(gb);
    if (!merged.has(gb)) merged.set(gb, new Set());
    merged.get(gb)!.add(ga);
  }
}
const { colours, conflicts } = assignHolderColours(merged);
if (conflicts.length) throw new Error(`more than eight colours needed: ${conflicts.map((p) => p.join(' / ')).join('; ')}`);
let n = 0;
const out = raw.map((e) => {
  const c = colours.get(group(String(e.id)));
  if (c === undefined) return e;
  n++;
  return { ...e, color: holderToken(c) };
});
writeFileSync(`${DATA}/entities.json`, `${JSON.stringify(out, null, 2)}\n`);
console.log(`${merged.size} colour nodes (${adj.size} holders); wrote ${n} colours; soviet group ${holderToken(colours.get('group-soviet') ?? 0)}, russia group ${holderToken(colours.get('group-russia') ?? 0)}`);
