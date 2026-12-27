import { applyExerciseMaskDepth, exerciseMaskVisible } from '../../../../content/topics/muscles-core/runtime/highlight';
/**
 * One part on the stage: position (shared eased explode), fade (visibility /
 * x-ray / faint), put-aside motion (`hide`: slide out along the explode
 * direction, then fade; back the same way), pose (eased into the chapter's /
 * beat's pose about its pivot), animations (about their pivots), a folding
 * wing's fan, family material with selection edge and cut face, vein
 * hairlines, and pointer picking (never for context or faint parts). A part
 * is one or more pieces (meshes or instanced meshes) sharing one material
 * per material slot (a coil's fins and copper tubes, a compressor's shell
 * and terminal cover).
 *
 * Transform stack: position (rest centre + explode) → pose (matrix) → the
 * try-it offset / turn (eased) → the played timeline moves / turns → the
 * try-it shift (a lifted, staggered move to the model's slot) → animations
 * (matrix) → the shape's own transform (glb meshes).
 *
 * Try-it bindings (lib/sim/bind.ts) also give a part a glow (`uGlow` on its
 * own material, slot 0; eased: a dull red at a trace warming to the lamp
 * colour, brighter past full), a
 * count of its `repeat` copies on show, a tint (an iron core turned magnet;
 * its own material, slot 0, like the glow),
 * a turn that swings and settles (`settle`: a compass needle) about the part
 * centre or a pivot, an offset that bounces and settles (a hanger on its
 * spring), a coil stretched along its axis (the rings slide apart, the wire
 * keeps its thickness: lib/stretch.ts), a strip bent like a ruler on two
 * supports or clamped at one end, keeping its length (lib/bend.ts: the
 * vertices rewritten in place, eased over the binding's `ease`), the timeline channels it plays (moves
 * and turns after the offset, a car's wheels each about its own centre;
 * read from `runtime.play` every frame), a filings card's needles laid out
 * for the field state on show, and per animation a speed (a rotate's rpm,
 * integrated so a change never jumps) or an off switch (eased out).
 *
 * glb parts skinned to the model's skeleton draw as skinned meshes in
 * detached bind mode, so the explode / put-aside / pose transforms still
 * apply on top of the bones; their leader-label anchor follows the skinned
 * bounds (re-measured every few frames while the bones move). Contraction
 * (MotionDriver → `runtime.contract`) drives the material's fibre shader, or
 * scales a part without fibre data; `display.tint` mixes in the signal / cold
 * colour; a peel (`explode.stage`) moves the part in its layer's window.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, type Ref } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import {
  Color,
  DoubleSide,
  DetachedBindMode,
  Euler,
  InstancedBufferAttribute,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  Quaternion,
  SkinnedMesh,
  Vector3,
  type Group,
  type Object3D,
  type Plane,
} from 'three';
import type { Part, PartAnimation } from '../../schema';
import type { PartDisplay } from '../../lib/visibility';
import type { Box3Like } from '../../lib/parts';
import { isLabelGestureEvent } from '../../lib/label-gesture';
import { animationAngle, animationScale3 } from '../../lib/animation';
import { explodeOffset, stagedAmount } from '../../lib/explode';
import { contractScale, STRIPE_OPACITY } from '../../lib/rig-stage';
import { damp, DEG2RAD, easeInOutCubic, normalize3, type Vec3 } from '../../lib/math';
import { isRest, lerpTransform, restTransform, sampleSequence, sequenceLength, smoothstep01, type PartTransform } from '../../lib/pose';
import { keepAnimating, MAX_DT, prefersReducedMotion, useRuntime } from './runtime';
import { createPartMaterial, clippingForPart, setPartClipping, stylePartMaterial, styleFibreGrain, fadePartMaterial, type PartStyle, type PartUniforms, type PartMaterial } from './materials';
import type { FibreMeasure, GltfSurface } from './GltfSource';
import { skinnedRaycast } from './skinPick';
import { applyVisibilityFlags, visibilityBaseOpacity } from './visibilityFlags';
import { updateSkinAnchor } from './skinAnchor';
import type { ShapePiece } from './geometry';
import type { SimSettle } from '../../sim-schema';
import { nearestTurn, SETTLE_EPS_LENGTH, stepSwing } from '../../lib/sim/settle';
import { placeDirection, slotTint, type SimBend, type SimFill, type SimPlace, type SimPlay, type SimStretch } from '../../lib/sim/bind';
import { shiftPoint } from '../../lib/sim/shift';
import { BEND_ATTRIBUTE, bendAxisIndex, bendCurve, bendFrame, bendLimit, bendVertices, curveLength, curvePoint, newBendCurve, type BendShape } from '../../lib/bend';
import { channelValue } from '../../lib/sim/timeline';
import { STRETCH_ATTRIBUTE, stretchPositions } from '../../lib/stretch';
import { partPrimitives } from '../../lib/parts';
import { apply3, eulerDeg } from '../../lib/xform';
import type { BufferAttribute } from 'three';
import type { StageBridge } from '../../bridge';
import { readPartFill } from '../../lib/sim/part-fill';
import type { SimAnimationEffect } from '../../lib/sim/bind';
import { clockTime } from '../../lib/sim/hz';

/** A try-it offset (scene units, eased or bouncing: `offsetSettle`) and turn about a unit axis through the part centre or `pivot` (eased or swinging: `settle`). */
export interface SimMove {
  place?: SimPlace | undefined;
  offset: Vec3;
  offsetSettle?: SimSettle | undefined;
  axis: Vec3;
  deg: number;
  settle?: SimSettle | undefined;
  pivot?: Vec3 | undefined;
}

/**
 * A try-it shift (docs/38 §4.3): the offset to move to (scene units, applied
 * last), whether the model shows the part (hidden: it stays where it is and
 * fades), and the move: `delay` s before it starts (its place in the
 * stagger), `ease` s long, `lift` high at the middle.
 */
export interface ShiftMove {
  target: Vec3;
  shown: boolean;
  delay: number;
  ease: number;
  lift: number;
}

/** Geometry + rest transform of a part (from a primitive or a glb mesh). */
export interface PartShape {
  /** Muscle sheet projected onto and skinned with the mannequin; exercise only. */
  exerciseShape?: PartShape;
  pieces: ShapePiece[];
  /** Opted-in GLB base colour and alpha; shared loader materials are never mutated or disposed here. */
  surface?: GltfSurface;
  /** Opt-in rigid GLB group: one independent surface per piece slot. */
  surfaces?: readonly GltfSurface[];
  /** Part centre at rest (before explode). */
  position: [number, number, number];
  /** Extra transform of the pieces (glb meshes; identity for primitives). */
  quaternion: Quaternion;
  scale: Vector3;
  /** Bounding radius in scene units. */
  radius: number;
  /** Closed surface: the cut face is filled when cut. */
  closed: boolean;
  /** Visible from both sides (planes). */
  twoSided: boolean;
  /** Fan of its folding wings at rest (1 without one). */
  restFan: number;
  /** Rest bounds in scene coordinates (glb parts, measured from the geometry): label anchor and stage bounds. */
  box?: Box3Like;
  /** Leader-label point at rest in scene coordinates: a rigid glb node's opt-in `extras.labelPoint` (else the bounds centre). */
  labelPoint?: [number, number, number];
  /** A glb muscle's fibre data (`_U` / `_FIBRE`): length origin → insertion, belly thickness, dominant direction and centre (mesh units), metres per mesh unit. */
  fibre?: FibreMeasure;
}

/** What the label probe needs to know about a part (filled by PartNode). */
export interface PartHandle {
  /** Orbit sims: the material uniforms OrbitDriver writes the analytic sunlight into. */
  orbitUniforms?: PartUniforms[];
  /** Orbit sims: OrbitDriver owns this part's position (a GLB body mounts after OrbitDriver, so its frame would run later and undo it). */
  placed?: boolean;
  /** Whether cutaway planes apply to this part and its label / site anchors. */
  clip: boolean;
  object: Object3D;
  /** Main primitive-local (relative to primitive.at) → final model frame, written after pose/play/shift/animations. */
  attachmentMatrix: Matrix4;
  /** Bounds centre relative to the part centre (group boxes, the on-screen box). */
  offset: Vec3;
  /** Leader-label anchor relative to the part centre (the bounds centre; a pipe's path midpoint). */
  point: Vec3;
  /** Rough radius of the part's bounds (scene units): labels stay clear of it. */
  radius: number;
  /** Half extents of the part's bounds (scene units; zero: use `radius`): its on-screen box. */
  half: Vec3;
  meshes: Object3D[];
  /** Current fade (0 hidden .. 1 solid). */
  fade: number;
  visible: boolean;
  /** Inverse of the part's rest transform (scene ← its mesh frame): sites on a rigid part follow it. */
  restInverse: Matrix4;
  /** The skinned mesh of a skinned glb part (sites follow its bones) and its bones' rest world matrices. */
  skinned: SkinnedMesh | null;
  skinRest: Matrix4[] | null;
}

export interface PartNodeProps {
  part: Part;
  shape: PartShape;
  /** One style per material slot (`partMaterialSlots`); slot 0 is the part's own material. */
  styles: readonly PartStyle[];
  display: PartDisplay;
  /** A simulation filter gates visibility, retaining the underlying opacity/material. */
  instantHidden?: boolean;
  animations: readonly PartAnimation[];
  /** The pose this part eases to (rest when the pose has no entry for it). */
  pose: PartTransform;
  /** Seconds the move into `pose` takes. */
  poseSeconds: number;
  /** Colour of vein hairlines (sRGB hex). */
  lineColor: string;
  hovered: boolean;
  clipping: Plane[] | null;
  castShadow: boolean;
  anchorOffset: Vec3;
  anchorPoint: Vec3;
  anchorRadius: number;
  anchorHalf: Vec3;
  handles: Map<string, PartHandle>;
  /** Changes when the stage must jump without easing (instant transitions). */
  snapKey: number;
  /** Peel stages of the topic (0: no part has `explode.stage`). */
  stages: number;
  /** Exercise mode: the highlight tint follows the part's contraction (stronger as it shortens). */
  tintLive?: boolean;
  /** A `custom` highlight's colour (sRGB hex; display.tint `custom`). */
  tintColor?: string | null;
  /** Try-it glow: colour (sRGB hex) and level (0 dark, 1 full, ≤ 2 brighter). */
  glow?: { color: string; level: number } | null;
  /** Try-it: copies of the part's `repeat` on show (null: all). */
  count?: number | null;
  /** Try-it offset (scene units) and turn about a unit axis through the part centre or `pivot` (a scene point at rest), eased or swinging (`settle`). */
  simMove?: SimMove | null;
  airfoilSnap?: boolean;
  /** Try-it timeline channels the part plays (moves and turns). */
  play?: readonly SimPlay[] | null;
  simScale?: number;
  /** Try-it stretch of the part's coil. */
  stretch?: SimStretch | null;
  /** Try-it bend of the part's strip (its main primitive, cut into slabs along the axis: shapes.ts). */
  bend?: SimBend | null;
  fill?: SimFill | null;
  /** The stage bridge (drawn fills, bends and shifts for the test API). */
  fillBridge?: StageBridge;
  /** REFERENCE: liquids and shifts go straight to their end values. */
  fillStill?: boolean;
  /** Try-it shift to the model's slot (null: none). */
  shift?: ShiftMove | null;
  /** Try-it tint: colour (sRGB hex) and level 0–1. */
  simTint?: { color: string; level: number } | null;
  /** Try-it: a filings card's needles for the field state on show (part frame; null: as built). */
  filings?: readonly Matrix4[] | null;
  /** Try-it animation overrides by animation id: a rotate's rpm, and whether it plays. */
  animSim?: ReadonlyMap<string, SimAnimationEffect>;
  onSelect(id: string): void;
  onHover(id: string | null): void;
}

const placeQuaternion = new Quaternion();
const placeFacing = new Vector3();
const noRaycast = () => {};
const LONG_PRESS_MS = 400;
/** X-RAY fade rate: ~0.3 s to settle (master-spec H). */
const FADE_RATE = 11;
/** Put aside (`hide`): 0.6 s, sliding out a quarter of the explode distance, fading over the second half. */
const HIDE_S = 0.6;
const HIDE_SLIDE = 0.25;
/** Vein hairlines' opacity over a solid membrane. */
const LINE_OPACITY = 0.8;
const smooth = (e0: number, e1: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return k * k * (3 - 2 * k);
};

/** Re-measure a skinned part's label anchor every this many frames while the bones move. */
const SKIN_ANCHOR_EVERY = 6;
/** Vertices sampled for that measure. */
const SKIN_ANCHOR_SAMPLES = 256;
/** Highlight tint strength (mix toward the signal / cold colour). */
const TINT = 0.55;
/** In an exercise, the share of that tint a relaxed (lengthened) muscle keeps. */
const TINT_REST = 0.45;
const tmpQ = new Quaternion();
const tmpM = new Matrix4();
const tmpPose = new Matrix4();
const tmpTurn = new Matrix4();
const tmpT = new Matrix4();
const tmpE = new Euler();
const tmpV = new Vector3();
const tmpS = new Vector3();
const tmpS3: Vec3 = [1, 1, 1];
const tmpEach = new Matrix4();
const tmpInst = new Matrix4();
const tmpGlow = new Color();
const GLOW_DIM = new Color('#7a2410');
const GLOW_WHITE = new Color('#ffffff');
/** Emissive strength of a full glow (level 1). */
const GLOW_GAIN = 2.2;
/** Glow eases in ~0.2 s, a try-it move in ~0.5 s. */
const GLOW_RATE = 14;
const MOVE_RATE = 7;
/** Scratch state of a swinging turn (stepped in place each frame). */
const swing = { x: 0, v: 0 };
const tmpPlay = new Matrix4();
const tmpC: Vec3 = [0, 0, 0];
const tmpBend: Vec3 = [0, 0, 0];
const tmpBent: Vec3 = [0, 0, 0];
const ZERO3: Vec3 = [0, 0, 0];

/** An animation that moves every copy of its part about the copy's own centre (schema `each`). */
const isEach = (a: PartAnimation) => (a.kind === 'rotate' || a.kind === 'oscillate' || a.kind === 'pulse') && a.each === true;

/** M ← M · T(pivot) · X · T(−pivot), for X already in `x`. */
function aboutPivot(m: Matrix4, x: Matrix4, pivot: Vec3): void {
  m.multiply(tmpT.makeTranslation(pivot[0], pivot[1], pivot[2])).multiply(x).multiply(tmpT.makeTranslation(-pivot[0], -pivot[1], -pivot[2]));
}

/** M ← M · (offset, then about the pivot: rotate · scale) — a pose or keyframe transform. */
function applyTransform(m: Matrix4, t: PartTransform, centre: readonly number[]): void {
  const pv: Vec3 = t.pivot ? [t.pivot[0] - centre[0]!, t.pivot[1] - centre[1]!, t.pivot[2] - centre[2]!] : [0, 0, 0];
  m.multiply(tmpT.makeTranslation(t.offset[0], t.offset[1], t.offset[2]));
  tmpE.set(t.rotation[0] * DEG2RAD, t.rotation[1] * DEG2RAD, t.rotation[2] * DEG2RAD, 'XYZ');
  tmpM.makeRotationFromEuler(tmpE).scale(tmpS.set(t.scale[0], t.scale[1], t.scale[2]));
  aboutPivot(m, tmpM.clone(), pv);
}

/** A glb batch's per-copy colours (EXT_mesh_gpu_instancing `_COLOR_0`), attached once per piece. */
export function adoptInstanceColors(mesh: InstancedMesh, piece: Pick<ShapePiece, 'colors'>): void {
  if (piece.colors && mesh.instanceColor?.array !== piece.colors) mesh.instanceColor = new InstancedBufferAttribute(piece.colors, 3);
}

function Piece({
  piece,
  material,
  castShadow,
  register,
  handlers,
  instances,
}: {
  piece: ShapePiece;
  material: Mesh['material'];
  castShadow: boolean;
  register(o: Object3D | null, piece: ShapePiece): void;
  handlers: Record<string, unknown>;
  /** A filings piece's needles for the field state on show (null: as built). */
  instances: readonly Matrix4[] | null;
}) {
  const ref = useRef<Mesh | InstancedMesh | LineSegments | SkinnedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (mesh instanceof InstancedMesh && piece.matrices) {
      // Filings: at most the built budget of needles; the rest of the instances are not drawn.
      const list = instances ?? piece.matrices;
      const n = Math.min(list.length, piece.matrices.length);
      for (let i = 0; i < n; i++) mesh.setMatrixAt(i, list[i]!);
      if (piece.filings) mesh.count = n;
      adoptInstanceColors(mesh, piece);
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      // Copies that turn about their own centres (`each`) can leave the rest bounds a little: never culled.
      if (piece.pivots) mesh.frustumCulled = false;
    }
    if (mesh instanceof SkinnedMesh && piece.skin) {
      // Detached: the bind matrix stays the rest one, so the part's own transform (explode, pose) applies on top of the bones.
      mesh.bindMode = DetachedBindMode;
      mesh.bind(piece.skin.skeleton, piece.skin.bindMatrix);
      // Bones move the vertices far from the rest bounds: never culled (a few dozen meshes at most).
      mesh.frustumCulled = false;
    }
    register(mesh, piece);
    return () => register(null, piece);
  }, [piece, register, instances]);
  if (piece.skin) {
    return <skinnedMesh ref={ref as Ref<SkinnedMesh>} geometry={piece.geometry} material={material} castShadow={castShadow} dispose={null} {...handlers} />;
  }
  if (piece.lines) {
    return <lineSegments ref={ref as Ref<LineSegments>} geometry={piece.geometry} material={material} raycast={noRaycast} dispose={null} />;
  }
  if (piece.matrices) {
    return (
      <instancedMesh
        ref={ref as Ref<InstancedMesh>}
        args={[piece.geometry, material, piece.matrices.length]}
        castShadow={castShadow}
        dispose={null}
        {...handlers}
      />
    );
  }
  return <mesh ref={ref as Ref<Mesh>} geometry={piece.geometry} material={material} castShadow={castShadow} dispose={null} {...handlers} />;
}

/** Vertex colours belong to the geometry's material slot, never the whole part. */
export function slotVertexColors(pieces: readonly ShapePiece[], slotCount: number): string {
  return Array.from({ length: slotCount }, (_, slot) =>
    pieces.some((piece) => (piece.slot ?? 0) === slot && piece.geometry.hasAttribute('color')) ? '1' : '0').join('');
}

export function createSlotMaterials(pieces: readonly ShapePiece[], slotCount: number) {
  return createSlotMaterialsFor(slotVertexColors(pieces, slotCount));
}

function createSlotMaterialsFor(colorKey: string) {
  return Array.from(colorKey, (flag) => {
    const result = createPartMaterial();
    result.material.vertexColors = flag === '1';
    return result;
  });
}

/** One material per opted-in source surface; legacy shapes retain their slots. */
export function gltfSlotCount(shape: PartShape, authored: number): number {
  return Math.max(authored, shape.surfaces?.length ?? 0);
}
export function gltfSlotSurface(shape: PartShape, slot: number): GltfSurface | undefined {
  return shape.surfaces?.[slot] ?? shape.surface;
}

/** Run after source styling: clipping must retain a web's DoubleSide setting
 * and must not treat a zero-thickness membrane as a solid cut face. */
export function gltfSlotClipping(pm: PartMaterial, shape: PartShape, slot: number, clipping: Plane[] | null, familySheet: boolean, filled = false): void {
  const sheet = familySheet || shape.surfaces?.[slot]?.source.side === DoubleSide;
  setPartClipping(pm, clipping, shape.closed && (!sheet || filled), shape.twoSided || sheet);
}

/** The frame's general visibility pass writes castShadow on every object.
 * Reapply the opt-in source policy after that pass, including initial layout. */
export function gltfGroupShadowFlags(shape: PartShape, pieces: ReadonlyMap<ShapePiece, Pick<Object3D, 'castShadow'>>): void {
  if (!shape.surfaces) return;
  for (const [piece, object] of pieces) if (shape.surfaces[piece.slot ?? 0]?.source.transparent) object.castShadow = false;
}

export function PartNode(props: PartNodeProps) {
  const { part, display, styles } = props;
  const fillKit = props.fill ? readPartFill() : null;
  const clipping = clippingForPart(part, props.clipping);
  // A filled liquid (docs/36 §4.3): its cavity primitive, redrawn in place up to the bound volume.
  const filled = !!props.fill;
  const fillShape = useMemo(() => (filled && part.primitive ? fillKit!.fillShapeForPrimitive(part.primitive) : null), [part, filled, fillKit]);
  const meniscus = props.fill?.meniscus ?? 0;
  const fillGeometry = useMemo(() => (fillShape ? fillKit!.createFillGeometry(fillShape, meniscus) : null), [fillShape, meniscus, fillKit]);
  const exerciseMask = props.tintLive === true && props.shape.exerciseShape !== undefined;
  const baseShape = exerciseMask ? props.shape.exerciseShape! : props.shape;
  const shape = useMemo(() => fillGeometry ? { ...baseShape, pieces: [{ ...baseShape.pieces[0]!, geometry: fillGeometry, matrices: null }] } : baseShape, [baseShape, fillGeometry]);
  const fillMotion = useRef({ from: 0, to: NaN, now: 0, start: 0, shown: false, level: 0, volume: 0, drawn: NaN });
  useEffect(() => {
    // New buffers start empty: draw the current volume into them on the next frame.
    fillMotion.current.drawn = NaN;
    return () => fillGeometry?.dispose();
  }, [fillGeometry]);
  useEffect(() => () => { props.fillBridge?.fills.delete(part.id); props.fillBridge?.shifts.delete(part.id); props.fillBridge?.scales.delete(part.id); props.fillBridge?.copies.delete(part.id); props.fillBridge?.tints.delete(part.id); }, [props.fillBridge, part.id]);
  useEffect(() => {
    if (!fillShape || !fillGeometry || !props.fillBridge || !props.fill) return;
    const binding = props.fill;
    const bench = () => {
      const volume = Math.max(0, fillKit!.capacity(fillShape) - binding.below);
      const run = () => {
        const start = performance.now();
        for (let i = 0; i < 100; i++) fillKit!.updateFillGeometry(fillGeometry, fillShape, volume * i / 100, binding.below, binding.meniscus);
        return performance.now() - start;
      };
      run();
      const samples = Array.from({ length: 5 }, run).sort((a, b) => a - b);
      fillKit!.updateFillGeometry(fillGeometry, fillShape, fillMotion.current.now, binding.below, binding.meniscus);
      return samples[2]!;
    };
    props.fillBridge.fillBenchmarks.set(part.id, bench);
    return () => { props.fillBridge?.fillBenchmarks.delete(part.id); };
  }, [fillShape, fillGeometry, props.fillBridge, props.fill, part.id, fillKit]);
  const style = styles[0]!;
  const runtime = useRuntime();
  const posRef = useRef<Group>(null);
  const poseRef = useRef<Group>(null);
  const animRef = useRef<Group>(null);
  useLayoutEffect(() => { animRef.current?.matrix.identity(); }, [baseShape]);
  const pieces = useRef(new Map<ShapePiece, Object3D>());
  const motion = useRef({
    base: display.visible ? display.opacity : 0,
    fade: display.visible ? display.opacity : 0,
    aside: display.hidden ? 1 : 0,
    sel: 0,
    snap: true,
    cast: false,
    /** Pose: from, to, start (performance.now ms), duration (ms), and where it is now. */
    poseFrom: restTransform(),
    poseTo: props.pose,
    poseT0: 0,
    poseMs: 0,
    poseNow: props.pose,
    poseDone: true,
    /** Phase at which the current run started (one-shot clips play from here). */
    runStart: 0,
    wasRunning: false,
    /** Contraction and highlight tint now; the bone-motion count the skinned anchor was last measured at. */
    contract: 0,
    tint: 0,
    /** Try-it tint now (slot 0). */
    simTint: 0,
    skinMoved: -1,
    frame: 0,
    /** `each` animations moved the instances last frame (one more write puts them back at rest). */
    eachMoved: false,
    /** Try-it glow level now; offset and turn now. */
    glow: props.glow?.level ?? 0,
    move: [0, 0, 0] as Vec3,
    /** A bouncing offset's speed per axis (scene units per second). */
    moveV: [0, 0, 0] as Vec3,
    turn: 0,
    /** Shift: from, to, now (scene units), start (performance.now ms, after its stagger delay), length (ms) and lift. */
    shiftFrom: [0, 0, 0] as Vec3,
    shiftTo: [0, 0, 0] as Vec3,
    shiftNow: [0, 0, 0] as Vec3,
    shiftT0: 0,
    shiftMs: 0,
    shiftLift: 0,
    shiftDelay: 0,
    shiftDone: true,
    placeFrom: [0, 1, 0] as Vec3,
    placeNow: [0, 1, 0] as Vec3,
    placeTarget: null as SimPlace | null,
    placeStart: 0,
    /** A coil's stretch now (scene units) and its speed (a bounce); the stretch last written into the geometry. */
    stretch: 0,
    stretchV: 0,
    stretchShown: 0,
    /** A strip's bend: eased from → to since `bendStart` (clock s), now, the value last written into the geometry, its centre line's length. */
    bendFrom: 0,
    bendTo: 0,
    bendNow: 0,
    bendStart: 0,
    bendShown: NaN,
    bendLength: 0,
    /** The played moves and turns last frame (a change asks the labels and shadows to look again). */
    playKey: '',
    scalar: 1,
    /** Turning speed of a swinging (`settle`) turn, degrees per second. */
    turnV: 0,
    /** Per animation: its integrated angle (a sim-driven rotate) and how far it is switched on. */
    angle: props.animations.map(() => 0),
    on: props.animations.map((a): number => (props.animSim?.get(a.id)?.enabled === false ? 0 : 1)),
  });
  const press = useRef<{ timer: ReturnType<typeof setTimeout> | null; x: number; y: number }>({ timer: null, x: 0, y: 0 });

  const slotCount = gltfSlotCount(shape, styles.length);
  // Keyed on the per-slot colour flags and the glb surface, so a new shape object never rebuilds materials by itself.
  const colorKey = slotVertexColors(shape.pieces, slotCount);
  const pms = useMemo(() => createSlotMaterialsFor(colorKey), [colorKey, shape.surface, shape.surfaces, shape.fibre]);
  const hasLines = useMemo(() => shape.pieces.some((p) => p.lines), [shape]);
  const lineMat = useMemo(
    () => (hasLines ? new LineBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, clipShadows: true }) : null),
    [hasLines],
  );
  const fans = useMemo(() => shape.pieces.filter((p) => p.fan), [shape]);
  const glowHex = props.glow?.color ?? '#ffffff';
  const glowColor = useMemo(() => new Color(glowHex), [glowHex]);
  const eachPieces = useMemo(() => shape.pieces.filter((p) => p.pivots && p.matrices), [shape]);
  // A stretched coil: the pieces that carry each vertex's place along it, their rest positions, and the coil's axis (part frame).
  const stretchable = useMemo(() => {
    if (!props.stretch) return null;
    const coil = partPrimitives(part).find((q) => q.kind === 'coil');
    if (!coil) return null;
    const axis = apply3(eulerDeg(coil.rotation), [0, 1, 0]);
    const pieces = shape.pieces
      .filter((p) => !p.matrices && p.geometry.getAttribute(STRETCH_ATTRIBUTE))
      .map((p) => ({ piece: p, base: Float32Array.from((p.geometry.getAttribute('position') as BufferAttribute).array as Float32Array), t: (p.geometry.getAttribute(STRETCH_ATTRIBUTE) as BufferAttribute).array as Float32Array }));
    return pieces.length > 0 ? { axis, pieces } : null;
    // Only whether the part stretches matters here, not the value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape, part, props.stretch !== null && props.stretch !== undefined]);
  // A bent strip: the pieces carrying its marked vertices, their rest positions and normals, each vertex's place along the strip.
  const bendAxis = props.bend ? (bendAxisIndex(props.bend.axis)?.index ?? null) : null;
  const bendSign = props.bend ? (bendAxisIndex(props.bend.axis)?.sign ?? 1) : 1;
  const bendable = useMemo(() => {
    const main = part.primitive;
    if (bendAxis === null || !main || !('size' in main)) return null;
    const axis = { index: bendAxis, sign: bendSign };
    const length = main.size?.[bendAxis] ?? 0;
    const pieces = shape.pieces
      .filter((p) => !p.matrices && p.geometry.getAttribute(BEND_ATTRIBUTE))
      .map((p) => {
        const base = Float32Array.from((p.geometry.getAttribute('position') as BufferAttribute).array as Float32Array);
        const normal = Float32Array.from((p.geometry.getAttribute('normal') as BufferAttribute).array as Float32Array);
        return { piece: p, base, normal, mask: (p.geometry.getAttribute(BEND_ATTRIBUTE) as BufferAttribute).array as Float32Array, frame: bendFrame(base, axis, length) };
      });
    return pieces.length > 0 ? { axis, length, pieces, curve: newBendCurve() } : null;
  }, [shape, part, bendAxis, bendSign]);
  useEffect(() => () => { props.fillBridge?.bends.delete(part.id); }, [props.fillBridge, part.id]);
  // Per-frame maths without allocation: explode vector and unit animation axes, once. Context parts stay put.
  const push = useMemo(() => (part.context ? ([0, 0, 0] as Vec3) : explodeOffset(part.explode, 1)), [part.explode, part.context]);
  const axes = useMemo(
    () => props.animations.map((a) => (a.kind === 'rotate' || a.kind === 'oscillate' ? new Vector3(...normalize3(a.axis)) : new Vector3(0, 1, 0))),
    [props.animations],
  );
  // Animation pivots relative to the part centre.
  const pivots = useMemo(
    () =>
      props.animations.map((a): Vec3 =>
        a.pivot ? [a.pivot[0] - shape.position[0], a.pivot[1] - shape.position[1], a.pivot[2] - shape.position[2]] : [0, 0, 0],
      ),
    [props.animations, shape.position],
  );
  useEffect(() => () => pms.forEach((pm) => pm.material.dispose()), [pms]);
  useEffect(() => () => lineMat?.dispose(), [lineMat]);

  useEffect(() => {
    pms.forEach((pm, i) => {
      stylePartMaterial(pm, styles[i] ?? style);
      gltfSlotSurface(shape, i)?.style(pm.material);
      // glb muscles: the fibre grain follows `_FIBRE` (the UVs wrap around the belly).
      if (shape.fibre) styleFibreGrain(pm, shape.fibre, (styles[i] ?? style).look.normal);
      // An exercise mask is a skin patch: the muscle normal map on its skin UVs aliases into stripes.
      if (exerciseMask) pm.material.normalScale.set(0, 0);
    });
  }, [pms, styles, style, shape.fibre, shape.surface, shape.surfaces, exerciseMask]);
  useEffect(() => {
    lineMat?.color.set(props.lineColor);
  }, [lineMat, props.lineColor]);

  useEffect(() => {
    pms.forEach((pm, i) => {
      // Filled liquids retain their own material on cut faces.
      gltfSlotClipping(pm, shape, i, clipping, (styles[i] ?? style).look.doubleSided, !!props.fill);
      if (props.fill) {
        pm.uniforms.uCutColor.value.set((styles[i] ?? style).look.color);
        pm.uniforms.uHatchColor.value.set((styles[i] ?? style).look.color);
      }
    });
    if (lineMat) {
      lineMat.clippingPlanes = clipping;
      lineMat.needsUpdate = true;
    }
  }, [pms, lineMat, clipping, shape.closed, shape.twoSided, shape.surfaces, styles, style]);

  useEffect(() => {
    motion.current.snap = true;
  }, [props.snapKey]);

  // A new pose target: ease from wherever the part is now.
  useEffect(() => {
    const m = motion.current;
    if (m.poseTo === props.pose) return;
    m.poseFrom = m.poseNow;
    m.poseTo = props.pose;
    m.poseT0 = performance.now();
    m.poseMs = props.poseSeconds * 1000;
    m.poseDone = false;
  }, [props.pose, props.poseSeconds]);

  // Handle for leader labels / occlusion (its anchor follows the pose).
  const handle = useMemo<PartHandle>(
    () => ({
      clip: part.clip !== false,
      object: null as unknown as Object3D,
      attachmentMatrix: new Matrix4(),
      offset: [...props.anchorOffset] as Vec3,
      point: [...props.anchorPoint] as Vec3,
      radius: props.anchorRadius,
      half: [...props.anchorHalf] as Vec3,
      orbitUniforms: pms.map((pm) => pm.uniforms),
      meshes: [],
      fade: 0,
      visible: false,
      restInverse: new Matrix4()
        .compose(new Vector3(...shape.position), shape.quaternion, shape.scale)
        .invert(),
      skinned: null,
      skinRest: shape.pieces.find((p) => p.skin)?.skin?.boneRest ?? null,
    }),
    [props.anchorOffset, props.anchorPoint, props.anchorRadius, props.anchorHalf, shape, part.clip],
  );
  const skinSamples = useMemo(() => {
    const piece = shape.pieces.find((p) => p.skin);
    const count = piece?.geometry.getAttribute('position')?.count ?? 0;
    const step = Math.max(1, Math.ceil(count / SKIN_ANCHOR_SAMPLES));
    return Array.from({ length: Math.ceil(count / step) }, (_, i) => i * step);
  }, [shape]);
  const { handles } = props;
  useLayoutEffect(() => {
    if (!posRef.current) return;
    handle.object = posRef.current;
    handle.meshes = [...pieces.current.values()].filter((o) => !(o instanceof LineSegments));
    handles.set(part.id, handle);
    return () => {
      if (handles.get(part.id) === handle) handles.delete(part.id);
    };
  }, [handles, handle, part.id, shape]);

  const register = useMemo(
    () => (o: Object3D | null, piece: ShapePiece) => {
      if (o) pieces.current.set(piece, o);
      else pieces.current.delete(piece);
      handle.meshes = [...pieces.current.values()].filter((x) => !(x instanceof LineSegments));
      handle.skinned = (handle.meshes.find((x) => x instanceof SkinnedMesh) as SkinnedMesh | undefined) ?? null;
    },
    [handle],
  );

  // Try-it count: the first k copies of the `repeat` (merged copies are contiguous, so a draw range; instances: the count).
  const copies = part.repeat?.count ?? 1;
  const shownCopies = props.count ?? null;
  useLayoutEffect(() => {
    // QA (`copies(id)`): how many copies of a counted part are drawn.
    if (shownCopies !== null) props.fillBridge?.copies.set(part.id, Math.min(copies, shownCopies));
    for (const [piece, o] of pieces.current) {
      if (piece.filings) continue;
      if (o instanceof InstancedMesh) o.count = shownCopies === null ? (piece.matrices?.length ?? o.count) : Math.min(piece.matrices?.length ?? 0, Math.round(((piece.matrices?.length ?? 0) * shownCopies) / copies));
      else if (o instanceof Mesh && !(o instanceof SkinnedMesh)) {
        const total = piece.geometry.getAttribute('position').count;
        const per = total / copies;
        piece.geometry.setDrawRange(0, shownCopies === null ? Infinity : Math.round(per * Math.min(copies, shownCopies)));
      }
    }
    runtime.shadowDirty = true;
  }, [shownCopies, copies, shape, runtime, props.fillBridge, part.id]);


  // Commit a binary simulation filter before LabelProbe's next frame. Hidden
  // modules leave the occluder list immediately; their buffers and opaque
  // material remain unchanged for restoration. Layer/aside fades still run.
  useLayoutEffect(() => {
    const m = motion.current;
    const shown = !props.instantHidden && m.fade > .004 && (!props.fill || fillMotion.current.shown) && exerciseMaskVisible(exerciseMask, display.tint);
    const changed = applyVisibilityFlags(pieces.current.values(), handle, shown, display.visible, props.castShadow && shown && m.fade > .6);
    gltfGroupShadowFlags(shape, pieces.current);
    if (changed) { runtime.shadowDirty = true; props.fillBridge?.invalidate(); }
  }, [props.instantHidden, display.visible, display.tint, exerciseMask, props.castShadow, props.fill, props.fillBridge, handle, runtime]);

  // Hidden, faint and context parts do not take part in picking (clicks pass through).
  const pickable = display.visible && display.selectable;
  useLayoutEffect(() => {
    for (const o of pieces.current.values()) {
      if (o instanceof LineSegments) continue;
      const own =
        o instanceof InstancedMesh
          ? InstancedMesh.prototype.raycast
          : o instanceof SkinnedMesh
            ? skinnedRaycast(o, () => runtime.bonesMoved)
            : Mesh.prototype.raycast;
      o.raycast = pickable ? own : noRaycast;
    }
  }, [pickable, shape, runtime]);

  useEffect(
    () => () => {
      if (press.current.timer) clearTimeout(press.current.timer);
    },
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, MAX_DT);
    const m = motion.current;
    const snap = m.snap;
    m.snap = false;
    let moving = false;
    const fill = props.fill;
    const fm = fillMotion.current;
    if (fill && fillShape && fillGeometry) {
      const clock = state.clock.elapsedTime;
      if (fm.to !== fill.volume) {
        fm.from = fm.now;
        fm.to = fill.volume;
        fm.start = clock;
      }
      if (snap || props.fillStill || prefersReducedMotion()) {
        fm.from = fm.now = fm.to;
        fm.start = clock;
      } else fm.now = fillKit!.easeFillVolume(fm.from, fm.to, clock - fm.start, fill.ease);
      if (fm.now !== fm.to) moving = true;
      if (fm.drawn !== fm.now || snap) {
        const drawn = fillKit!.updateFillGeometry(fillGeometry, fillShape, fm.now, fill.below, fill.meniscus);
        fm.drawn = fm.now;
        fm.level = drawn.level;
        fm.volume = drawn.volume;
        fm.shown = drawn.shown;
        if (props.castShadow) runtime.shadowDirty = true;
      }
    }

    // Put aside: linear clock, eased slide, fade over the second half.
    const asideTarget = display.hidden ? 1 : 0;
    m.aside = snap ? asideTarget : m.aside + Math.sign(asideTarget - m.aside) * Math.min(Math.abs(asideTarget - m.aside), dt / HIDE_S);
    const slide = easeInOutCubic(m.aside) * HIDE_SLIDE;

    // Explode (eased centrally, see ExplodeClock; a peel stage moves in its own window).
    const e = (props.stages > 0 ? stagedAmount(runtime.explode, part.explode.stage, props.stages) : runtime.explode) + slide;
    const g = posRef.current;
    if (g && !handle.placed) {
      const x = shape.position[0] + push[0] * e;
      const y = shape.position[1] + push[1] * e;
      const z = shape.position[2] + push[2] * e;
      if (g.position.x !== x || g.position.y !== y || g.position.z !== z) {
        g.position.set(x, y, z);
        if (props.castShadow) runtime.shadowDirty = true;
      }
    }

    // Fade (a part being put aside keeps its look until the aside fade takes it).
    const targetBase = visibilityBaseOpacity(display, props.instantHidden);
    m.base = snap ? targetBase : damp(m.base, targetBase, FADE_RATE, dt);
    if (Math.abs(m.base - targetBase) < 0.002) m.base = targetBase;
    const prevFade = m.fade;
    m.fade = m.base * (1 - smooth(0.45, 1, m.aside));
    const targetFade = display.hidden ? 0 : targetBase;
    const shown = !props.instantHidden && m.fade > 0.004 && (!fill || fm.shown) && exerciseMaskVisible(exerciseMask, display.tint);
    if (fill && props.fillBridge) {
      const reading = props.fillBridge.fills.get(part.id);
      const volume = fm.shown ? fm.volume : 0;
      if (reading) { reading.volume = volume; reading.level = fm.level; reading.shown = shown && display.visible; }
      else props.fillBridge.fills.set(part.id, { volume, level: fm.level, shown: shown && display.visible });
    }
    pms.forEach((pm, i) => {
      const mat = pm.material;
      applyExerciseMaskDepth(mat, exerciseMask);
      if (exerciseMask) fadePartMaterial(mat, m.fade * (styles[i] ?? style).look.opacity, display.ghost, true);
      else (gltfSlotSurface(shape, i)?.fade ?? fadePartMaterial)(mat, m.fade * (styles[i] ?? style).look.opacity, display.ghost);
    });
    if (lineMat) lineMat.opacity = m.fade * LINE_OPACITY;
    const cast = props.castShadow && shown && m.fade > 0.6;
    const visibilityChanged = applyVisibilityFlags(pieces.current.values(), handle, shown, display.visible, cast);
    gltfGroupShadowFlags(shape, pieces.current);
    if (cast !== m.cast || (props.castShadow && prevFade !== m.fade)) runtime.shadowDirty = true;
    m.cast = cast;
    // See-through families (membrane, glass) never hide what is behind them from the labels.
    handle.fade = m.fade * (shape.surface?.source.transparent ? 0.55 : style.look.opacity);
    // The label probe reads handles before this node in a frame: a snapped change (load, deep link)
    // needs one more frame, or its anchor keeps the old visibility and its label never appears.
    if (visibilityChanged) keepAnimating(state.invalidate);

    // Selection edge (hover: weaker).
    const selTarget = display.selected ? 1 : props.hovered && display.visible ? 0.45 : 0;
    m.sel = snap ? selTarget : damp(m.sel, selTarget, 12, dt);
    if (Math.abs(m.sel - selTarget) < 0.003) m.sel = selTarget;
    for (const pm of pms) pm.uniforms.uSel.value = m.sel;

    // Try-it glow: a dull red at a trace, warming to the lamp colour at full, whiter past it.
    const glowTarget = props.glow?.level ?? 0;
    m.glow = snap ? glowTarget : damp(m.glow, glowTarget, GLOW_RATE, dt);
    if (Math.abs(m.glow - glowTarget) < 0.002) m.glow = glowTarget;
    if (props.glow || m.glow > 0) {
      const l = m.glow;
      tmpGlow.copy(GLOW_DIM).lerp(glowColor, Math.min(1, l * 1.4));
      if (l > 1) tmpGlow.lerp(GLOW_WHITE, Math.min(1, (l - 1) * 0.6));
      tmpGlow.multiplyScalar(l * GLOW_GAIN);
      // The part's own material only (slot 0: a filament coil, not its support wires or the brass base).
      pms[0]!.uniforms.uGlow.value.copy(tmpGlow);
    }

    // Highlight tint (exercise mode, `highlight`): eased like the selection; in an exercise it follows the contraction.
    // A try-it tint (an iron core turned magnet) takes its place on the part's own material only (slot 0, like the glow).
    const c = runtime.contract.get(part.id) ?? 0;
    const st = props.simTint ?? null;
    const tintTarget = display.tint ? TINT * (props.tintLive ? TINT_REST + (1 - TINT_REST) * c : 1) : 0;
    m.tint = snap ? tintTarget : damp(m.tint, tintTarget, 8, dt);
    if (Math.abs(m.tint - tintTarget) < 0.003) m.tint = tintTarget;
    const simTarget = st ? st.level : 0;
    m.simTint = snap ? simTarget : damp(m.simTint, simTarget, 8, dt);
    if (Math.abs(m.simTint - simTarget) < 0.003) m.simTint = simTarget;
    // QA (`tint(id)`): the try-it tint drawn now.
    if (st) props.fillBridge?.tints.set(part.id, { color: st.color, level: m.simTint });
    else props.fillBridge?.tints.delete(part.id);
    const hiColor = display.tint === 'custom' && props.tintColor ? props.tintColor : display.tint === 'cold' ? style.cold : style.signal;
    pms.forEach((pm, i) => {
      pm.uniforms.uHi.value = slotTint(i, m.tint, st ? m.simTint : null);
      pm.uniforms.uHiColor.value.set(slotTint(i, hiColor, st ? st.color : null));
    });

    // Contraction (MotionDriver): along the fibres in the shader, else a scale below.
    const contractChanged = c !== m.contract;
    m.contract = c;
    if (shape.fibre) {
      for (const pm of pms) {
        const u = pm.uniforms;
        u.uContract.value = c;
        u.uLen.value = shape.fibre.length;
        u.uThick.value = shape.fibre.thickness;
        u.uStripe.value = STRIPE_OPACITY * Math.min(1, c * 3);
        u.uTime.value = runtime.elapsed;
      }
      if (c > 0) keepAnimating(state.invalidate);
    }
    if (contractChanged && props.castShadow) runtime.shadowDirty = true;

    // A bent strip: the bend eases to its value (cubic, over the binding's `ease`), the slices laid along the arc (lib/bend.ts).
    const bd = props.bend;
    const bendShape: BendShape | null = bendable && bd ? { mode: bd.mode, length: bendable.length, ...(bd.span !== undefined ? { span: bd.span } : {}), ...(bd.clamp !== undefined ? { clamp: bd.clamp } : {}), ...(bd.reach !== undefined ? { reach: bd.reach } : {}) } : null;
    if (bendable && bendShape && bd) {
      const clock = state.clock.elapsedTime;
      const to = bendLimit(bendShape, bd.target);
      if (m.bendTo !== to) {
        m.bendFrom = m.bendNow;
        m.bendTo = to;
        m.bendStart = clock;
      }
      if (snap || props.fillStill || prefersReducedMotion() || bd.ease === 0) m.bendFrom = m.bendNow = to;
      else m.bendNow = m.bendFrom + (to - m.bendFrom) * easeInOutCubic(Math.min(1, (clock - m.bendStart) / bd.ease));
      if (m.bendNow !== m.bendTo) moving = true;
      if (m.bendNow !== m.bendShown || snap) {
        bendCurve(bendShape, m.bendNow, bendable.curve);
        m.bendShown = m.bendNow;
        m.bendLength = curveLength(bendable.curve);
        for (const b of bendable.pieces) {
          const pos = b.piece.geometry.getAttribute('position') as BufferAttribute;
          const nor = b.piece.geometry.getAttribute('normal') as BufferAttribute;
          bendVertices(bendable.curve, bendable.axis, b.frame, b.mask, b.base, b.normal, pos.array as Float32Array, nor.array as Float32Array);
          pos.needsUpdate = true;
          nor.needsUpdate = true;
          // Settled: picking tests the bent bounds; while it eases the strip is never culled.
          if (m.bendNow === m.bendTo) b.piece.geometry.computeBoundingSphere();
          const o = pieces.current.get(b.piece);
          if (o) o.frustumCulled = false;
        }
        if (props.castShadow) runtime.shadowDirty = true;
      }
    }

    // Pose: ease from where the part was to the target (instant transitions jump).
    if (snap || m.poseMs <= 0) {
      // A jump still moves the part: the label probes must re-check what it hides (an instant beat change).
      if (m.poseNow !== m.poseTo) moving = true;
      m.poseNow = m.poseTo;
      m.poseDone = true;
    } else if (!m.poseDone) {
      const k = (performance.now() - m.poseT0) / m.poseMs;
      m.poseNow = k >= 1 ? m.poseTo : lerpTransform(m.poseFrom, m.poseTo, smoothstep01(k), shape.restFan);
      if (k >= 1) m.poseDone = true;
      moving = true;
    }
    const pr = poseRef.current;
    if (pr) {
      // Try-it offset and turn, eased or swinging: applied after the pose, along the scene axes, about the posed centre or the pivot.
      const sm = props.simMove;
      const bounce = sm?.offsetSettle;
      for (let a = 0; a < 3; a++) {
        const to = sm?.offset[a] ?? 0;
        if (snap) {
          m.move[a] = to;
          m.moveV[a] = 0;
        } else if (bounce) {
          // A hanger on its spring: the same damped bounce as the spring's stretch, so the two stay joined.
          swing.x = m.move[a]!;
          swing.v = m.moveV[a]!;
          if (stepSwing(swing, to, dt, bounce, SETTLE_EPS_LENGTH)) moving = true;
          m.move[a] = swing.x;
          m.moveV[a] = swing.v;
        } else {
          m.move[a] = damp(m.move[a]!, to, MOVE_RATE, dt);
          m.moveV[a] = 0;
          if (Math.abs(m.move[a]! - to) < 1e-6) m.move[a] = to;
          else moving = true;
        }
      }
      const settle = sm?.settle;
      // A swinging turn goes the short way round to its target; a plain one eases straight there.
      const turnTo = settle ? nearestTurn(m.turn, sm!.deg) : (sm?.deg ?? 0);
      if (snap || props.airfoilSnap) {
        m.turn = turnTo;
        m.turnV = 0;
      } else if (settle) {
        swing.x = m.turn;
        swing.v = m.turnV;
        if (stepSwing(swing, turnTo, dt, settle)) moving = true;
        m.turn = swing.x;
        m.turnV = swing.v;
      } else {
        m.turn = damp(m.turn, turnTo, MOVE_RATE, dt);
        m.turnV = 0;
        if (Math.abs(m.turn - turnTo) < 0.01) m.turn = turnTo;
        else moving = true;
      }
      // pose matrix P; then the whole: T(move) · about c: R · P (c = the pivot, else P's own centre).
      tmpPose.identity();
      if (!isRest(m.poseNow)) applyTransform(tmpPose, m.poseNow, shape.position);
      pr.matrix.makeTranslation(m.move[0], m.move[1], m.move[2]);
      if (m.turn !== 0 && sm) {
        const e = tmpPose.elements;
        const c: Vec3 = sm.pivot ? [sm.pivot[0] - shape.position[0], sm.pivot[1] - shape.position[1], sm.pivot[2] - shape.position[2]] : [e[12]!, e[13]!, e[14]!];
        aboutPivot(pr.matrix, tmpTurn.makeRotationAxis(tmpV.set(sm.axis[0], sm.axis[1], sm.axis[2]), m.turn * DEG2RAD), c);
      }
      pr.matrix.multiply(tmpPose);
      const scalar = props.simScale ?? 1;
      if (m.scalar !== scalar) { m.scalar = scalar; moving = true; }
      pr.matrix.scale(tmpV.setScalar(scalar));
      const place = sm?.place;
      if (place) {
        if (m.placeTarget !== place) {
          m.placeFrom[0] = m.placeNow[0];
          m.placeFrom[1] = m.placeNow[1];
          m.placeFrom[2] = m.placeNow[2];
          m.placeStart = performance.now();
          m.placeTarget = place;
        }
        const t = snap ? 1 : Math.min(1, (performance.now() - m.placeStart) / 500);
        placeDirection(m.placeFrom, place.direction, smoothstep01(t), m.placeNow);
        if (t < 1) moving = true;
        // Absolute placement: the geometry is centred on shape.position inside this group.
        tmpTurn.identity();
        if (place.face === 'centre') {
          placeQuaternion.setFromUnitVectors(tmpV.set(0, 1, 0), placeFacing.set(-m.placeNow[0], -m.placeNow[1], -m.placeNow[2]));
          tmpTurn.makeRotationFromQuaternion(placeQuaternion);
        }
        pr.matrix.copy(tmpTurn).setPosition(
          place.centre[0] + place.radius * m.placeNow[0] - shape.position[0],
          place.centre[1] + place.radius * m.placeNow[1] - shape.position[1],
          place.centre[2] + place.radius * m.placeNow[2] - shape.position[2],
        );
      }
      // Played timeline channels: moves along their axes, then turns about the pivot or where the part's centre now is.
      const play = props.play;
      if (play && play.length > 0) {
        let key = '';
        tmpC[0] = pr.matrix.elements[12]!;
        tmpC[1] = pr.matrix.elements[13]!;
        tmpC[2] = pr.matrix.elements[14]!;
        tmpPlay.identity();
        let dx = 0;
        let dy = 0;
        let dz = 0;
        for (const p of play) {
          if (p.each) continue;
          const pb = runtime.play.get(p.output);
          const v = channelValue(pb?.timeline, p.channel, pb?.t ?? 0) * p.per;
          key += `${v},`;
          if (p.axis) {
            dx += p.axis[0] * v;
            dy += p.axis[1] * v;
            dz += p.axis[2] * v;
          } else if (p.turn && v !== 0) {
            const c: Vec3 = p.pivot ? [p.pivot[0] - shape.position[0], p.pivot[1] - shape.position[1], p.pivot[2] - shape.position[2]] : tmpC;
            aboutPivot(tmpPlay, tmpTurn.makeRotationAxis(tmpV.set(p.turn[0], p.turn[1], p.turn[2]), v * DEG2RAD), c);
          }
        }
        pr.matrix.premultiply(tmpPlay).premultiply(tmpT.makeTranslation(dx, dy, dz));
        if (key !== m.playKey) {
          m.playKey = key;
          moving = true;
        }
      }
      // Shift (docs/38 §4.3): to the model's slot on a lifted arc after its stagger delay; a part the model hides stays where it is.
      const sh = props.shift;
      if (sh || !m.shiftDone || m.shiftNow[0] !== 0 || m.shiftNow[1] !== 0 || m.shiftNow[2] !== 0) {
        const to = sh?.target ?? ZERO3;
        const jump = snap || props.fillStill === true || prefersReducedMotion();
        const changed = (sh?.shown ?? true) && (to[0] !== m.shiftTo[0] || to[1] !== m.shiftTo[1] || to[2] !== m.shiftTo[2]);
        if (changed) {
          // Out of sight (faded away) or a jump: straight there; else from where it is now, after its place in the stagger.
          const still = jump || m.fade < 0.004 || (sh?.ease ?? 0) <= 0;
          for (let a = 0; a < 3; a++) {
            m.shiftFrom[a] = still ? to[a]! : m.shiftNow[a]!;
            m.shiftTo[a] = to[a]!;
          }
          m.shiftDelay = still ? 0 : (sh?.delay ?? 0);
          m.shiftT0 = performance.now() + m.shiftDelay * 1000;
          m.shiftMs = still ? 0 : (sh?.ease ?? 0) * 1000;
          m.shiftLift = sh?.lift ?? 0;
          m.shiftDone = false;
        } else if (jump && !m.shiftDone) m.shiftMs = 0;
        if (!m.shiftDone) {
          const k = m.shiftMs <= 0 ? 1 : (performance.now() - m.shiftT0) / m.shiftMs;
          shiftPoint(m.shiftFrom, m.shiftTo, k, k >= 1 ? 0 : m.shiftLift, m.shiftNow);
          if (k >= 1) m.shiftDone = true;
          moving = true;
        }
        pr.matrix.premultiply(tmpT.makeTranslation(m.shiftNow[0], m.shiftNow[1], m.shiftNow[2]));
        const reading = props.fillBridge?.shifts.get(part.id);
        if (sh && props.fillBridge) {
          if (reading) {
            for (let a = 0; a < 3; a++) {
              reading.offset[a] = m.shiftNow[a]!;
              reading.target[a] = m.shiftTo[a]!;
            }
            reading.shown = handle.visible;
            reading.delay = m.shiftDelay;
          } else props.fillBridge.shifts.set(part.id, { offset: [...m.shiftNow], target: [...m.shiftTo], shown: handle.visible, delay: m.shiftDelay });
        }
      }
      const mechanism = runtime.mechanismParts.get(part.id);
      if (mechanism) {
        // The outer group keeps its authored centre and display explode. Inside it,
        // apply the physical rigid delta about world points, without scaling a rod.
        pr.matrix.makeTranslation(-shape.position[0], -shape.position[1], -shape.position[2])
          .multiply(mechanism.matrix).multiply(tmpT.makeTranslation(...shape.position));
        const e = pr.matrix.elements;
        const h = props.anchorHalf;
        handle.half[0] = Math.abs(e[0]!) * h[0] + Math.abs(e[4]!) * h[1] + Math.abs(e[8]!) * h[2];
        handle.half[1] = Math.abs(e[1]!) * h[0] + Math.abs(e[5]!) * h[1] + Math.abs(e[9]!) * h[2];
        handle.half[2] = Math.abs(e[2]!) * h[0] + Math.abs(e[6]!) * h[1] + Math.abs(e[10]!) * h[2];
        if (g) {
          tmpM.makeTranslation(g.position.x, g.position.y, g.position.z).multiply(pr.matrix)
            .multiply(tmpT.makeTranslation(-shape.position[0], -shape.position[1], -shape.position[2]));
          tmpM.toArray(mechanism.reading.matrix);
          if (mechanism.restEndpoints && mechanism.reading.endpoints) {
            for (let i = 0; i < 2; i++) {
              tmpV.copy(mechanism.restEndpoints[i]!).applyMatrix4(tmpM);
              tmpV.toArray(mechanism.reading.endpoints[i]!);
            }
          }
        }
      }
      if (props.simScale !== undefined && props.fillBridge) {
        const e = pr.matrix.elements;
        let reading = props.fillBridge.scales.get(part.id);
        if (!reading) { reading = { target: props.simScale, actual: [1, 1, 1] }; props.fillBridge.scales.set(part.id, reading); }
        reading.target = props.simScale;
        reading.actual[0] = Math.hypot(e[0]!, e[1]!, e[2]!);
        reading.actual[1] = Math.hypot(e[4]!, e[5]!, e[6]!);
        reading.actual[2] = Math.hypot(e[8]!, e[9]!, e[10]!);
        const k = props.simScale;
        const h = props.anchorHalf;
        handle.half[0] = Math.abs(e[0]!) * h[0] + Math.abs(e[4]!) * h[1] + Math.abs(e[8]!) * h[2];
        handle.half[1] = Math.abs(e[1]!) * h[0] + Math.abs(e[5]!) * h[1] + Math.abs(e[9]!) * h[2];
        handle.half[2] = Math.abs(e[2]!) * h[0] + Math.abs(e[6]!) * h[1] + Math.abs(e[10]!) * h[2];
        handle.radius = props.anchorRadius * k;
      }
      pr.matrixWorldNeedsUpdate = true;
      // The label anchor follows the pose.
      const move = (rest: readonly number[], out: Vec3) => {
        tmpV.set(rest[0]!, rest[1]!, rest[2]!).applyMatrix4(pr.matrix);
        out[0] = tmpV.x;
        out[1] = tmpV.y;
        out[2] = tmpV.z;
      };
      // A bent strip's anchor rides on its centre line.
      const bentAnchor = (rest: Vec3): readonly number[] => {
        if (!bendable) return rest;
        curvePoint(bendable.curve, bendable.axis, rest[bendable.axis.index]! * bendable.axis.sign, tmpBend);
        tmpBent[0] = rest[0];
        tmpBent[2] = rest[2];
        tmpBent[bendable.axis.index] = tmpBend[bendable.axis.index]!;
        tmpBent[1] = rest[1] + tmpBend[1];
        return tmpBent;
      };
      // (A skinned part measures its anchor from the skinned bounds below.)
      if (!handle.skinned) {
        move(bentAnchor(props.anchorPoint), handle.point);
        move(bentAnchor(props.anchorOffset), handle.offset);
      }
    }

    // Animations (about their pivots) and the fan they or the pose give a folding wing.
    let fan = m.poseNow.fan ?? shape.restFan;
    const anim = animRef.current;
    const scaled = !shape.fibre && !exerciseMask && (c > 0 || contractChanged);
    if (anim && (props.animations.length > 0 || scaled)) {
      anim.matrix.identity();
      const running = runtime.energy > 0;
      if (running && !m.wasRunning) m.runStart = runtime.phase;
      m.wasRunning = running;
      props.animations.forEach((a, i) => {
        if (isEach(a)) return; // per copy, below
        // Try-it: an animation switched off eases out; a rotate with a bound speed integrates its own angle.
        const sim = props.animSim?.get(a.id);
        const onTarget = sim?.enabled === false ? 0 : 1;
        const acoustic = runtime.sound.markerIds.has(a.id);
        m.on[i] = snap || acoustic ? onTarget : damp(m.on[i] ?? 1, onTarget, 6, dt);
        if (Math.abs(m.on[i]! - onTarget) < 0.003) m.on[i] = onTarget;
        else moving = true;
        const always = !a.whenRun;
        if ((!always && runtime.energy === 0 && !acoustic) || m.on[i] === 0) return;
        // Paced by an `hz` binding (lib/sim/hz.ts): its own integrated phase, as the animation's own time.
        const paced = runtime.clocks.get(a.id);
        const t = paced?.paced ? clockTime(a, paced.cycles) : always ? runtime.elapsed : runtime.phase;
        const k = (always || acoustic ? 1 : runtime.energy) * m.on[i]!;
        if (a.kind === 'rotate' && sim?.rpm !== undefined) {
          m.angle[i] = (m.angle[i]! + dt * k * (sim.rpm / 60) * 2 * Math.PI) % (2 * Math.PI);
          aboutPivot(anim.matrix, tmpM.makeRotationFromQuaternion(tmpQ.setFromAxisAngle(axes[i]!, m.angle[i]!)), pivots[i]!);
          return;
        }
        if (a.kind === 'sequence') {
          // A one-shot clip plays from the start of each run (always-on ones from load) and holds its last key.
          const time = a.loop || always ? t : Math.min(t - m.runStart, sequenceLength(a.keys));
          const clip = sampleSequence(a.keys, time, a.loop, a.pivot);
          const eased = k < 1 ? lerpTransform(restTransform(), clip, k, shape.restFan) : clip;
          applyTransform(anim.matrix, eased, shape.position);
          if (eased.fan !== null) fan = eased.fan;
          return;
        }
        if (a.kind === 'pulse') {
          animationScale3(a, t, k, tmpS3);
          aboutPivot(anim.matrix, tmpM.makeScale(tmpS3[0], tmpS3[1], tmpS3[2]), pivots[i]!);
          return;
        }
        if (a.kind === 'contract') return; // MotionDriver: runtime.contract
        const angle = animationAngle(a, t, k);
        if (angle !== 0) aboutPivot(anim.matrix, tmpM.makeRotationFromQuaternion(tmpQ.setFromAxisAngle(axes[i]!, angle)), pivots[i]!);
      });
      if (scaled && c > 0) {
        contractScale(props.anchorHalf, c, undefined).forEach((v, i) => (tmpS3[i] = v));
        aboutPivot(anim.matrix, tmpM.makeScale(tmpS3[0], tmpS3[1], tmpS3[2]), props.anchorOffset);
      }
      anim.matrixWorldNeedsUpdate = true;
      if (part.labelMoves && poseRef.current) {
        for (const [rest, out] of [[props.anchorPoint, handle.point], [props.anchorOffset, handle.offset]] as const) {
          tmpV.set(rest[0], rest[1], rest[2]).applyMatrix4(anim.matrix).applyMatrix4(poseRef.current.matrix).toArray(out);
        }
      }
      if (props.castShadow && runtime.energy > 0) runtime.shadowDirty = true;
    }
    // `each` animations: every copy about its own centre, written into the instance matrices.
    if (eachPieces.length > 0) {
      tmpEach.identity();
      let active = false;
      // Played turns of every copy about its own centre (a car's wheels).
      for (const p of props.play ?? []) {
        if (!p.each || !p.turn) continue;
        const pb = runtime.play.get(p.output);
        const v = channelValue(pb?.timeline, p.channel, pb?.t ?? 0) * p.per;
        if (v !== 0) tmpEach.multiply(tmpM.makeRotationFromQuaternion(tmpQ.setFromAxisAngle(tmpV.set(p.turn[0], p.turn[1], p.turn[2]), v * DEG2RAD)));
        active = true;
      }
      props.animations.forEach((a, i) => {
        if (!isEach(a)) return;
        const always = !a.whenRun;
        if (!always && runtime.energy === 0 && !runtime.sound.markerIds.has(a.id)) return;
        // Paced by an `hz` binding (lib/sim/hz.ts): its own integrated phase, as the animation's own time.
        const paced = runtime.clocks.get(a.id);
        const t = paced?.paced ? clockTime(a, paced.cycles) : always ? runtime.elapsed : runtime.phase;
        const k = always || runtime.sound.markerIds.has(a.id) ? 1 : runtime.energy;
        if (a.kind === 'pulse') {
          animationScale3(a, t, k, tmpS3);
          tmpEach.multiply(tmpM.makeScale(tmpS3[0], tmpS3[1], tmpS3[2]));
          active = true;
          return;
        }
        const angle = animationAngle(a, t, k);
        if (angle !== 0) tmpEach.multiply(tmpM.makeRotationFromQuaternion(tmpQ.setFromAxisAngle(axes[i]!, angle)));
        active = true;
      });
      if (active || m.eachMoved || snap) {
        for (const piece of eachPieces) {
          const mesh = pieces.current.get(piece);
          if (!(mesh instanceof InstancedMesh)) continue;
          piece.matrices!.forEach((rest, j) => {
            const c = piece.pivots![j]!;
            tmpInst.makeTranslation(c[0], c[1], c[2]).multiply(tmpEach);
            tmpInst.multiply(tmpT.makeTranslation(-c[0], -c[1], -c[2])).multiply(rest);
            mesh.setMatrixAt(j, tmpInst);
          });
          mesh.instanceMatrix.needsUpdate = true;
        }
        if (props.castShadow) runtime.shadowDirty = true;
      }
      m.eachMoved = active;
    }
    // A stretched coil: the rings slide apart along its axis (lib/stretch.ts); a bounce settles like the hanger's offset.
    const sc = props.stretch;
    if (stretchable) {
      const pb = sc?.channel !== undefined && sc.output !== undefined ? runtime.play.get(sc.output) : undefined;
      const to = !sc ? 0 : sc.channel !== undefined ? channelValue(pb?.timeline, sc.channel, pb?.t ?? 0) * sc.per : sc.target;
      if (snap || sc?.channel !== undefined) {
        m.stretch = to;
        m.stretchV = 0;
      } else if (sc?.settle) {
        swing.x = m.stretch;
        swing.v = m.stretchV;
        if (stepSwing(swing, to, dt, sc.settle, SETTLE_EPS_LENGTH)) moving = true;
        m.stretch = swing.x;
        m.stretchV = swing.v;
      } else {
        m.stretch = damp(m.stretch, to, MOVE_RATE, dt);
        if (Math.abs(m.stretch - to) < 1e-6) m.stretch = to;
        else moving = true;
      }
      if (m.stretch !== m.stretchShown || snap) {
        m.stretchShown = m.stretch;
        for (const { piece, base, t } of stretchable.pieces) {
          const pos = piece.geometry.getAttribute('position') as BufferAttribute;
          stretchPositions(base, t, stretchable.axis, sc?.anchor ?? 'top', m.stretch, pos.array as Float32Array);
          pos.needsUpdate = true;
          const o = pieces.current.get(piece);
          if (o) o.frustumCulled = false;
        }
        if (props.castShadow) runtime.shadowDirty = true;
      }
    }
    for (const f of fans) if (f.fan!.apply(fan) && props.castShadow) runtime.shadowDirty = true;
    // QA (`__atlas.engine.bend`): the strip's middle and free end now, in model coordinates.
    if (bendable && bendShape && props.fillBridge && g && pr && anim) {
      const at = (s: number, out: [number, number, number]) => {
        curvePoint(bendable.curve, bendable.axis, s, tmpBend);
        tmpV.set(tmpBend[0], tmpBend[1], tmpBend[2]).applyMatrix4(anim.matrix).applyMatrix4(pr.matrix).add(g.position);
        out[0] = tmpV.x;
        out[1] = tmpV.y;
        out[2] = tmpV.z;
      };
      const reading = props.fillBridge.bends.get(part.id) ?? { value: 0, mid: [0, 0, 0], tip: [0, 0, 0], length: 0, shown: false };
      reading.value = bendable.curve.value;
      reading.length = m.bendLength;
      reading.shown = handle.visible;
      at(0, reading.mid);
      at(bendShape.mode === 'cantilever' ? bendShape.clamp! + bendShape.reach! : bendable.length / 2, reading.tip);
      props.fillBridge.bends.set(part.id, reading);
    }
    if (moving) {
      runtime.moved++;
      if (props.castShadow) runtime.shadowDirty = true;
    }

    // A skinned part's anchor follows its skinned bounds while the bones move (sampled, every few frames).
    m.frame++;
    const sk = handle.skinned;
    if (sk && m.skinMoved !== runtime.bonesMoved && (m.frame % SKIN_ANCHOR_EVERY === 0 || runtime.bonesMoved === 0)) {
      m.skinMoved = runtime.bonesMoved;
      if (g) updateSkinAnchor(sk, skinSamples, runtime.root, g.position, handle, () => keepAnimating(state.invalidate));
    } else if (sk && m.skinMoved !== runtime.bonesMoved) keepAnimating(state.invalidate); // the last pose still needs measuring

    if (moving || m.fade !== targetFade || m.base !== targetBase || m.aside !== asideTarget || m.sel !== selTarget || m.tint !== tintTarget || m.simTint !== simTarget || m.glow !== glowTarget)
      keepAnimating(state.invalidate);
    // Read by SpanDriver after every PartNode has consumed this frame's pose,
    // timeline and shift. The primitive's authored local points share this frame.
    if (g && pr && anim) handle.attachmentMatrix.makeTranslation(g.position.x, g.position.y, g.position.z).multiply(pr.matrix).multiply(anim.matrix);
  });

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    // A drag that ends over a part is an orbit, not a pick.
    if (!pickable || e.delta > 6) return;
    e.stopPropagation();
    props.onSelect(part.id);
  };
  const onPointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (!pickable) return;
    e.stopPropagation();
    if (e.pointerType !== 'touch') props.onHover(part.id);
  };
  const onPointerOut = () => {
    if (props.hovered) props.onHover(null);
  };
  const cancelPress = () => {
    if (press.current.timer) clearTimeout(press.current.timer);
    press.current.timer = null;
  };
  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== 'touch' || !pickable || isLabelGestureEvent(e.nativeEvent)) return;
    e.stopPropagation();
    cancelPress();
    press.current.x = e.nativeEvent.clientX;
    press.current.y = e.nativeEvent.clientY;
    press.current.timer = setTimeout(() => {
      press.current.timer = null;
      props.onSelect(part.id);
    }, LONG_PRESS_MS);
  };
  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!press.current.timer) return;
    const dx = e.nativeEvent.clientX - press.current.x;
    const dy = e.nativeEvent.clientY - press.current.y;
    if (dx * dx + dy * dy > 100) cancelPress();
  };
  const handlers = {
    onClick,
    onPointerOver,
    onPointerOut,
    onPointerDown,
    onPointerMove,
    onPointerUp: cancelPress,
    onPointerCancel: cancelPress,
    onPointerLeave: cancelPress,
    userData: { partId: part.id },
  };

  return (
    <group ref={posRef} position={shape.position}>
      <group ref={poseRef} matrixAutoUpdate={false}>
        <group ref={animRef} matrixAutoUpdate={false}>
          <group quaternion={shape.quaternion} scale={shape.scale}>
            {shape.pieces.map((piece, i) => (
              <Piece
                key={i}
                piece={piece}
                material={piece.lines && lineMat ? lineMat : (pms[piece.slot ?? 0] ?? pms[0]!).material}
                castShadow={props.castShadow && !piece.lines && !shape.surfaces?.[piece.slot ?? 0]?.source.transparent}
                register={register}
                handlers={handlers}
                instances={piece.filings ? (props.filings ?? null) : null}
              />
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
