/**
 * The volume rules (docs/81 §3.1–3.4), shared by `pnpm validate` and
 * `check-pool`: cubes stand on the ground or on another cube, water stays
 * inside its tank, a drawing on dot paper has room; a solid that is asked for
 * can be built on its plan, a drawing to finish fits its paper; the number
 * asked is the one the solid or the tank gives; three edges share one unit
 * and cm³ is never turned into m³ (docs/81 D8); the products written in a
 * beat's sentence are right; the step's limits.
 */
import type { Beat, CubesModelSpec, CubesSpec, StepLimits, Task } from './schema';
import { cellsOf, cubeCount, dotAt, floating, ISO_EDGES, layerCount, visibleEdges, volumeOf, waterDepth } from './lib/cubes';
import { answerAmount, buildSolution, edgeSegs, missingEdges, volContextOf } from './lib/cube-tasks';
import { inputSpecOf } from './lib/state';
import { cubeItems, isCubesModel } from './lib/volume-kind';
import { parseMeasure } from './lib/value';

const oneDecimal = (n: number) => Math.abs(n * 10 - Math.round(n * 10)) < 1e-9;

export function cubesSpecIssues(s: CubesSpec, limits?: StepLimits): string[] {
  const out: string[] = [];
  const shapes = [s.size, s.cells, s.flat, s.tank].filter(Boolean).length;
  if (shapes !== 1) return [`a cubes drawing needs one of size, cells, flat or tank (found ${shapes})`];
  if (s.cells) {
    if (new Set(s.cells.map(String)).size !== s.cells.length) out.push('a cube is listed twice');
    for (const c of floating(s.cells)) out.push(`cube [${c}] stands on nothing`);
  }
  if (s.size) {
    const [least, most] = [Math.min(...s.size), Math.max(...s.size)];
    if (most > 20) out.push(`an edge of ${most} (a cuboid is drawn up to 20)`);
    if (most / least > 10) out.push(`the longest edge is ${most / least} times the shortest (at most 10)`);
    if (s.layers && s.layers > s.size[2]) out.push(`${s.layers} layers of a cuboid ${s.size[2]} high`);
  }
  const cells = cellsOf(s);
  for (const key of Object.keys(s.tone ?? {})) {
    if (key.startsWith('[') && !cells?.some((c) => `[${c.join(',')}]` === key)) out.push(`tone ${key}: no such cube`);
    const layer = /^layer-(\d+)$/.exec(key);
    if (layer && Number(layer[1]) > layerCount(s)) out.push(`tone ${key}: the solid has ${layerCount(s)} layers`);
  }
  if (s.tank) {
    const w = waterDepth(s);
    if (w !== null && w > s.tank.size[2]) out.push(`the water is ${w} deep in a tank ${s.tank.size[2]} high`);
    if (w !== null && !oneDecimal(w)) out.push(`the water is ${w} deep (a whole number or one decimal place)`);
    if ((s.tank.empty || s.tank.full) && !w) out.push('empty and full need water in the tank');
    if (Math.max(...s.tank.size) / Math.min(...s.tank.size) > 10) out.push('the longest edge of the tank is over 10 times the shortest');
  }
  if (s.paper) {
    if (!s.size) out.push('isometric paper draws a cuboid (size)');
    else if (Math.max(...s.size) > 6) out.push('a cuboid on isometric paper has edges of at most 6');
  } else if (s.edges || s.hidden || s.count) out.push('edges, hidden and count are for a cuboid on isometric paper');
  if (s.ruler && !(s.unit === 'm' && cubeCount(s) === 1)) out.push('the desk-height line stands beside a cube of 1 m');
  if (s.dims && s.cells && s.cells.length > 1) out.push('dims are for a cuboid, a tank, a sheet or one cube');
  const n = s.seams === false ? null : cubeCount(s);
  if (n && limits?.maxCubes && n > limits.maxCubes && !s.dims) out.push(`${n} cubes to count (limit ${limits.maxCubes})`);
  return out;
}

export function cubesModelIssues(m: CubesModelSpec, limits?: StepLimits): string[] {
  const own = [m.size, m.cells, m.flat, m.tank].some(Boolean);
  if ((m.pair || m.set) && own) return ['pair and set hold the drawings: nothing beside them'];
  if (m.pair && m.set) return ['pair or set, not both'];
  return cubeItems(m).flatMap((s) => cubesSpecIssues(s, limits));
}

const PRODUCT = /(\d+(?:\.\d+)?(?: × \d+(?:\.\d+)?)+) = (?:\{u:([^}]+)\}|(\d+(?:\.\d+)?))/g;

/** `4 × 3 × 3 = {u:36 cm3}`: is every product written right? */
export function productIssues(text: string): string[] {
  return [...text.matchAll(PRODUCT)].flatMap((m) => {
    const want = m[1]!.split(' × ').reduce((p, x) => p * Number(x), 1);
    const got = m[2] ? (parseMeasure(m[2])?.value.units ?? NaN) / 1e6 : Number(m[3]);
    return Math.abs(want - got) < 1e-6 ? [] : [`${m[0]}: the product is ${want}`];
  });
}

export function volumeBeatIssues(beat: Beat): string[] {
  const m = beat.model;
  if (!isCubesModel(m)) return [];
  const out = cubesModelIssues(m);
  if (beat.under) out.push('a cubes beat has no model under it (side by side: pair or set)');
  for (const text of [beat.equation ?? '', beat.words?.en ?? '', beat.words?.zh ?? '', beat.caption.en, beat.caption.zh ?? '']) out.push(...productIssues(text));
  // The last volume of the sentence is the one drawn.
  const single = !m.pair && !m.set ? cubeItems(m)[0]! : null;
  const said = beat.equation ? /\{u:(\d+) cm3\}/.exec(beat.equation) : null;
  if (single && said) {
    const w = waterDepth(single);
    const size = single.tank?.size;
    const drawn = size ? [size[0] * size[1] * (w ?? 0), size[0] * size[1] * (size[2] - (w ?? 0)), volumeOf(size)] : [cubeCount(single) ?? 0];
    if (!drawn.some((v) => Math.abs(v - Number(said[1])) < 1e-6)) out.push(`the sentence says ${said[1]} cm³, the drawing holds ${drawn.join(' or ')}`);
  }
  return out;
}

export function volumeTaskIssues(task: Task, limits?: StepLimits): string[] {
  const out: string[] = [];
  const models = [task.model, ...(task.kind === 'choose' ? task.options.flatMap((o) => (o.model ? [o.model] : [])) : [])];
  for (const m of models) {
    if (isCubesModel(m)) out.push(...cubesModelIssues(m, limits));
    else out.push(`a volume task draws cubes, not a ${m.kind}`);
  }
  if (task.kind === 'build-cubes') {
    const t = task.target;
    if (!Object.values(t).some((v) => v !== undefined)) out.push('the target is empty');
    if (!buildSolution(task)) out.push(`no solid on the ${task.base[0]} × ${task.base[1]} plan, at most ${task.maxHeight} high, meets the target`);
    if (t.count && limits?.maxCubes && t.count > limits.maxCubes) out.push(`${t.count} cubes to stack (limit ${limits.maxCubes})`);
    if (task.start && (task.start.length !== task.base[1] || task.start.some((r) => r.length !== task.base[0]))) out.push('start gives one height for each square of the plan, a row at a time from the front');
    return out;
  }
  if (task.kind === 'draw-iso') {
    const [cols, rows] = task.paper;
    if (new Set(task.given).size !== task.given.length) out.push('an edge is given twice');
    for (const e of ISO_EDGES)
      for (const p of visibleEdges(task.solid)[e]) {
        const [c, r] = dotAt(p, task.solid, task.at);
        if (c < 0 || c >= cols || r < 0 || r >= rows) out.push(`edge ${e} runs off the ${cols} × ${rows} dots`);
      }
    if (edgeSegs(task, missingEdges(task)).length === 0) out.push('no edge is left to draw');
    return out;
  }
  const spec = inputSpecOf(task);
  if (!spec) return task.kind === 'choose' ? out : [...out, `${task.kind} is not a volume check`];
  if (!spec.vol) return [...out, 'a number about cubes needs vol: what is asked'];
  const { ask } = spec.vol;
  const ctx = volContextOf(task, spec);
  const got = answerAmount(spec);
  if (!ctx) return [...out, `vol asks for the ${ask}, but the task gives no ${ask === 'convert' ? 'amount to convert (from)' : 'solid or water to work it out from'}`];
  if (got === null) return [...out, 'the answer is a whole number, a measure, a decimal or ℓ and ml'];
  if (Math.abs(got - ctx.want) > 1e-6) out.push(`the answer is ${got}, the ${ask} is ${ctx.want}`);
  const unit = spec.unit;
  if (ask === 'count' && unit) out.push('a number of cubes has no unit');
  if (ask !== 'count' && ask !== 'convert' && spec.form === 'whole' && !unit) out.push('say the unit after the box (unit), or let the child choose it (form measure)');
  const drawn = task.model.kind === 'cubes' ? cubeItems(task.model)[0]?.unit : undefined;
  if (drawn === 'm' && unit && unit !== 'm3') out.push('edges in m give m³: nothing is converted (docs/81 D8)');
  if (drawn === 'cm' && unit === 'm3') out.push('edges in cm give cm³: nothing is converted (docs/81 D8)');
  if (ask === 'fill' && ctx.size && ctx.water !== null && ctx.water * 2 === ctx.size[2]) out.push('the tank is half full: the empty part equals the water, so the mix-up cannot be told');
  if (limits?.maxVolume && ctx.want > limits.maxVolume) out.push(`${ctx.want} (limit ${limits.maxVolume})`);
  return out;
}

/** A practice question counts by what it asks (docs/81 §2.3: count, build, draw, choose, work out, convert, water). */
export function volWay(task: Task): string {
  const v = inputSpecOf(task)?.vol;
  return v ? `volume-${v.ask}` : task.kind;
}
