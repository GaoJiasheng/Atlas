/**
 * TimeScene data schemas (docs/03 §A).
 *
 * GeoStage topics ship four files in `data/`:
 *   entities.json   participants (who)
 *   control.json    control-area keyframes (where, over time)
 *   movements.json  campaign / route arrows
 *   events.json     battles and other dated events (and static `site` points)
 * and three optional ones:
 *   presets.json    extra named camera presets (VIEW buttons, `<FlyTo>`)
 *   sources.json    numbered sources (shared schema, content/schema/sources.ts)
 *   glossary.json   terms for `<Term>` (shared schema, content/schema/glossary.ts)
 *
 * Each file name (without `.json`) becomes a key of the parsed data object.
 * This module is build-time only (zod); client code imports its *types* only.
 */
import { z } from 'zod';
import { catalogueIndex } from './catalogueSchema';
import { catalogueGeometryIssues, catalogueTopicIssues } from './catalogueValidation';
import { deepTimeBundleSchema } from './deep-time';
import {
  bilingual,
  colorRef,
  kebabId,
  lngLat,
  theme,
  timePoint,
} from '../../content/schema/common';
import { areaGeometry, feature, featureCollection, lineString, position } from '../../content/schema/geojson';
import { geoCamera } from '../../content/schema/camera';
import { sourceId, sourceIds, sourcesFile } from '../../content/schema/sources';
import { glossaryFile } from '../../content/schema/glossary';
import { impactRecordSchema } from './impactSchema';
import { compareTime, isIsoDate } from '../../lib/time';
import { decodeControl, decodeTopologyObject } from './lib/control';
import { colourConflicts, holderAdjacency } from './lib/holders';
import { MAX_EVENT_DISPLAY_OFFSET } from './lib/event-display';
import { riverFeatures } from './lib/rivers';
import { datedWindow, eraSequenceIssues, hasDate } from './lib/dated';
import { BUILTIN_TIME_LAYER_IDS, type DatedLayerDef, type ReadoutDef } from '../../content/schema/topic';

/* ------------------------------------------------------------------ */
/* entities.json                                                       */
/* ------------------------------------------------------------------ */

export const BLOCS = ['axis', 'allied', 'neutral'] as const;
export const bloc = z.enum(BLOCS);
export type Bloc = z.infer<typeof bloc>;

/** One stretch of an entity's alignment: `bloc` from `from` until `to` (exclusive; open-ended if omitted). */
export const blocSpan = z
  .object({ bloc, from: timePoint, to: timePoint.optional() })
  .strict()
  .superRefine((span, ctx) => {
    if (span.to === undefined) return;
    const cmp = compareTime(span.from, span.to);
    if (cmp === null || cmp >= 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['to'], message: '`to` must be after `from` on the same time scale' });
    }
  });
export type BlocSpan = z.output<typeof blocSpan>;

/**
 * An entity's bloc: one bloc for the whole story, or spans in time order for
 * entities that change sides (Italy 1943: `[{ bloc: "axis", from: "1940-06-10",
 * to: "1943-10-13" }, { bloc: "allied", from: "1943-10-13" }]`).
 */
export const entityBloc = z.union([
  bloc,
  z
    .array(blocSpan)
    .min(1)
    .superRefine((spans, ctx) => {
      for (let i = 1; i < spans.length; i++) {
        const prev = spans[i - 1]!;
        const cur = spans[i]!;
        if (prev.to === undefined) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: [i - 1, 'to'], message: 'only the last span may be open-ended' });
          continue;
        }
        const cmp = compareTime(prev.to, cur.from);
        if (cmp === null || cmp > 0) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: [i, 'from'], message: 'spans must be in time order and must not overlap' });
        }
      }
    }),
]);
export type EntityBloc = z.output<typeof entityBloc>;

export const entitySchema = z
  .object({
    id: kebabId,
    name: bilingual,
    bloc: entityBloc,
    /** Date the entity entered the story (e.g. joined the war). */
    joined: timePoint,
    left: timePoint.optional(),
    /** Override the bloc colour. Prefer a token. */
    color: colorRef.optional(),
    /**
     * `colorBy: entity`: entities with the same group deliberately share one colour
     * (e.g. Soviet republics inside the USSR, an occupied area in the occupier's colour).
     * `pnpm validate` does not warn about neighbours in the same group.
     */
    colourGroup: kebabId.optional(),
  })
  .strict();
export type Entity = z.output<typeof entitySchema>;

export const entitiesFile = z.array(entitySchema);

/* ------------------------------------------------------------------ */
/* control.json                                                        */
/* ------------------------------------------------------------------ */

/**
 * How sure the source is of an area's edge. `approximate` (a sketch-level
 * reconstruction, e.g. ancient states traced from a schematic map): the frontier
 * it shares with another holder is drawn dashed, its tint and hatch lighter, and
 * the key gains "Approximate border". Default `certain`.
 */
export const CERTAINTIES = ['certain', 'approximate'] as const;

export const controlProperties = z
  .object({
    /** Entity id holding this area at the keyframe time. */
    holder: kebabId,
    label: bilingual.optional(),
    certainty: z.enum(CERTAINTIES).optional(),
  })
  .passthrough();

export const controlFeature = feature(areaGeometry, controlProperties);
export type ControlFeature = z.output<typeof controlFeature>;

/** Plain GeoJSON keyframe: `features` inline. */
export const controlKeyframe = z
  .object({
    t: timePoint,
    features: featureCollection(controlFeature),
  })
  .strict();
export type ControlKeyframe = z.output<typeof controlKeyframe>;

/** TopoJSON keyframe: `object` names an entry of the file's shared `topology.objects`. */
export const controlTopologyKeyframe = z
  .object({
    t: timePoint,
    object: z.string().min(1),
  })
  .strict();
export type ControlTopologyKeyframe = z.output<typeof controlTopologyKeyframe>;

const xy = z.tuple([z.number(), z.number()]);

/**
 * A TopoJSON topology, checked loosely: `arcs` is an array of arcs (each an
 * array of >= 2-number positions), `objects` a record of objects with a `type`,
 * `transform` (quantisation) optional. The geometry itself is validated after
 * decoding, as ordinary control features.
 */
export const topologySchema = z
  .object({
    type: z.literal('Topology'),
    arcs: z.array(z.array(z.array(z.number()).min(2))),
    objects: z.record(z.string(), z.object({ type: z.string() }).passthrough()),
    transform: z.object({ scale: xy, translate: xy }).strict().optional(),
    bbox: z.array(z.number()).optional(),
  })
  .passthrough();
export type ControlTopology = z.output<typeof topologySchema>;

function checkKeyframeOrder(keyframes: readonly { t: TimePointInput }[], ctx: z.RefinementCtx): void {
  for (let i = 1; i < keyframes.length; i++) {
    const prev = keyframes[i - 1];
    const cur = keyframes[i];
    if (!prev || !cur) continue;
    const cmp = compareTime(prev.t, cur.t);
    if (cmp === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['keyframes', i, 't'],
        message: 'keyframes mix date and geological time scales',
      });
    } else if (cmp >= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['keyframes', i, 't'],
        message: 'keyframes must be in strictly ascending time order',
      });
    }
  }
}
type TimePointInput = z.output<typeof timePoint>;

const geoControlFile = z
  .object({ keyframes: z.array(controlKeyframe).min(1) })
  .strict()
  .superRefine((file, ctx) => checkKeyframeOrder(file.keyframes, ctx));
export type GeoControlFile = z.output<typeof geoControlFile>;

const topologyControlFile = z
  .object({ topology: topologySchema, keyframes: z.array(controlTopologyKeyframe).min(1) })
  .strict()
  .superRefine((file, ctx) => {
    checkKeyframeOrder(file.keyframes, ctx);
    file.keyframes.forEach((kf, i) => {
      if (!Object.hasOwn(file.topology.objects, kf.object)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['keyframes', i, 'object'],
          message: `topology has no object "${kf.object}"`,
        });
        return;
      }
      // The geometry is only checked once decoded: every feature must be an ordinary control feature.
      let decoded;
      try {
        decoded = decodeTopologyObject(file.topology, kf.object);
      } catch (error) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['keyframes', i, 'object'], message: `cannot decode "${kf.object}": ${(error as Error).message}` });
        return;
      }
      const result = featureCollection(controlFeature).safeParse(decoded);
      if (!result.success) {
        for (const issue of result.error.issues.slice(0, 10)) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['keyframes', i, 'object', ...issue.path], message: `${kf.object}: ${issue.message}` });
        }
      }
    });
  });
export type TopologyControlFile = z.output<typeof topologyControlFile>;

/**
 * `control.json`: plain GeoJSON keyframes `{ keyframes: [{ t, features }] }`, or
 * one shared topology `{ topology, keyframes: [{ t, object }] }`. The shape is
 * picked by the presence of `topology`, so errors point into the right one.
 * Engines read it through `decodeControl` (lib/control.ts).
 */
export const controlFile = z.unknown().transform((raw, ctx): GeoControlFile | TopologyControlFile => {
  const schema = raw !== null && typeof raw === 'object' && 'topology' in raw ? topologyControlFile : geoControlFile;
  const result = schema.safeParse(raw);
  if (!result.success) {
    for (const issue of result.error.issues) ctx.addIssue(issue);
    return z.NEVER;
  }
  return result.data;
});
export type ControlFile = GeoControlFile | TopologyControlFile;

/* ------------------------------------------------------------------ */
/* movements.json                                                      */
/* ------------------------------------------------------------------ */

export const MOVEMENT_KINDS = ['land', 'sea', 'air'] as const;

export const movementSchema = z
  .object({
    id: kebabId,
    from: timePoint,
    to: timePoint,
    path: lineString,
    holder: kebabId,
    /** Number of people involved; drives arrow width. Absent or 0 = unknown: no "people" line is shown. */
    strength: z.number().nonnegative().optional(),
    /**
     * Keep the finished line (40% opacity, arrowhead at the end) until this
     * date, then fade it out. Default: the line disappears right after `to`.
     */
    linger: timePoint.optional(),
    /**
     * A built line that stays (docs/24 C2-lite: a pipeline, an aqueduct, a
     * railway): drawn from `from` to `to` like any movement, then kept for the
     * rest of the timeline at PERSIST_OPACITY without an arrowhead. Not with `linger`.
     */
    persist: z.boolean().optional(),
    label: bilingual,
    kind: z.enum(MOVEMENT_KINDS),
    /** A schematic route (recorded stops joined by rule): only the stepped dash is drawn, no solid trail. */
    certainty: z.literal('approximate').optional(),
  })
  .strict()
  .superRefine((m, ctx) => {
    if (m.persist && m.linger !== undefined) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['persist'], message: '`persist` keeps the line for good: drop `linger`' });
    }
    const cmp = compareTime(m.from, m.to);
    if (cmp === null || cmp > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['to'],
        message: '`to` must be on the same time scale as `from` and not before it',
      });
    }
    if (m.linger !== undefined) {
      const lc = compareTime(m.to, m.linger);
      if (lc === null || lc >= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['linger'],
          message: '`linger` must be on the same time scale as `to` and after it',
        });
      }
    }
  });
export type Movement = z.output<typeof movementSchema>;

export const movementsFile = z.array(movementSchema);

/* ------------------------------------------------------------------ */
/* events.json                                                         */
/* ------------------------------------------------------------------ */

export const EVENT_KINDS = [
  'battle',
  'landing',
  'surrender',
  'bombing',
  'political',
  /** A neutral dated change: no sides or result required. */
  'milestone',
  /** A mission outcome anchored to its associated Earth launch centre. */
  'mission',
  'massacre',
  'siege',
  'evacuation',
  'liberation',
  'atrocity',
  /** Epidemic, famine, ship sinking: hollow ink triangle, no sides or result needed. */
  'disaster',
  /** A static place (prison, memorial, building): no pulse, ignores `t`, shown on the `sites` layer only. */
  'site',
] as const;
export type EventKind = (typeof EVENT_KINDS)[number];
export const EVENT_RESULTS = ['attacker', 'defender', 'draw', 'inconclusive'] as const;

const forceTable = z.record(kebabId, z.number().nonnegative());

export const MISSION_SETTINGS = ['earth-surface', 'earth-orbit', 'lunar-orbit', 'moon-surface', 'cislunar', 'suborbital'] as const;
export const missionContextSchema = z.object({
  programme: kebabId,
  setting: z.enum(MISSION_SETTINGS),
  anchorRole: z.literal('associated-launch-centre'),
  anchorSite: kebabId,
  relatedSites: z.array(kebabId).max(3).optional(),
  occurredAt: z.string().refine((value) => /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\dZ$/.test(value) && isIsoDate(value.slice(0, 10)), 'must be a valid UTC timestamp YYYY-MM-DDTHH:mm:ssZ').optional(),
}).strict().superRefine((m, ctx) => {
  if (m.relatedSites && (new Set(m.relatedSites).size !== m.relatedSites.length || m.relatedSites.includes(m.anchorSite)))
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['relatedSites'], message: 'related sites must be distinct and must not include anchorSite' });
});
export type MissionContext = z.output<typeof missionContextSchema>;

const eventFields = {
    id: kebabId,
    t: timePoint,
    until: timePoint.optional(),
    at: lngLat.optional(),
    /** Screen-only CSS-pixel shift right/down; preserve sourced `at` coordinates. */
    displayOffset: z.tuple([
      z.number().finite().min(-MAX_EVENT_DISPLAY_OFFSET).max(MAX_EVENT_DISPLAY_OFFSET),
      z.number().finite().min(-MAX_EVENT_DISPLAY_OFFSET).max(MAX_EVENT_DISPLAY_OFFSET),
    ]).optional(),
    mapVisibility: z.enum(['anchor', 'timeline-only']).optional(),
    missionContext: missionContextSchema.optional(),
    kind: z.enum(EVENT_KINDS),
    /** Required for battle / landing / bombing; optional for the others (`disaster` too). */
    sides: z.object({ attacker: kebabId, defender: kebabId }).strict().optional(),
    forces: forceTable.optional(),
    casualties: forceTable.optional(),
    impacts: z.array(impactRecordSchema).min(1).optional(),
    /** Required for battle / landing. */
    result: z.enum(EVENT_RESULTS).optional(),
    importance: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    title: bilingual,
    summary: bilingual,
    /** Longer text for the inspector's collapsed "More" block. */
    detail: bilingual.optional(),
    /** Source ids from `data/sources.json` (`["S1", "S7"]`). */
    sources: z.array(sourceId).optional(),
    /** Optional metadata only; nothing is hidden or gated on it. */
    sensitive: z.boolean().default(false),
};

export const eventSchema = z.object(eventFields).strict().superRefine((e, ctx) => {
    if (e.impacts !== undefined && e.casualties !== undefined) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['impacts'], message: 'an event cannot have both impacts and legacy casualties' });
    }
    if (e.mapVisibility === 'timeline-only' && ['mission', 'site', 'battle', 'landing', 'bombing'].includes(e.kind))
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['mapVisibility'], message: `${e.kind} events require a map anchor` });
    if (e.mapVisibility !== 'timeline-only' && !e.at)
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['at'], message: 'map events need coordinates; use timeline-only for unlocated evidence' });
    if (e.kind === 'mission') {
      if (!e.sources?.length) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['sources'], message: 'mission events need at least one source' });
      if (!e.missionContext) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['missionContext'], message: 'mission events need missionContext' });
      if (typeof e.t !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.t))
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['t'], message: 'mission dates must use YYYY-MM-DD' });
      if (e.missionContext?.occurredAt && e.missionContext.occurredAt.slice(0, 10) !== e.t)
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['missionContext', 'occurredAt'], message: 'UTC timestamp date must equal event.t' });
    } else if (e.missionContext) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['missionContext'], message: 'missionContext is only allowed on mission events' });
    if ((e.kind === 'battle' || e.kind === 'landing' || e.kind === 'bombing') && !e.sides) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['sides'], message: `${e.kind} events need sides` });
    }
    if ((e.kind === 'battle' || e.kind === 'landing') && !e.result) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['result'], message: `${e.kind} events need a result` });
    }
    if (e.until !== undefined) {
      const cmp = compareTime(e.t, e.until);
      if (cmp === null || cmp > 0) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['until'], message: '`until` must not be before `t`' });
      }
    }
  });
export type SceneEvent = z.output<typeof eventSchema>;

export const eventsFile = z.array(eventSchema);

/** Date-free sites exist only in the explicitly selected monthly branch. */
export const staticSite = z.object({ ...eventFields, kind: z.literal('site'), at: lngLat, t: z.never().optional(), until: z.never().optional(), mapVisibility: z.never().optional(), missionContext: z.never().optional() }).strict();
export type StaticSite = z.output<typeof staticSite>;


/* ------------------------------------------------------------------ */
/* presets.json (optional)                                             */
/* ------------------------------------------------------------------ */

/** Built-in preset ids the engine always registers. */
export const BUILTIN_PRESETS = ['world', 'theatre'] as const;

export const cameraPresetSchema = z
  .object({
    id: kebabId,
    /** Button text (keep it to a word or two) and tooltip. */
    label: bilingual,
    camera: geoCamera,
  })
  .strict();
export type CameraPresetDef = z.output<typeof cameraPresetSchema>;

export const presetsFile = z
  .object({ presets: z.array(cameraPresetSchema) })
  .strict()
  .superRefine((file, ctx) => {
    const seen = new Set<string>(BUILTIN_PRESETS);
    file.presets.forEach((p, i) => {
      if (seen.has(p.id)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['presets', i, 'id'], message: `preset id "${p.id}" is taken` });
      }
      seen.add(p.id);
    });
  });
export type PresetsFile = z.output<typeof presetsFile>;

/* ------------------------------------------------------------------ */
/* Rivers of a regional plate (public/geo/<rivers>.json)               */
/* ------------------------------------------------------------------ */

const multiLineString = z
  .object({ type: z.literal('MultiLineString'), coordinates: z.array(z.array(position).min(2)).min(1) })
  .strict();

/**
 * One river line of `topic.basemap.region.rivers`. `from` / `to` are the
 * years the course existed (`[from, to)`; either open): a river that changed
 * course is two features (the Yellow River before and after 602 BCE), a river
 * that vanished has a `to`, a modern course has a `from` (hidden for earlier
 * topics). `reconstructed: true` draws it dashed. `label` pins the name;
 * default = the middle of its longest line.
 */
export const riverProperties = z
  .object({
    id: kebabId,
    name: bilingual,
    from: timePoint.optional(),
    to: timePoint.optional(),
    reconstructed: z.boolean().optional(),
    label: lngLat.optional(),
  })
  .strict()
  .superRefine((r, ctx) => {
    if (r.from === undefined || r.to === undefined) return;
    const cmp = compareTime(r.from, r.to);
    if (cmp === null || cmp >= 0) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['to'], message: '`to` must be after `from` on the same time scale' });
  });
export type RiverProperties = z.output<typeof riverProperties>;

export const riverFeature = feature(z.discriminatedUnion('type', [lineString, multiLineString]), riverProperties);
export const riversFile = featureCollection(riverFeature).superRefine((fc, ctx) => {
  const seen = new Set<string>();
  fc.features.forEach((f, i) => {
    if (seen.has(f.properties.id)) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['features', i, 'properties', 'id'], message: `duplicate river id "${f.properties.id}"` });
    seen.add(f.properties.id);
  });
});
export type RiversFile = z.output<typeof riversFile>;

/* ------------------------------------------------------------------ */
/* Whole-topic data                                                    */
/* ------------------------------------------------------------------ */

/** Parsed `data/*.json` of a GeoStage topic, keyed by file name. */
export const timeSceneGeoData = z
  .object({
    deepTime: deepTimeBundleSchema.optional(),
    /** Build-time only (validate-content): the rotation map's object ids (docs/72 E-CD3). */
    rotation: z.object({ objects: z.array(z.string().min(1)) }).strict().optional(),
    entities: entitiesFile,
    control: controlFile,
    movements: movementsFile,
    events: eventsFile,
    presets: presetsFile.optional(),
    sources: sourcesFile.optional(),
    glossary: glossaryFile.optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const known = new Set(data.entities.map((e) => e.id));
    const check = (id: string, path: (string | number)[]) => {
      if (!known.has(id)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path, message: `unknown entity "${id}"` });
      }
    };
    // An invalid control file already reported its own issues (the transform yields nothing then).
    (Array.isArray(data.control?.keyframes) ? decodeControl(data.control) : []).forEach((kf, k) =>
      kf.features.features.forEach((f, i) =>
        check(f.properties.holder, ['control', 'keyframes', k, 'features', 'features', i, 'properties', 'holder']),
      ),
    );
    data.movements.forEach((m, i) => check(m.holder, ['movements', i, 'holder']));
    data.events.forEach((e, i) => {
      if (e.missionContext) {
        const m = e.missionContext;
        check(m.programme, ['events', i, 'missionContext', 'programme']);
        for (const [id, path] of [[m.anchorSite, ['anchorSite']], ...(m.relatedSites ?? []).map((id, j) => [id, ['relatedSites', j]])] as [string, (string | number)[]][]) {
          const site = data.events.find((candidate) => candidate.id === id);
          if (!site || site.kind !== 'site') ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['events', i, 'missionContext', ...path], message: `"${id}" must reference a site event` });
        }
        const anchor = data.events.find((candidate) => candidate.id === m.anchorSite && candidate.kind === 'site');
        if (e.at && anchor?.at && e.at.some((coordinate, j) => Math.abs(coordinate - anchor.at![j]!) > 1e-5))
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['events', i, 'at'], message: 'mission coordinates must match anchorSite within 1e-5 degrees' });
      }
      if (e.sides) {
        check(e.sides.attacker, ['events', i, 'sides', 'attacker']);
        check(e.sides.defender, ['events', i, 'sides', 'defender']);
      }
      for (const key of Object.keys(e.forces ?? {})) check(key, ['events', i, 'forces', key]);
      for (const key of Object.keys(e.casualties ?? {})) check(key, ['events', i, 'casualties', key]);
    });
    const sources = sourceIds(data.sources);
    const impactIds = new Set([
      ...data.entities.map((entry) => entry.id), ...data.movements.map((entry) => entry.id),
      ...data.events.map((entry) => entry.id), ...(data.presets?.presets ?? []).map((entry) => entry.id),
      ...(data.glossary?.terms ?? []).map((entry) => entry.id),
    ]);
    data.events.forEach((event, eventIndex) => event.impacts?.forEach((record, recordIndex) => {
      const path = ['events', eventIndex, 'impacts', recordIndex];
      const check = (entry: { id: string; sources: string[] }, at: (string | number)[]) => {
        if (impactIds.has(entry.id)) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [...at, 'id'], message: `duplicate impact id "${entry.id}"` });
        impactIds.add(entry.id);
        entry.sources.forEach((id, index) => {
          if (!sources.has(id)) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [...at, 'sources', index], message: `unknown impact source "${id}" (not in data/sources.json)` });
        });
      };
      check(record, path);
      record.components?.forEach((component, index) => check(component, [...path, 'components', index]));
    }));
    data.events.forEach((e, i) =>
      (e.sources ?? []).forEach((id, j) => {
        if (!sources.has(id)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['events', i, 'sources', j],
            message: data.sources ? `unknown source "${id}" (not in data/sources.json)` : `source "${id}" needs data/sources.json`,
          });
        }
      }),
    );
  });
export type TimeSceneGeoData = z.output<typeof timeSceneGeoData>;

export const climatologyGeoData = z.object({
  entities: z.array(z.never()).max(0),
  control: z.object({ keyframes: z.array(z.never()).max(0) }).strict(),
  movements: z.array(z.never()).max(0),
  events: z.array(staticSite),
  presets: presetsFile.optional(), sources: sourcesFile.optional(), glossary: glossaryFile.optional(),
}).strict().superRefine((data, ctx) => {
  const sources = sourceIds(data.sources);
  data.events.forEach((e, i) => {
    const entityRef = (id: string, path: (string | number)[]) => ctx.addIssue({code: z.ZodIssueCode.custom, path: ['events', i, ...path], message: `unknown entity "${id}" (climatology has no entities)`});
    if (e.sides) { entityRef(e.sides.attacker, ['sides', 'attacker']); entityRef(e.sides.defender, ['sides', 'defender']); }
    for (const field of ['forces', 'casualties'] as const) for (const id of Object.keys(e[field] ?? {})) entityRef(id, [field, id]);
  });
  data.events.forEach((e, i) => (e.sources ?? []).forEach((id, j) => {
    if (!sources.has(id)) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['events', i, 'sources', j], message: `unknown source "${id}" (needs data/sources.json)` });
  }));
});
export type ClimatologyGeoData = z.output<typeof climatologyGeoData>;


/**
 * DiagramStage data (SVG keyframes) is specified in Phase 2. Until then any
 * object is accepted so a diagram topic can be scaffolded.
 */
export const timeSceneDiagramData = z.record(z.string(), z.unknown());

export type TimeSceneData = TimeSceneGeoData;

/* ------------------------------------------------------------------ */
/* Chapter state                                                       */
/* ------------------------------------------------------------------ */

/** GeoStage layers (docs/03 §A). */
export const TIME_LAYERS = BUILTIN_TIME_LAYER_IDS;
export type TimeLayer = (typeof TIME_LAYERS)[number];

/**
 * A drawing shown while one beat is active: `src` is a file stem under
 * `public/illustrations/`, no extension (the same rule as `<Figure>`).
 * `invert: false` keeps real light and dark on the cinema theme.
 */
export const beatFigure = z
  .object({
    src: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/, 'figure.src: a stem under public/illustrations/, no extension, such as figures/b200-rack'),
    alt: bilingual,
    caption: bilingual,
    invert: z.boolean().optional(),
  })
  .strict();
export type BeatFigure = z.output<typeof beatFigure>;

/**
 * One presentation beat (PRESENTATION, `P`): where the camera goes, the time,
 * layers and highlight for that step (each optional, on top of the chapter's
 * own target) and the caption shown once the flight is done. `audio` is a
 * site path (under `public/`) played on entering the beat; the presentation
 * still waits for the reader to advance.
 */
export const timeBeat = z
  .object({
    t: timePoint.optional(),
    /** Display fraction within this chapter's axis segment; does not change the date. */
    axisPosition: z.number().min(0).max(1).optional(),
    inset: z.enum(['world', 'southeast-asia', 'mexico']).optional(),
    insetVisible: z.boolean().optional(),
    fossilMode: z.enum(['age-window', 'all-mesozoic']).optional(),
    camera: geoCamera.optional(),
    layers: z.array(kebabId).optional(),
    highlight: z.array(kebabId).optional(),
    catalogueIndex: catalogueIndex.optional(),
    caption: bilingual,
    figure: beatFigure.optional(),
    audio: z
      .string()
      .regex(/^\/[^\s?#]+\.(mp3|m4a|aac|ogg|opus|wav)$/i, 'audio: a site path such as /audio/ww2/ch07-1.mp3')
      .optional(),
  })
  .strict();
export type TimeBeat = z.output<typeof timeBeat>;

/** `state:` in a TimeScene chapter's frontmatter. */
export const timeChapterState = z
  .object({
    /** Target time for the chapter (`t` in the URL). */
    time: timePoint.optional(),
    inset: z.enum(['world', 'southeast-asia', 'mexico']).optional(),
    insetVisible: z.boolean().optional(),
    fossilMode: z.enum(['age-window', 'all-mesozoic']).optional(),
    camera: geoCamera.optional(),
    layers: z.array(kebabId).optional(),
    /** Event / movement / entity ids to emphasise. */
    highlight: z.array(kebabId).optional(),
    /** Ordered event ids reachable from this chapter's reader (a reconstruction topic: its modern points / cards, docs/47 E-DE2); never inherited. */
    index: z.array(kebabId).optional().superRefine((ids, ctx) => {
      const seen = new Set<string>();
      ids?.forEach((id, i) => {
        if (seen.has(id)) ctx.addIssue({ code: z.ZodIssueCode.custom, message: `duplicate event "${id}"`, path: [i] });
        seen.add(id);
      });
    }),
    theme: theme.optional(),
    /** The child's question for this chapter (reading panel header when there is no `summary`). */
    question: bilingual.optional(),
    /** One-sentence overview under the chapter title in the reading panel (and the default presentation caption). */
    summary: bilingual.optional(),
    /** One-sentence answer shown under the question. */
    answer: bilingual.optional(),
    /**
     * Background chapter only: the "How this topic is written" note, a
     * hairline box at the top of the reader body (`pnpm validate` rejects it elsewhere).
     */
    note: bilingual.optional(),
    /** PRESENTATION beats for this chapter; default = one beat (the chapter's state, `summary` as caption). */
    catalogueIndex: catalogueIndex.optional(),
    beats: z.array(timeBeat).min(1).optional(),
  })
  .strict()
  .refine((s) => !s.answer || s.question, { message: '`answer` needs a `question`', path: ['answer'] });
export type TimeChapterState = z.output<typeof timeChapterState>;

const { t: _historicalBeatTime, ...monthlyBeatFields } = timeBeat.shape;
export const climatologyBeat = z.object({ ...monthlyBeatFields, month: z.number().int().min(1).max(12) }).strict();
export type ClimatologyBeat = z.output<typeof climatologyBeat>;
// Reuse all established chapter fields, without admitting historical time.
const { time: _historicalChapterTime, beats: _historicalBeats, ...monthlyChapterFields } = timeChapterState.innerType().shape;
export const climatologyChapterState = z.object({
  ...monthlyChapterFields, month: z.number().int().min(1).max(12),
  index: z.array(kebabId).refine((ids) => new Set(ids).size === ids.length, 'index must not contain duplicate site ids').optional(), beats: z.array(climatologyBeat).min(1).optional(),
}).strict().refine((s) => !s.answer || s.question, { message: '`answer` needs a `question`', path: ['answer'] });
export type ClimatologyChapterState = z.output<typeof climatologyChapterState>;


/* ------------------------------------------------------------------ */
/* Id helpers for the validator                                        */
/* ------------------------------------------------------------------ */

export function timeSceneIds(data: TimeSceneGeoData, topic?: Pick<TopicLike, 'datedLayers'>): { kind: string; id: string }[] {
  return [
    ...(data.deepTime || data.rotation ? (data.glossary?.terms ?? []).map((t) => ({ kind: 'term', id: t.id })) : []),
    ...(data.rotation?.objects ?? []).map((id) => ({ kind: 'plate object', id })),
    ...(data.deepTime?.reconstruction.frames ?? []).map((f) => ({ kind: 'reconstruction frame', id: f.id })),
    ...[...(data.deepTime?.points ?? []), ...(data.deepTime?.cards ?? [])].map((p) => ({ kind: 'modern evidence', id: p.id })),
    ...data.entities.map((e) => ({ kind: 'entity', id: e.id })),
    ...data.movements.map((m) => ({ kind: 'movement', id: m.id })),
    ...data.events.map((e) => ({ kind: 'event', id: e.id })),
    ...data.events.flatMap((e) => (e.impacts ?? []).flatMap((record) => [
      { kind: 'impact', id: record.id }, ...(record.components ?? []).map((part) => ({ kind: 'impact component', id: part.id })),
    ])),
    ...(data.presets?.presets ?? []).map((p) => ({ kind: 'preset', id: p.id })),
    ...(topic?.datedLayers ?? []).map((layer) => ({ kind: 'dated layer', id: layer.id })),
  ];
}

/** Camera preset ids a chapter body may fly to (`<FlyTo preset>`). */
export function timeScenePresetIds(data: TimeSceneGeoData): string[] {
  return (data.presets?.presets ?? []).map((p) => p.id);
}

export function timeChapterRefs(state: TimeChapterState): string[] {
  return [...(state.highlight ?? []), ...(state.beats ?? []).flatMap((b) => b.highlight ?? [])];
}

/** The reader index lists events; a reconstruction topic's lists its modern points / cards (docs/47 E-DE2) instead. */
export function timeChapterIndexIssues(state: TimeChapterState, data: Pick<TimeSceneGeoData, 'events'> & Partial<Pick<TimeSceneGeoData, 'deepTime' | 'rotation'>>): string[] {
  if (data.rotation) {
    const objects = new Set(data.rotation.objects);
    return (state.index ?? []).flatMap((id, i) => objects.has(id) ? [] : [`state.index.${i}: unknown plate object "${id}"`]);
  }
  if (data.deepTime) {
    const objects = new Set([...data.deepTime.points, ...data.deepTime.cards].map((object) => object.id));
    return (state.index ?? []).flatMap((id, i) => objects.has(id) ? [] : [`state.index.${i}: unknown modern point or card "${id}"`]);
  }
  const events = new Set(data.events.map((event) => event.id));
  return (state.index ?? []).flatMap((id, i) => events.has(id) ? [] : [`state.index.${i}: unknown event "${id}"`]);
}

/** A beat figure's file must exist, as `<Figure>`'s must (`exists` takes the stem). */
export function timeBeatFigureIssues(state: Pick<TimeChapterState, 'beats'>, exists: (stem: string) => boolean): string[] {
  return (state.beats ?? []).flatMap((beat, i) => (beat.figure && !exists(beat.figure.src) ? [`state.beats.${i}.figure: public/illustrations/${beat.figure.src}.webp not found`] : []));
}

/** Layer ids are topic-dependent, so check them after parsing the chapter. */
export function timeChapterLayerIssues(state: Pick<TimeChapterState, 'layers' | 'beats'>, layers: readonly Pick<DatedLayerDef, 'id'>[] = []): string[] {
  const known = new Set<string>([...TIME_LAYERS, 'fossils-modern', ...layers.map((layer) => layer.id)]);
  const issues: string[] = [];
  const check = (ids: readonly string[] | undefined, path: string) => {
    for (const id of ids ?? []) if (!known.has(id)) issues.push(`${path}: unknown layer "${id}"`);
  };
  check(state.layers, 'state.layers');
  state.beats?.forEach((beat, i) => check(beat.layers, `state.beats.${i}.layers`));
  return issues;
}

/* ------------------------------------------------------------------ */
/* Checks that need topic.yaml (basemap files, holder colours)          */
/* ------------------------------------------------------------------ */

export interface TimeTopicIssue {
  level: 'error' | 'warning';
  /** Repo-relative file the issue is about. */
  file: string;
  message: string;
}

type TopicLike = {
  colorBy?: 'bloc' | 'entity';
  basemap?: { local?: string; region?: { land: string; rivers?: string } };
  datedLayers?: DatedLayerDef[];
  readouts?: ReadoutDef[];
};

/** Properties shared by every feature of a dated overlay (`h` is optional floor-count metadata). */
export const datedLayerProperties = z.object({
  f: z.number().finite(),
  u: z.number().finite().optional(),
  certainty: z.enum(CERTAINTIES).optional(),
  h: z.number().finite().nonnegative().optional(),
}).passthrough().refine((p) => p.u === undefined || p.f < p.u, { path: ['u'], message: '`u` must be after `f`' });

const datedPointGeometry = z.discriminatedUnion('type', [
  z.object({ type: z.literal('Point'), coordinates: position }).strict(),
  z.object({ type: z.literal('MultiPoint'), coordinates: z.array(position).min(1) }).strict(),
]);
const datedLineGeometry = z.discriminatedUnion('type', [lineString, multiLineString]);

/** Validate the one named TopoJSON object and its decoded dated geometries. */
export function datedLayerIssues(raw: unknown, layer: Pick<DatedLayerDef, 'file' | 'kind' | 'temporal' | 'catalogue' | 'encoding' | 'sum'>): string[] {
  const parsed = topologySchema.safeParse(raw);
  if (!parsed.success) return parsed.error.issues.slice(0, 10).map((issue) => `${issue.path.join('.')}: ${issue.message}`);
  if (!Object.hasOwn(parsed.data.objects, layer.file)) return [`dated layer: expected a TopoJSON object "${layer.file}"`];
  if (Object.keys(parsed.data.objects).length !== 1) return [`dated layer: expected only the TopoJSON object "${layer.file}"`];
  const geometry = layer.kind === 'point' ? datedPointGeometry : layer.kind === 'line' ? datedLineGeometry : areaGeometry;
  try {
    const decoded = decodeTopologyObject(parsed.data, layer.file);
    const object = parsed.data.objects[layer.file]!;
    if (object.type === 'GeometryCollection' && Array.isArray(object.geometries) && decoded.features.length !== object.geometries.length)
      return ['dated layer: every feature must have a non-null geometry'];
    const result = featureCollection(feature(geometry, layer.temporal?.mode === 'reference' ? z.object({ f: z.never().optional(), u: z.never().optional() }).passthrough() : datedLayerProperties)).safeParse(decoded);
    const sumProp = layer.sum?.prop;
    if (result.success && sumProp !== undefined) {
      const bad = decoded.features.findIndex((f) => !Number.isFinite(f.properties?.[sumProp]) || typeof f.properties?.[sumProp] !== 'number');
      if (bad >= 0) return [`dated layer: feature ${bad} has no finite number "${sumProp}" to sum`];
    }
    if (result.success) return catalogueGeometryIssues(decoded, layer);
    return result.error.issues.slice(0, 10).map((issue) => `${issue.path.join('.')}: ${issue.message}`);
  } catch (error) {
    return [`dated layer: cannot decode "${layer.file}": ${(error as Error).message}`];
  }
}

/**
 * `pnpm validate` checks of a TimeScene topic against its topic.yaml:
 * the basemap files exist under public/geo/ (the island-scale land passes
 * `localLandIssues`, dated coasts included; a regional plate's land is a
 * TopoJSON with an object named after it holding `kind: land`; its rivers
 * parse as `riversFile`, GeoJSON or TopoJSON), and with `colorBy: entity`
 * every holder has a colour and no two neighbouring holders share one
 * (lib/holders.ts). `readGeo(name)` returns the parsed `public/geo/<name>.json`
 * or `undefined` when there is no such file.
 */
export function timeSceneTopicIssues(topic: TopicLike, data: TimeSceneGeoData, readGeo: (name: string) => unknown): TimeTopicIssue[] {
  const issues: TimeTopicIssue[] = [];
  const geo = (name: string) => `public/geo/${name}.json`;
  const entities = new Set(data.entities.map((entity) => entity.id));
  for (const layer of topic.datedLayers ?? []) {
    if (layer.holder !== undefined && !entities.has(layer.holder))
      issues.push({ level: 'error', file: 'topic.yaml', message: `dated layer "${layer.id}": unknown entity "${layer.holder}"` });
    const raw = readGeo(layer.file);
    if (raw === undefined) issues.push({ level: 'error', file: geo(layer.file), message: `dated layer "${layer.id}": file not found` });
    else for (const message of datedLayerIssues(raw, layer)) issues.push({ level: 'error', file: geo(layer.file), message });
  }
  const known = sourceIds(data.sources);
  for (const readout of topic.readouts ?? [])
    for (const id of readout.sources)
      if (!known.has(id)) issues.push({ level: 'error', file: 'topic.yaml', message: `readout "${readout.id}": unknown source "${id}"` });
  issues.push(...catalogueTopicIssues(topic.datedLayers ?? [], data, timeSceneIds(data, topic).map((entry) => entry.id), readGeo));
  const local = topic.basemap?.local;
  if (local) {
    const raw = readGeo(local);
    if (raw === undefined) issues.push({ level: 'error', file: geo(local), message: 'basemap.local: file not found' });
    else for (const message of localLandIssues(raw, local)) issues.push({ level: 'error', file: geo(local), message });
  }
  const region = topic.basemap?.region;
  if (region) {
    const land = readGeo(region.land) as { type?: unknown; objects?: Record<string, { geometries?: { properties?: { kind?: unknown } }[] }> } | undefined;
    if (land === undefined) issues.push({ level: 'error', file: geo(region.land), message: 'basemap.region.land: file not found (scripts/geo/lib/region-land.ts writes it)' });
    else if (land.type !== 'Topology' || !land.objects?.[region.land]) issues.push({ level: 'error', file: geo(region.land), message: `basemap.region.land: expected a TopoJSON with an object "${region.land}"` });
    else if (!(land.objects[region.land]!.geometries ?? []).some((g) => g.properties?.kind === 'land'))
      issues.push({ level: 'error', file: geo(region.land), message: `basemap.region.land: object "${region.land}" has no kind: land geometry` });
    // The engine's first preset on a regional plate is already the whole plate (key 1, "Whole plate" / "全图").
    for (const p of data.presets?.presets ?? [])
      if (p.id === 'plate' || p.id === 'whole-plate' || p.label.en === 'Whole plate' || p.label.zh === '全图')
        issues.push({ level: 'error', file: 'data/presets.json', message: `preset "${p.id}": a regional plate already has a built-in whole-plate preset (key 1); drop this one` });
    if (region.rivers) {
      const raw = readGeo(region.rivers);
      if (raw === undefined) issues.push({ level: 'error', file: geo(region.rivers), message: 'basemap.region.rivers: file not found' });
      else {
        const decoded = raw && typeof raw === 'object' && (raw as { type?: unknown }).type === 'Topology' ? { type: 'FeatureCollection', features: riverTopologyFeatures(raw) } : raw;
        const parsed = riversFile.safeParse(decoded);
        if (!parsed.success)
          for (const issue of parsed.error.issues.slice(0, 10))
            issues.push({ level: 'error', file: geo(region.rivers), message: `${issue.path.join('.')}: ${issue.message}` });
      }
    }
  }
  if (topic.colorBy === 'entity') {
    const holders = holderAdjacency(data.control);
    const colour = new Map(data.entities.map((e) => [e.id, e.color]));
    const group = new Map(data.entities.map((e) => [e.id, e.colourGroup]));
    for (const id of holders.keys())
      if (!colour.get(id)) issues.push({ level: 'warning', file: 'data/entities.json', message: `colorBy: entity: "${id}" has no color (a fallback holder colour is used; run scripts/geo/lib/colour-holders.ts)` });
    for (const [a, b] of colourConflicts(holders, (id) => colour.get(id)))
      if (!group.get(a) || group.get(a) !== group.get(b)) issues.push({ level: 'warning', file: 'data/entities.json', message: `colorBy: entity: neighbours "${a}" and "${b}" share ${colour.get(a)} (run scripts/geo/lib/colour-holders.ts)` });
  }
  return issues;
}

/** Geometry kinds of a `basemap.local` file (lib/localLand.ts). */
export const LOCAL_KINDS = ['mask', 'land', 'coast-today'] as const;

/**
 * Checks of a `basemap.local` file (`public/geo/<name>.json`): a TopoJSON
 * with an object `<name>` holding `kind: land` (plus `mask`, and optionally
 * `coast-today` lines; no other kinds). Dated land (`from` / `to`, the island
 * coast by date): every `kind: land` geometry carries a date or none does;
 * dates parse, `to` is after `from`, and the eras tile time exactly once —
 * no overlap, no gap, only the first open at the start and only the last open
 * at the end. Messages only; the caller files them under the land file.
 */
export function localLandIssues(raw: unknown, name: string): string[] {
  type Geometry = { type?: unknown; properties?: { kind?: unknown; from?: unknown; to?: unknown } | null };
  const topo = raw as { type?: unknown; objects?: Record<string, { geometries?: Geometry[] }> } | null;
  if (!topo || topo.type !== 'Topology' || !topo.objects?.[name]) return [`basemap.local: expected a TopoJSON with an object "${name}" (scripts/geo/lib/local-land.ts writes it)`];
  const geometries = topo.objects[name]!.geometries ?? [];
  const issues: string[] = [];
  geometries.forEach((g, i) => {
    const kind = g.properties?.kind;
    if (!LOCAL_KINDS.includes(kind as (typeof LOCAL_KINDS)[number])) issues.push(`geometry #${i}: kind must be one of ${LOCAL_KINDS.join(', ')} (has ${JSON.stringify(kind)})`);
    if (kind === 'coast-today' && g.type !== 'LineString' && g.type !== 'MultiLineString') issues.push(`geometry #${i}: kind coast-today must be a LineString or MultiLineString (has ${String(g.type)})`);
    if (kind !== 'land' && hasDate(g.properties)) issues.push(`geometry #${i}: only kind: land carries from / to`);
  });
  const land = geometries.map((g, i) => ({ g, i })).filter(({ g }) => g.properties?.kind === 'land');
  if (!land.length) return [...issues, `basemap.local: object "${name}" has no kind: land geometry`];
  const dated = land.filter(({ g }) => hasDate(g.properties));
  if (!dated.length) return issues;
  if (dated.length !== land.length)
    issues.push(`dated land: ${land.length - dated.length} of ${land.length} kind: land geometries have no from / to (each era is one whole coast; date every one)`);
  const windows: { i: number; from: number; to: number }[] = [];
  for (const { g, i } of dated) {
    let ok = true;
    for (const key of ['from', 'to'] as const) {
      const v = g.properties?.[key];
      if (v !== undefined && !timePoint.safeParse(v).success) {
        issues.push(`geometry #${i}: ${key} ${JSON.stringify(v)} is not a date`);
        ok = false;
      }
    }
    if (ok) windows.push({ i, ...datedWindow(g.properties?.from as TimePointInput | undefined, g.properties?.to as TimePointInput | undefined) });
  }
  // Messages from eraSequenceIssues name positions in `windows`; map them back to geometry numbers.
  for (const message of eraSequenceIssues(windows)) issues.push(`dated land: ${message.replace(/#(\d+)/g, (_, k: string) => `geometry #${windows[Number(k)]!.i}`)}`);
  return issues;
}

/** Features of a TopoJSON rivers file (its first object), for the schema check. */
function riverTopologyFeatures(raw: unknown): unknown[] {
  try {
    return riverFeatures(raw);
  } catch {
    return [];
  }
}

export { timeCatalogueIndexIssues } from './catalogueValidation';
