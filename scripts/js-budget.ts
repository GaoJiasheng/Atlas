/** Measure built topic code, including the selected engine and its static import closure.
 * Run: pnpm tsx scripts/js-budget.ts [--dist dist] [--check] [topic ...]
 * KB means 1024 bytes. Each emitted file is gzipped separately (HTTP transfer size).
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import type { TopicMeta } from '../src/content/schema/topic';
import { glossaryCardModule, topicGlossary } from '../src/engines/core/reader-data';
import { firstFrameModules } from '../src/engines/space-scene/first-frame';
import { firstFrameModules as timeFirstFrameModules, timeView } from '../src/engines/time-scene/first-frame';

// space-scene is a ratchet (docs/02 target 300 KB): lowered as the 3D stage is split further, never raised.
// 2026-11-12: everything a plain visit loads is counted, including the glossary card and its rich-text renderer that
// the host fetches once the view is idle (about 9 KB; uncounted before). SpaceScene then peaks at 474.43 KB
// (sample-space; real topics ≤ 465.93) and TimeScene at 449.05 KB, with no code added to TimeScene: about 3 KB
// is left above each peak. The 400 KB SpaceScene goal remains open.
// 2026-12-28: a glossary without `{…}` tokens no longer brings the lessons' typesetter (-6.5 KB for every 3D and map
// topic with one), and TimeScene fetches its dated layers, catalogues and rivers only for topics that have them and its
// detail cards on the reader's first press. Map topics were 451.71 and are now 439.3-444.61; a rotation map is now
// counted with its own map code, not the historical one. SpaceScene peaks at 469.90 (sample-space).
export const BUDGET_KB: Readonly<Record<string, number>> = { 'space-scene': 473, 'math-scene': 300, 'time-scene': 447, simulation: 300 };
export interface Chunk { imports: string[]; dynamicImports: string[]; modules: string[] }
export interface BudgetResult { topic: string; locale?: string; engine: string; gzipKB: number; budgetKB: number; files: string[] }

export function staticClosure(roots: readonly string[], graph: Readonly<Record<string, Pick<Chunk, 'imports'>>>): string[] {
  const seen = new Set<string>();
  function visit(id: string) {
    if (seen.has(id)) return;
    const chunk = graph[id];
    if (!chunk) throw new Error(`Missing JS chunk: ${id}`);
    seen.add(id);
    chunk.imports.forEach(visit);
  }
  roots.forEach(visit);
  return [...seen].sort();
}

export function assertBudgets(results: readonly BudgetResult[]) {
  const over = results.filter((r) => !Number.isFinite(r.gzipKB) || r.gzipKB > r.budgetKB);
  if (over.length) throw new Error(over.map((r) => `${r.topic}${r.locale ? `/${r.locale}` : ''}: ${r.gzipKB.toFixed(2)} KB gz > ${r.budgetKB} KB (${r.engine})`).join('\n'));
}

const decode = (s: string) => s.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');
/** An island's serialised props (Astro writes `[0, value]` for plain values and objects, `[1, items]` for arrays). */
function revive(cell: [number, unknown]): unknown {
  const [type, value] = cell;
  if (type === 1) return (value as [number, unknown][]).map(revive);
  return value && typeof value === 'object' ? reviveProps(value as Record<string, [number, unknown]>) : value;
}
const reviveProps = (props: Record<string, [number, unknown]>) => Object.fromEntries(Object.entries(props).map(([key, cell]) => [key, revive(cell)]));
/** The topic page's own SceneHost props: what the browser selects modules from. */
export function pageProps(html: string): { topic: TopicMeta; chapters: { state?: { beats?: { figure?: unknown }[] } }[] } {
  for (const [, props] of html.matchAll(/<astro-island\b[^>]*?\sprops="([^"]*)"/g)) {
    const parsed = JSON.parse(decode(props!)) as Record<string, [number, unknown]>;
    if (parsed.topic && parsed.chapters) return reviveProps(parsed) as ReturnType<typeof pageProps>;
  }
  throw new Error('No topic island on the page');
}

function asset(url: string): string {
  const at = url.indexOf('_astro/');
  if (at < 0) throw new Error(`Expected local built JS: ${url}`);
  return url.slice(at).split(/[?#]/)[0]!;
}

/** `firstVisit`: only what a plain visit to the page loads (no glossary card, no deep-link-only parts): the build preloads these. */
export function measureBudgets(dist = 'dist', topics?: readonly string[], { firstVisit = false } = {}): BudgetResult[] {
  const root = resolve(dist);
  if (!existsSync(resolve(root, 'en/topics'))) throw new Error(`Build first: ${root}/en/topics is missing`);
  const graph: Record<string, Chunk> = {};
  const code = new Map<string, string>();
  const engineEntries = new Map<string, string>();
  // The client graph records original module ownership so conditional lazy roots can be
  // counted without relying on hashed filenames. Older builds can still be measured.
  const manifest = resolve(root, '_astro/js-budget-graph.json');
  if (existsSync(manifest)) Object.assign(graph, JSON.parse(readFileSync(manifest, 'utf8')));
  for (const name of readdirSync(resolve(root, '_astro')).filter((n) => n.endsWith('.js'))) {
    const id = `_astro/${name}`;
    const source = readFileSync(resolve(root, id), 'utf8');
    code.set(id, source);
    const ast = ts.createSourceFile(id, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const imports: string[] = [], dynamicImports: string[] = [];
    const local = (s: string) => relative(root, resolve(root, dirname(id), s)).replaceAll('\\', '/');
    function walk(node: ts.Node) {
      if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) imports.push(local(node.moduleSpecifier.text));
      if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) dynamicImports.push(local(node.arguments[0].text));
      if (ts.isObjectLiteralExpression(node)) {
        const props = node.properties.filter(ts.isPropertyAssignment);
        const engine = props.find((p) => p.name.getText(ast) === 'id');
        const load = props.find((p) => p.name.getText(ast) === 'load');
        if (engine && ts.isStringLiteral(engine.initializer) && load) {
          const match = load.initializer.getText(ast).match(/import\(["']([^"']+)["']\)/);
          if (match) engineEntries.set(engine.initializer.text, local(match[1]!));
        }
      }
      ts.forEachChild(node, walk);
    }
    walk(ast);
    // Astro removes CSS-only JS stubs after Rollup emits the graph. The actual
    // output imports are authoritative; module ownership comes from the graph.
    graph[id] = { imports, dynamicImports, modules: graph[id]?.modules ?? [] };
  }
  const moduleChunk = (suffix: string) => Object.entries(graph).find(([, c]) => c.modules.some((m) => m.endsWith(`/src/engines/${suffix}`)))?.[0];
  const gz = new Map([...code].map(([id, source]) => [id, gzipSync(source).length]));
  const slugs = topics?.length ? [...topics] : readdirSync(resolve(root, 'en/topics')).sort();
  return slugs.flatMap((topic) => ['en', 'zh'].map(locale => {
    const html = readFileSync(resolve(root, `${locale}/topics/${topic}/index.html`), 'utf8');
    const engine = html.match(/data-engine="([^"]+)"/)?.[1];
    if (!engine || !(engine in BUDGET_KB)) throw new Error(`Missing engine for ${topic}`);
    const roots = new Set<string>();
    // Existing plates show bilingual captions: both locales are first-frame dependencies.
    const wordGroup = engine === 'space-scene' ? 'space' : engine === 'time-scene' ? 'time' : engine === 'math-scene' ? 'math' : null;
    for (const wordsLocale of ['en', 'zh']) {
      for (const suffix of [`/src/i18n/ui.${wordsLocale}.json`, ...(wordGroup ? [`/src/i18n/ui.${wordsLocale}.json?${wordGroup}`] : [])]) {
        const words = Object.entries(graph).find(([, chunk]) => chunk.modules.some(m => m.endsWith(suffix)))?.[0];
        if (words) roots.add(words);
      }
    }
    for (const match of html.matchAll(/(?:component-url|renderer-url|src)="([^"]+\.js(?:\?[^"]*)?)"/g)) roots.add(asset(decode(match[1]!)));
    for (const match of html.matchAll(/<link\b[^>]*rel="modulepreload"[^>]*href="([^"]+)"[^>]*>/g)) roots.add(asset(decode(match[1]!)));
    // Inline module scripts may have static imports too (e.g. service-worker registration).
    for (const match of html.matchAll(/<script\b[^>]*type="module"[^>]*>([\s\S]*?)<\/script>/g)) {
      for (const imp of match[1]!.matchAll(/(?:from\s*|import\s*)["']([^"']+\.js)["']/g)) roots.add(asset(imp[1]!));
    }
    const data = JSON.parse(readFileSync(resolve(root, `topics/${topic}/data.json`), 'utf8'));
    const descriptor = moduleChunk(`${engine}/index.ts`);
    if (descriptor) roots.add(descriptor);
    let entry = moduleChunk(`${engine}/View.tsx`) ?? engineEntries.get(engine);
    const time = engine === 'time-scene' ? pageProps(html) : null;
    if (time) entry = moduleChunk(`time-scene/${timeView(time.topic)}`);
    if (!entry) throw new Error(`Missing built engine entry: ${engine}`);
    roots.add(entry);
    if (engine === 'space-scene') {
      const stage = moduleChunk('space-scene/stages/model3d/Model3DStage.tsx') ?? Object.keys(graph).find((id) => id.startsWith('_astro/Model3DStage.'));
      if (!stage) throw new Error('Missing Model3DStage');
      roots.add(stage);
    }
    if (time) {
      for (const path of timeFirstFrameModules(time.topic, { figure: !!time.chapters[0]?.state?.beats?.[0]?.figure })) {
        // Never skipped: a lazy part the topic selects and this script cannot find would go uncounted.
        const id = moduleChunk(`time-scene/${path}`);
        if (!id) throw new Error(`Missing built module time-scene/${path} for ${topic}`);
        roots.add(id);
      }
    }
    // Selected conditional feature roots are added below; never count unrelated dynamic imports.
    // The host fetches the glossary card (and its rich-text renderer) on its own once the view has mounted.
    const loads = [...firstScreenModules(engine, data, html, !firstVisit), ...(!firstVisit && topicGlossary(data).length ? [glossaryCardModule(topicGlossary(data))] : [])];
    for (const suffix of loads) {
      const id = moduleChunk(suffix);
      if (id) roots.add(id); // In an older/eager build it is already in the entry closure.
    }
    const files = staticClosure([...roots], graph);
    return { topic, locale, engine, gzipKB: files.reduce((sum, id) => {
      const bytes = gz.get(id);
      if (bytes === undefined) throw new Error(`Missing built JS: ${id}`);
      return sum + bytes;
    }, 0) / 1024, budgetKB: BUDGET_KB[engine]!, files };
  }));
}

function firstScreenModules(engine: string, data: any, html = '', deepLinks = true): string[] {
  const modules: string[] = [];
  const add = (path: string) => modules.push(`${engine}/${path}`);
  if (engine === 'space-scene') {
    const file = data.parts, sim = file.sim;
    // Data-selected modules of a plain visit (space-scene/first-frame.ts; the page preloads them).
    for (const path of firstFrameModules(data)) add(path);
    if (deepLinks) {
      // Fetched when the try-it card or a linked chapter shows them: counted as first-frame for a deep link.
      if (sim?.airfoil) { add('explorer/AirfoilPlot.tsx'); add('explorer/AirfoilPressure.tsx'); }
      if (sim && /&quot;curve&quot;:\[0,\{&quot;x&quot;/.test(html)) add('explorer/TryCurve.tsx');
      if (sim && /&quot;(?:predict|record)&quot;:\[0,/.test(html)) add('explorer/TryRecord.tsx');
      // GLTF body helpers follow the glb (a skinned body part) and the topic's exercises.
      if (file.rig && file.parts.some((p: any) => p.context && p.mesh && !p.twinOf)) for (const name of ['Mannequin', 'WireBody', 'Hands']) add(`stages/model3d/${name}.tsx`);
      if (file.rig && data.training) for (const name of ['Mannequin', 'WireBody', 'Hands', 'Equipment']) add(`stages/model3d/${name}.tsx`);
    }
  } else if (engine === 'math-scene') {
    const step = data.lesson?.steps[0], first = step?.beats[0];
    // `grid` is in the stage itself; every other drawing is fetched on its own.
    const moduleOf = (kind: string, model?: any) => ({ bar: 'BarModel', circle: 'CircleModel', numberline: model?.scale === 'whole' ? 'WholeLine' : model?.scale === 'decimal' ? 'DecimalLine' : 'NumberLine', wall: 'Rows', barmodel: 'BarModelDiagram', array: 'ArrayModel', blocks: model?.look || model?.sum || model?.rows ? 'PlaceMat' : 'BlocksModel', 'decimal-grid': 'DecimalGrid', 'place-value': 'PlaceValueChart', money: 'MoneyModel', instrument: 'Instrument', clock: 'ClockModel', timeline: 'Timeline', net: 'NetModel', chart: 'ChartModel', angle: 'AngleModel', cubes: 'CubesModel', amounts: 'AmountsModel', grid: 'GridModel' } as Record<string, string>)[kind];
    // A second model under the first is on the same first frame.
    for (const model of first ? [first.model, first.under].filter(Boolean) : [undefined]) {
      const kind = model?.kind ?? step?.views?.[0] ?? 'bar', name = moduleOf(kind, model);
      if (!name) throw new Error(`No module known for the lesson drawing "${kind}": add it here, or it goes uncounted`);
      add(`stage/${name}.tsx`);
    }
  }
  return modules;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const distAt = args.indexOf('--dist');
  const dist = distAt < 0 ? 'dist' : args.splice(distAt, 2)[1]!;
  const check = args.includes('--check');
  const topics = args.filter((arg) => arg !== '--check');
  const results = measureBudgets(dist, topics);
  for (const r of results) console.log(`${`${r.topic}/${r.locale}`.padEnd(34)} ${r.engine.padEnd(12)} ${r.gzipKB.toFixed(2).padStart(7)} KB gz / ${r.budgetKB} KB${r.gzipKB > r.budgetKB ? ' OVER' : ''}`);
  if (check) assertBudgets(results);
}
