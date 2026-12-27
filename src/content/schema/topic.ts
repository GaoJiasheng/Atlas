import { z } from 'zod';
import { bilingual, isoDate, kebabId, level, theme } from './common';
import { modernInsetConfigSchema } from '../../engines/time-scene/deep-time';
import { TOKEN_NAMES } from '../../theme/theme';
import { geographyOptions } from '../../engines/time-scene/geography-schema';
import { monthlyLayerSchema } from '../../engines/time-scene/lib/climate';
import { sourceId } from './sources';
import { compareTime } from '../../lib/time';

/** The six fixed top-level categories, in display order. */
export const SUBJECTS = [
  'science',
  'math',
  'history',
  'geography',
  'biology',
  'computer',
] as const;
export const subject = z.enum(SUBJECTS);
export type Subject = z.infer<typeof subject>;

export const ENGINES = ['time-scene', 'space-scene', 'simulation', 'math-scene'] as const;
export const engineId = z.enum(ENGINES);
export type EngineId = z.infer<typeof engineId>;

/** Stages each engine knows how to render (docs/03). */
export const ENGINE_STAGES = {
  'time-scene': ['geo', 'diagram'],
  'space-scene': ['model3d', 'layer2d'],
  simulation: ['chart', 'diagram'],
  'math-scene': ['svg'],
} as const satisfies Record<EngineId, readonly string[]>;

/** Bloc names a topic may override; each needs both languages (the site-wide `time.bloc.*` strings are the fallback). */
export const BLOC_LABEL_KEYS = ['axis', 'allied', 'neutral', 'out'] as const;
export const blocLabels = z
  .object({
    axis: bilingual.optional(),
    allied: bilingual.optional(),
    neutral: bilingual.optional(),
    out: bilingual.optional(),
  })
  .strict();
export type BlocLabels = z.output<typeof blocLabels>;

/** `[west, south, east, north]` in degrees: west < east, south < north (no antimeridian crossing). */
export const lngLatBox = z
  .tuple([z.number().min(-180).max(180), z.number().min(-85).max(85), z.number().min(-180).max(180), z.number().min(-85).max(85)])
  .refine(([w, s, e, n]) => w < e && s < n, 'bounds must be [west, south, east, north] with west < east and south < north');
export type LngLatBox = z.output<typeof lngLatBox>;

/**
 * A regional plate (docs/06 "TimeScene" · 区域底图): the stage shows one region
 * only. `bounds` is the plate (land is drawn inside it; outside it the sheet is
 * plain paper, no coastline); `maxBounds` the camera limit (default: `bounds`
 * plus 8 % of its span on each side), so the reader can never pan or zoom out
 * to the rest of the world. `land` names `public/geo/<land>.json` (TopoJSON,
 * one object `<land>` with `kind: land` polygons and `kind: coast` lines, made
 * by `scripts/geo/lib/region-land.ts`); `rivers` names an optional
 * `public/geo/<rivers>.json` of dated river lines (lib/rivers.ts). No world
 * land, no modern borders in this mode.
 */
export const regionBasemap = z
  .object({
    bounds: lngLatBox,
    maxBounds: lngLatBox.optional(),
    land: kebabId,
    rivers: kebabId.optional(),
  })
  .strict()
  .superRefine((r, ctx) => {
    if (!r.maxBounds) return;
    const [w, s, e, n] = r.bounds;
    const [mw, ms, me, mn] = r.maxBounds;
    if (mw > w || ms > s || me < e || mn < n) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['maxBounds'], message: '`maxBounds` must contain `bounds`' });
  });
export type RegionBasemap = z.output<typeof regionBasemap>;

/**
 * TimeScene basemap options (docs/06 "TimeScene" · 底图数据). Either `local`,
 * a high-resolution island land file `public/geo/<local>.json` (TopoJSON with
 * `kind: mask` and `kind: land` geometries, built by
 * `scripts/geo/lib/local-land.ts`) drawn over the Natural Earth layers from
 * zoom 9.4, or `region`, a regional plate instead of the world map (above).
 * `maxZoom` changes the map's zoom ceiling (default 10). `island` (only with
 * `local`, `[west, south, east, north]`) makes it an island topic: on a phone
 * or portrait iPad a camera that shows the whole island at 1920×1080 zooms out
 * until the island fits, and the local land fades in that much lower
 * (lib/hud-framing.ts `islandZoom`).
 */
export const basemapOptions = z
  .object({
    local: kebabId.optional(),
    island: lngLatBox.optional(),
    region: regionBasemap.optional(),
    maxZoom: z.number().min(6).max(16).optional(),
    reconstruction: z.object({ file: kebabId, selection: z.literal('hold-older') }).strict().optional(),
    /** Continuous plate rotation of today's geometry (docs/72 E-CD2): the manifest stem, projection and the layer rows. */
    rotation: z.object({ file: kebabId, projection: z.enum(['globe', 'mercator']), layers: z.array(z.object({ id: kebabId, label: bilingual }).strict()).min(1) }).strict().optional(),
  })
  .strict()
  .refine((b) => [b.local, b.region, b.reconstruction, b.rotation].filter((v) => v !== undefined).length === 1 || (b.local === undefined && b.region === undefined && b.reconstruction === undefined && b.rotation === undefined && b.maxZoom !== undefined), 'basemap needs exactly one of `local`, `region`, `reconstruction` or `rotation`, or only `maxZoom` (a world map with a zoom ceiling, docs/49)')
  .refine((b) => !(b.reconstruction || b.rotation) || b.maxZoom === undefined, 'reconstruction and rotation fix maxZoom at 3.6')
  .refine((b) => !b.island || b.local !== undefined, '`island` needs `local`');
export type BasemapOptions = z.output<typeof basemapOptions>;

/**
 * TimeScene wording a topic may override (entity card, entity leader notes):
 * `joined` ("Joined" / "joined 1941"), `left` ("Left"), `notYet` ("Not yet at
 * war"). A history of states writes `joined: { en: "appears", zh: "出现" }`,
 * `left: { en: "ends", zh: "灭亡" }`.
 */
export const ENTITY_STRING_KEYS = ['joined', 'left', 'notYet'] as const;
export const entityStrings = z
  .object({
    joined: bilingual.optional(),
    left: bilingual.optional(),
    notYet: bilingual.optional(),
  })
  .strict();
export type EntityStrings = z.output<typeof entityStrings>;

/** Opt-in mission vocabulary and story-range participation lines. */
export const timePresentation = z.object({
  mode: z.literal('missions'),
  showArea: z.literal(false),
  eventsLabel: bilingual.refine((text) => text.zh.trim().length > 0, 'Chinese text is required'),
  entityLabel: bilingual.refine((text) => text.zh.trim().length > 0, 'Chinese text is required'),
}).strict();
export type TimePresentation = z.output<typeof timePresentation>;

/** Built-in GeoStage layer ids; topic-defined layers share this namespace. */
export const BUILTIN_TIME_LAYER_IDS = ['base', 'control', 'borders', 'movements', 'battles', 'participation', 'labels', 'sites'] as const;

/** A static TopoJSON overlay whose features carry numeric `[f, u)` dates. */
export const datedLayerDef = z
  .object({
    id: kebabId,
    file: kebabId,
    kind: z.enum(['point', 'line', 'area']),
    holder: kebabId.optional(),
    color: z.string().refine((value) => value.startsWith('token:') && TOKEN_NAMES.some((name) => value === `token:${name}`), 'must reference a known theme token: token:<name>').optional(),
    label: bilingual,
    count: z.boolean().optional(),
    /** The PLATE row totals a numeric property of the visible areas instead of counting them (`a`, km² per piece of new land). */
    sum: z.object({ prop: z.string().regex(/^[a-z]\w*$/i), unit: bilingual, decimals: z.number().int().min(0).max(3).default(1) }).strict().optional(),
    /** The PLATE row's short name (`HDB blocks` / `组屋`); defaults to `label`. */
    countLabel: bilingual.optional(),
    temporal: z.discriminatedUnion('mode', [z.object({ mode: z.literal('dated') }).strict(), z.object({ mode: z.literal('reference'), note: bilingual.refine((value) => !!value.zh.trim(), 'reference note requires non-empty Chinese'), release: z.string().trim().min(1) }).strict()]).optional(),
    recent: z.boolean().optional(),
    catalogue: z.object({ file: kebabId }).strict().optional(),
    encoding: z.object({ radius: z.object({ property: z.literal('mag'), min: z.literal(6), max: z.literal(9.5), px: z.tuple([z.literal(2), z.literal(8)]) }).strict() }).strict().optional(),
    /** Every line is schematic (recorded stops joined by rule): drawn dashed, with a dashed KEY swatch. */
    certainty: z.literal('approximate').optional(),
  })
  .strict()
  .refine((layer) => layer.holder !== undefined || layer.color !== undefined, { path: ['color'], message: 'a dated layer needs `holder` or `color`' })
  .refine((layer) => !layer.encoding || layer.kind === 'point', { path: ['encoding'], message: 'radius encoding requires point geometry' })
  .refine((layer) => layer.temporal?.mode !== 'reference' || layer.recent !== true, { path: ['recent'], message: 'reference layers cannot have recent points' })
  .refine((layer) => layer.sum === undefined || (layer.kind === 'area' && !layer.count && layer.temporal?.mode !== 'reference'), { path: ['sum'], message: '`sum` is for dated area layers and excludes `count`' })
  .refine((layer) => layer.countLabel === undefined || layer.count === true || layer.sum !== undefined, { path: ['countLabel'], message: '`countLabel` needs `count: true` or `sum`' })
  .refine((layer) => layer.certainty === undefined || layer.kind === 'line', { path: ['certainty'], message: '`certainty` is for line layers (areas read it per feature)' });
export type DatedLayerDef = z.output<typeof datedLayerDef>;

export const datedLayers = z.array(datedLayerDef).superRefine((layers, ctx) => {
  const seen = new Set<string>(BUILTIN_TIME_LAYER_IDS);
  layers.forEach((layer, i) => {
    if (seen.has(layer.id)) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [i, 'id'], message: `layer id "${layer.id}" is taken` });
    seen.add(layer.id);
  });
});

/**
 * A figure published year by year (official land area), shown in the PLATE as
 * the last value at or before the playhead. `v` is the value on date `t`.
 */
export const readoutDef = z
  .object({
    id: kebabId,
    label: bilingual,
    unit: bilingual,
    decimals: z.number().int().min(0).max(3).default(1),
    sources: z.array(sourceId).min(1),
    series: z.array(z.object({ t: isoDate, v: z.number().finite() }).strict()).min(1),
  })
  .strict()
  .refine((r) => r.series.every((p, i) => i === 0 || compareTime(r.series[i - 1]!.t, p.t)! < 0), { path: ['series'], message: 'dates must be strictly ascending' });
export type ReadoutDef = z.output<typeof readoutDef>;

/** `src/content/topics/<slug>/topic.yaml` (docs/02). */
export const climatologyPeriod = z.object({
  periodId: kebabId,
  startYear: z.number().int(),
  endYear: z.number().int(),
  initialMonth: z.number().int().min(1).max(12),
  /** Sources for the KEY's display rules (rain bins, arrow scale), shown beside each layer's data sources. */
  keySources: z.array(sourceId).optional(),
}).strict().refine((p) => p.startYear <= p.endYear, { path: ['endYear'], message: 'endYear must be at least startYear' });
export type ClimatologyPeriod = z.output<typeof climatologyPeriod>;

export const topicSchema = z
  .object({
    id: kebabId,
    title: bilingual,
    subtitle: bilingual,
    subject,
    /** Content-planning metadata (school levels the topic targets); never rendered. */
    levels: z.array(level).min(1).optional(),
    /** Planning metadata (e.g. `beyond-syllabus`, `singapore`); never rendered. */
    tags: z.array(kebabId).optional(),
    moe: z.array(z.string().min(1)).default([]),
    /** Index badge: `time`, `space`, `both`, or `lesson` (a guided lesson with practice, MathScene). */
    mode: z.enum(['time', 'space', 'both', 'lesson']),
    engine: engineId,
    stage: z.string().min(1),
    theme: theme.default('paper'),
    /** Optional metadata only; nothing is hidden or gated on it. */
    sensitivity: z.enum(['open', 'guarded']).default('open'),
    status: z.enum(['draft', 'ready', 'published']).default('draft'),
    /** Path relative to the topic directory, e.g. `./cover.jpg`. */
    cover: z.string().min(1).optional(),
    /**
     * Home-page drawing: file stem under `public/illustrations/` (`<stem>.webp` + `<stem>@2x.webp`,
     * made by `scripts/illustrate.ts`). Missing or not yet drawn = a dotted placeholder plate.
     */
    illustration: kebabId.optional(),
    /** Short name for the drawing's leader label in the frontispiece (EN small caps + 中文); defaults to the title. */
    shortTitle: bilingual.optional(),
    /**
     * Shown in the home frontispiece (at most five, published topics with a drawing only).
     * `true`, or a rank: 1 takes the largest slot, then 2, 3 …; plain `true` comes after the ranked ones.
     */
    featured: z.union([z.boolean(), z.number().int().min(1).max(99)]).default(false),
    /**
     * TimeScene: per-topic names of the engine's blocs (legend, entity inspector, leader notes),
     * overriding the site-wide `time.bloc.*` strings. `out` = "no longer at war".
     */
    blocLabels: blocLabels.optional(),
    /** TimeScene: island- / city-scale basemap (`{ local: land-sg, maxZoom: 13 }`) or a regional plate (`{ region: { bounds, land, rivers } }`). */
    basemap: basemapOptions.optional(),
    modernInset: modernInsetConfigSchema.optional(),
    maDigits: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]).optional(),
    /** TimeScene GeoStage: dated GPU overlays from public/geo/<file>.json. */
    datedLayers: datedLayers.optional(),
    /** TimeScene GeoStage: official yearly figures shown in the PLATE beside the playhead's date. */
    readouts: z.array(readoutDef).min(1).refine((rows) => new Set(rows.map((r) => r.id)).size === rows.length, 'readout ids must be unique').optional(),
    temporalMode: z.enum(['chronological', 'climatology', 'geography']).default('chronological'),
    climatology: climatologyPeriod.optional(),
    geography: geographyOptions.optional(),
    monthlyLayers: z.array(monthlyLayerSchema).min(1).optional(),
    /**
     * TimeScene: `entity` colours every control area by its holder (`entities[].color`,
     * `token:holder-1` … `token:holder-8`, assigned by scripts/geo/lib/colour-holders.ts)
     * and lists every holder in the key; `bloc` (default) colours by bloc.
     */
    colorBy: z.enum(['bloc', 'entity']).optional(),
    /**
     * TimeScene: the finest date precision shown (readout, bar labels, inspectors,
     * `t=` written back to the URL). `year` for topics dated to the year (BCE history).
     */
    datePrecision: z.enum(['day', 'month', 'year']).optional(),
    /** TimeScene: wording overrides for the entity card and entity leader notes (`joined`, `left`, `notYet`). */
    strings: entityStrings.optional(),
    timePresentation: timePresentation.optional(),
    /**
     * Title-block disclaimer line (any engine), replacing the site-wide
     * "Educational visualization", e.g. "Generic design study · not a specific
     * brand or model".
     */
    note: bilingual.optional(),
  })
  .strict()
  .superRefine((topic, ctx) => {
    if (topic.timePresentation !== undefined && (topic.engine !== 'time-scene' || topic.stage !== 'geo'))
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['timePresentation'], message: '`timePresentation` requires time-scene with stage: geo' });
    if (topic.timePresentation !== undefined && topic.temporalMode === 'climatology')
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['timePresentation'], message: '`timePresentation` does not apply to climatology topics' });
    if (topic.temporalMode === 'climatology') {
      if (topic.engine !== 'time-scene' || topic.stage !== 'geo') ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['temporalMode'], message: 'climatology requires time-scene with stage: geo' });
      if (!topic.monthlyLayers) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['monthlyLayers'], message: 'at least one monthly layer is required' });
      if (!topic.climatology) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['climatology'], message: 'climatology period is required' });
      if (topic.datedLayers !== undefined) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['datedLayers'], message: 'climatology does not support datedLayers' });
    } else if (topic.temporalMode !== 'geography' && topic.climatology) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['climatology'], message: 'climatology metadata requires temporalMode: climatology' });
    if (topic.temporalMode === 'geography') {
      if (topic.engine !== 'time-scene' || topic.stage !== 'geo') ctx.addIssue({code:'custom',path:['temporalMode'],message:'geography requires time-scene geo'});
      if (!topic.geography) ctx.addIssue({code:'custom',path:['geography'],message:'geography options are required'});
      if (topic.datedLayers) ctx.addIssue({code:'custom',path:['datedLayers'],message:'geography uses undated inline layers'});
      if (topic.geography?.initialContext.kind==='climatology' && (!topic.climatology||!topic.monthlyLayers?.length)) ctx.addIssue({code:'custom',path:['geography','initialContext'],message:'climatology context requires monthly layers and metadata'});
      if (topic.monthlyLayers && !topic.climatology) ctx.addIssue({code:'custom',path:['climatology'],message:'monthly layers require climatology metadata'});
    } else if (topic.geography) ctx.addIssue({code:'custom',path:['geography'],message:'geography options require geography mode'});
    if (topic.monthlyLayers) {
      if (topic.temporalMode !== 'climatology' && topic.temporalMode !== 'geography') ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['monthlyLayers'], message: 'monthlyLayers requires climatology mode' });
      const used = new Set<string>([...BUILTIN_TIME_LAYER_IDS, ...(topic.datedLayers ?? []).map((l) => l.id)]);
      topic.monthlyLayers.forEach((layer, i) => {
        if (used.has(layer.id)) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['monthlyLayers', i, 'id'], message: 'layer id must be unique and cannot collide with built-in layers' });
        used.add(layer.id);
        if (layer.periodId !== topic.climatology?.periodId) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['monthlyLayers', i, 'periodId'], message: 'must match climatology.periodId' });
      });
    }
    if (topic.datedLayers !== undefined && (topic.engine !== 'time-scene' || topic.stage !== 'geo'))
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['datedLayers'], message: '`datedLayers` requires time-scene with stage: geo' });
    if (topic.readouts !== undefined && (topic.engine !== 'time-scene' || topic.stage !== 'geo' || topic.temporalMode !== 'chronological'))
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['readouts'], message: '`readouts` requires a chronological time-scene with stage: geo' });
    if (topic.basemap?.reconstruction && (topic.engine !== 'time-scene' || topic.stage !== 'geo' || topic.datedLayers !== undefined))
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['basemap'], message: 'reconstruction requires time-scene/geo without datedLayers' });
    if (topic.basemap?.rotation && (topic.engine !== 'time-scene' || topic.stage !== 'geo' || topic.datedLayers !== undefined || topic.modernInset !== undefined || topic.maDigits === undefined))
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['basemap'], message: 'rotation requires time-scene/geo with maDigits, without datedLayers or modernInset' });
    if (topic.modernInset && !topic.basemap?.reconstruction)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['modernInset'], message: 'modernInset requires reconstruction' });
    if (topic.maDigits !== undefined && topic.engine !== 'time-scene')
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['maDigits'], message: 'maDigits requires a geological TimeScene' });
    const stages: readonly string[] = ENGINE_STAGES[topic.engine];
    if (!stages.includes(topic.stage)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['stage'],
        message: `engine "${topic.engine}" has no stage "${topic.stage}" (expected ${stages.join(' | ')})`,
      });
    }
  });

export type TopicInput = z.input<typeof topicSchema>;
export type TopicMeta = z.output<typeof topicSchema>;
