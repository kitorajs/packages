import { Axis, Direction, DropPosition, Edge } from "./vocabulary.js";
import { Point, Rect } from "./geometry.js";
//#region src/core/collision.d.ts
/** One candidate target as the detector sees it: an id and its measured rect. */
export interface CollisionTarget {
  readonly id: string;
  readonly rect: Rect;
}
/** Everything a detector may use. */
export interface CollisionInput {
  /** The pointer (or the keyboard / scripted cursor). */
  readonly pointer: Point;
  /** The dragged box after modifiers; a zero-size rect at the pointer when the source has no box. */
  readonly dragRect: Rect;
  /** Only targets that accept this source; the engine filters before calling. */
  readonly targets: readonly CollisionTarget[];
  /** Sign of the last movement per axis (-1, 0, 1): what direction-biased detection reads. */
  readonly direction: Point;
  /** The target the drag was over on the previous pass, or null. */
  readonly previous: string | null;
}
/** One hit. `value` is the detector's own score, only meaningful within one detector's result. */
export interface Collision {
  readonly id: string;
  readonly value: number;
}
/** A collision strategy: hits ordered best first; empty = over nothing (D54: any function of this shape plugs in). */
export type CollisionDetector = (input: CollisionInput) => readonly Collision[];
/**
 * Targets containing the pointer, smallest first (D51, the default). Smallest
 * first puts the innermost of nested targets ahead, and the value is the area
 * so a caller can see why.
 */
export declare const pointerWithin: CollisionDetector;
/**
 * `pointerWithin`, plus a slack for the gaps between items: targets
 * within `slack` px of the pointer that are smaller than the innermost target
 * under it (or any, when it is under none) count first, nearest first. A list with `gap-1` then never drops to "over nothing" while
 * the pointer crosses between two rows (no flicker of the opened gap), yet a
 * pointer clearly outside the list still hits nothing, so a drop there still
 * goes home (D62). The sortable presets use it with the list's gap.
 */
export declare function pointerNear(slack: number): CollisionDetector;
/**
 * Targets the dragged box overlaps, by overlap ratio (overlap area / target
 * target area), largest first (D52). Good for free canvases and grids where the
 * pointer may sit outside the box being dragged.
 */
export declare const rectIntersection: CollisionDetector;
/** Every target, by distance from the dragged box's centre to its centre, nearest first (D52). Never empty while targets exist. */
export declare const closestCenter: CollisionDetector;
/** Every target, by the summed distance of matching corners, nearest first (D52): steadier than centres for items of mixed size. */
export declare const closestCorners: CollisionDetector;
/**
 * Wraps a detector so a target behind the direction of motion cannot steal the
 * drag from the current one (D53). While moving down, a hit whose centre is
 * above the dragged box's centre is dropped unless it is the current target;
 * same per axis. If that empties the list the base result stands, so the bias
 * only ever removes flicker, never all targets.
 */
export declare function directionBiased(base: CollisionDetector): CollisionDetector;
/** The edge of `rect` nearest `point`, among `edges` (D55). Ties go to the earlier edge in `edges`. */
export declare function closestEdge(rect: Rect, point: Point, edges: readonly Edge[]): Edge | null;
/** How an item target splits its box into before / inside / after. */
export interface PositionOptions {
  /** The list's axis: `y` compares against the top/bottom halves, `x` against left/right. */
  readonly axis: Axis;
  /**
   * Fraction (0 to 0.5) of the box, on each side of its middle, that means
   * `inside` (combine, reparent). 0 (the default) = no inside zone: the box is
   * split at its midline into before / after.
   */
  readonly insideBand?: number;
  /** `rtl` mirrors a horizontal list: the right half is `before` (D48). */
  readonly direction?: Direction;
}
/** Largest legal `insideBand`: half the box on each side of the middle is the whole box. */
export declare const MAX_INSIDE_BAND = 0.5;
/**
 * The drop position `point` means on an item target's `rect`. Pure maths: the
 * fraction along the axis, then the band. Out-of-range bands clamp to [0, 0.5].
 */
export declare function positionInRect(rect: Rect, point: Point, options: PositionOptions): DropPosition;
//#endregion