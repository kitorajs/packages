import { Axis } from "./vocabulary.js";
import { Point, Rect } from "./geometry.js";
//#region src/core/modifiers.d.ts
/** What a modifier sees. Only `transform` changes between modifiers; the rest is the drag's fixed context. */
export interface ModifierInput {
  /** The offset so far: the raw pointer delta for the first modifier, the previous modifier's output after that. */
  readonly transform: Point;
  /** The pointer now. */
  readonly pointer: Point;
  /** Where the press started. */
  readonly origin: Point;
  /** The source's box at drag start, or null when it has none (a file, a scripted drag without a rect). */
  readonly sourceRect: Rect | null;
}
/** One step of the pipeline: returns the new offset (D85: any function of this shape plugs in). */
export type Modifier = (input: ModifierInput) => Point;
/** Runs `modifiers` left to right, each on the previous one's output. No modifiers = the input transform. */
export declare function applyModifiers(modifiers: readonly Modifier[], input: ModifierInput): Point;
/** One modifier made of several, for passing a preset pipeline around as a single value. */
export declare function composeModifiers(...modifiers: readonly Modifier[]): Modifier;
/** Keeps movement on one axis (D79): `"y"` for a vertical list, `"x"` for a tab strip. */
export declare function lockAxis(axis: Axis): Modifier;
/**
 * Keeps the dragged box inside `bounds()` (D80). `bounds` is read on every move
 * so a scrolling or resizing container stays correct; null = no bounds right
 * now. A box larger than the bounds is pinned to the bounds' top-left.
 * Without a source rect the pointer itself is kept inside.
 */
export declare function restrictToBounds(bounds: () => Rect | null): Modifier;
/** Rounds the offset to multiples of `size` px (D81); `{ x, y }` for different steps per axis. Sizes ≤ 0 leave that axis free. */
export declare function snapToGrid(size: number | Point): Modifier;
/** What part of the dragged box `magneticSnap` aligns with a snap point. */
export declare const SNAP_ANCHORS: readonly ["top-left", "center"];
/** Which point of the dragged box `magneticSnap` aligns: one of `SNAP_ANCHORS`. */
export type SnapAnchor = (typeof SNAP_ANCHORS)[number];
/** Options for `magneticSnap`. */
export interface MagneticSnapOptions {
  /** Candidate points, read on every move (target edges, guides). */
  readonly points: () => readonly Point[];
  /** Snap only when the anchor is within this many px of a point. */
  readonly radius: number;
  /** Which part of the box snaps; default `top-left`. */
  readonly anchor?: SnapAnchor;
}
/**
 * Pulls the box onto the nearest snap point when its anchor is within `radius`
 * (D82), per axis, so it can snap to a vertical guide while moving freely along
 * it. Outside the radius the offset passes through.
 */
export declare function magneticSnap(options: MagneticSnapOptions): Modifier;
/**
 * Centres the dragged box under the pointer (D83), ignoring where on the box
 * the press started. Without a source rect it is a no-op (a point is already
 * under the pointer).
 */
export declare const snapCenterToCursor: Modifier;
//#endregion