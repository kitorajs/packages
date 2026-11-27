//#region src/core/swipe.d.ts
/** The direction a drawer is dismissed in: the edge it slides off toward. */
export type SwipeDirection = "up" | "down" | "left" | "right";
/** Movement under this many px never counts as a dismissal, whatever the popup's size. */
export declare const SWIPE_MIN_THRESHOLD = 10;
/** A release at or above this speed (px per ms) in the dismiss direction closes, however short the drag. */
export declare const SWIPE_FAST_VELOCITY = 0.5;
/** With snap points, a release at or above this speed moves toward the next point. */
export declare const SNAP_VELOCITY_THRESHOLD = 0.5;
/** Converts a snap release's speed (px per ms) to px of extra travel. */
export declare const SNAP_VELOCITY_MULTIPLIER = 300;
/** Speeds above this are treated as this when projecting a snap release. */
export declare const MAX_SNAP_VELOCITY = 4;
/** Release animation: speed range (px per ms) the exit duration is derived from. */
export declare const MIN_SWIPE_RELEASE_VELOCITY = 0.2;
/** Release animation: the top of the speed range (px per ms); faster releases count as this. */
export declare const MAX_SWIPE_RELEASE_VELOCITY = 4;
/** Release animation: duration range in ms, and the range of the 0.1 to 1 scalar CSS reads as `--drawer-swipe-strength`. */
export declare const MIN_SWIPE_RELEASE_DURATION_MS = 80;
/** Release animation: the longest exit duration in ms. */
export declare const MAX_SWIPE_RELEASE_DURATION_MS = 360;
/** Release animation: the smallest `--drawer-swipe-strength` scalar (the fastest exit). */
export declare const MIN_SWIPE_RELEASE_SCALAR = 0.1;
/** Release animation: the largest `--drawer-swipe-strength` scalar (the slowest exit). */
export declare const MAX_SWIPE_RELEASE_SCALAR = 1;
/** A change of mind: moving back this many px from the furthest point cancels a single-direction swipe. */
export declare const SWIPE_REVERSE_CANCEL_THRESHOLD = 10;
/** Speed is measured over at least this long a stretch of the whole gesture (ms), so a one-frame flick is not infinite. */
export declare const MIN_VELOCITY_DURATION_MS = 50;
/** And over at least this long between two drag samples (ms). */
export declare const MIN_RELEASE_VELOCITY_DURATION_MS = 16;
/** A last drag sample older than this (ms) at release means the pointer stopped: the release speed is 0. */
export declare const MAX_RELEASE_VELOCITY_AGE_MS = 80;
/** A press must move this far (px) before it counts as a drag at all. */
export declare const MIN_DRAG_THRESHOLD = 1;
/** Whether `direction` is on the horizontal axis (`left` or `right`). */
export declare function isHorizontalDirection(direction: SwipeDirection): boolean;
/** How far the pointer moved toward `direction`: positive is toward it, negative away. */
export declare function swipeDisplacement(direction: SwipeDirection | undefined, deltaX: number, deltaY: number): number;
/** The dismiss distance for a popup of `size` px along the swipe axis: half of it, never under the minimum. */
export declare function swipeDismissThreshold(size: number): number;
/** Which directions a gesture accepts. */
export interface AllowedDirections {
  readonly left: boolean;
  readonly right: boolean;
  readonly up: boolean;
  readonly down: boolean;
}
/** The allowed-directions record for a list of directions. */
export declare function allowedDirections(directions: readonly SwipeDirection[]): AllowedDirections;
/** Movement away from every allowed direction is damped to a square root, so the popup resists instead of following the pointer. */
export declare function dampSwipeDelta(deltaX: number, deltaY: number, allowed: AllowedDirections): {
  readonly x: number;
  readonly y: number;
};
/** Which axis a gesture on a drawer that accepts both locks to, from the first real movement. */
export declare function lockAxis(deltaX: number, deltaY: number): "horizontal" | "vertical";
/**
 * The direction a movement points to, given the axis lock (when the gesture accepts both axes). `undefined`
 * for no movement on the locked axis, and for no movement at all (the first move of a gesture re-bases its start, so its delta is 0: reading that as `left` would
 * commit a toast that accepts both `left` and `right` to the wrong one; Base UI's has this quirk).
 */
export declare function candidateDirection(deltaX: number, deltaY: number, lock: "horizontal" | "vertical" | null): SwipeDirection | undefined;
/** Whether the gesture accepts `direction`. */
export declare function isDirectionAllowed(direction: SwipeDirection, allowed: AllowedDirections): boolean;
/** Swipe progress 0 to 1: how far toward the edge, as a share of the popup's size (scaled by its current scale). */
export declare function swipeProgress(displacement: number, size: number, scale?: number): number;
/** Speed (px per ms) over the whole gesture, with a floor on the duration so a quick flick is finite. */
export declare function gestureVelocity(deltaX: number, deltaY: number, durationMs: number): {
  readonly x: number;
  readonly y: number;
};
/** One drag position (px offset from the start) at `time` (ms). */
export interface DragSample {
  /** The horizontal offset, in px. */
  readonly x: number;
  /** The vertical offset, in px. */
  readonly y: number;
  /** The event timestamp, in ms. */
  readonly time: number;
}
/** Tracks drag samples to give the pointer's speed at release. */
export interface VelocityTracker {
  /** Records the drag offset at `time` (ms, a valid event timestamp). */
  record(x: number, y: number, time: number | null): void;
  /** The speed at release: the latest sample-to-sample speed, replaced by the speed since the last sample when that is fresh, 0 when the pointer had stopped. */
  release(x: number, y: number, endTime: number | null): {
    readonly x: number;
    readonly y: number;
  };
  /** Forgets every sample, for the next gesture. */
  reset(): void;
}
/** Creates a velocity tracker with no samples. */
export declare function createVelocityTracker(): VelocityTracker;
/** What `shouldDismissOnRelease` needs: the gesture's direction, travel, average speed and the popup's size. */
export interface ReleaseInput {
  /** The direction the gesture went. `undefined`: it never committed to one, so nothing closes. */
  readonly direction: SwipeDirection | undefined;
  readonly deltaX: number;
  readonly deltaY: number;
  /** Average speed over the gesture. */
  readonly velocityX: number;
  readonly velocityY: number;
  /** The popup's size along the swipe axis (offsetWidth for left and right, offsetHeight otherwise). */
  readonly size: number;
}
/**
 * A drawer without snap points: does this release dismiss it? Yes when it moved toward the edge and either
 * left fast (average speed at least `SWIPE_FAST_VELOCITY`) or went past half of its size. Moving away from
 * the edge, or no committed direction, never does.
 */
export declare function shouldDismissOnRelease({ direction, deltaX, deltaY, velocityX, velocityY, size }: ReleaseInput): boolean;
/** What `releaseStrength` needs: the gesture's direction, travel and speeds, the popup's size and the snap point offset. */
export interface ReleaseStrengthInput {
  readonly direction: SwipeDirection | undefined;
  readonly deltaX: number;
  readonly deltaY: number;
  readonly velocityX: number;
  readonly velocityY: number;
  readonly releaseVelocityX: number;
  readonly releaseVelocityY: number;
  /** The popup's size along the swipe axis. */
  readonly size: number;
  /** The active snap point's offset (px the popup sits below its full height); 0 without snap points. */
  readonly snapPointOffset: number;
}
/**
 * The 0.1 to 1 scalar a dismissing release writes as `--drawer-swipe-strength`: a fast flick gets a short
 * exit, a slow drag past the threshold a long one. `null` when the release has no outward speed to speak of
 * (CSS then keeps its default of 1).
 */
export declare function releaseStrength(input: ReleaseStrengthInput): number | null;
/** A snap point as the host writes it: 0 to 1 is a share of the viewport height, above 1 is px, `"320px"` and `"20rem"` are lengths. */
export type SnapPointValue = number | string;
/** A snap point resolved against the viewport and the popup: its height and its offset. */
export interface ResolvedSnapPoint {
  /** The snap point as the host wrote it. */
  readonly value: SnapPointValue;
  /** How tall the popup shows at this point (px). */
  readonly height: number;
  /** How far the popup sits below its full height at this point (px): what `--drawer-snap-point-offset` carries. */
  readonly offset: number;
}
/** A snap point in px, or `null` when it cannot be read (unknown unit, not finite, no viewport). */
export declare function resolveSnapPointValue(snapPoint: SnapPointValue, viewportHeight: number, rootFontSize: number): number | null;
/** The sizes snap points resolve against, in px. */
export interface SnapMeasure {
  /** The viewport's height. */
  readonly viewportHeight: number;
  /** The popup's full (auto) height. */
  readonly popupHeight: number;
  /** The root font size, for `rem` snap points. */
  readonly rootFontSize: number;
}
/**
 * Every snap point as a height and an offset, clamped to what the popup can show. Points that land within a
 * px of another resolve to one (the LAST of them wins), and an unreadable point is dropped. Empty until the
 * viewport and the popup have a size.
 */
export declare function resolveSnapPoints(snapPoints: readonly SnapPointValue[] | undefined, measure: SnapMeasure): readonly ResolvedSnapPoint[];
/** The point whose height is nearest `height` (the first on a tie), or null for none. */
export declare function findClosestSnapPoint(height: number, points: readonly ResolvedSnapPoint[]): ResolvedSnapPoint | null;
/**
 * The resolved point the active snap point stands for: the exact match, else the nearest point to where the
 * value resolves (a controlled value that is not in the list), else nothing (`null` active: closed).
 */
export declare function resolveActiveSnapPoint(active: SnapPointValue | null | undefined, points: readonly ResolvedSnapPoint[], measure: SnapMeasure): ResolvedSnapPoint | undefined;
/** Offsets span between the highest point and the next one down: swipe progress runs 0 to 1 over this range. */
export declare function snapPointRange(points: readonly ResolvedSnapPoint[]): {
  readonly minOffset: number;
  readonly range: number;
} | null;
/** What a release on a drawer with snap points does: close, settle on a point, or nothing. */
export type SnapRelease =
/** Close the drawer. */
{
  readonly kind: "close";
} |
/** Settle on this snap point. */
{
  readonly kind: "snap";
  readonly value: SnapPointValue;
} |
/** Nothing to decide (no measurable points): the swipe is cleared. */
{
  readonly kind: "none";
};
/** What `decideSnapRelease` needs: the drawer's direction, the vertical travel and speeds, the resolved points and where the drawer sits. */
export interface SnapReleaseInput {
  /** The swipe direction of the drawer: snap points work on `down` and `up` only. */
  readonly swipeDirection: "down" | "up";
  readonly deltaY: number;
  readonly velocityY: number;
  readonly releaseVelocityY: number;
  readonly points: readonly ResolvedSnapPoint[];
  /** Offset of the active point (px below full height); 0 when none. */
  readonly currentOffset: number;
  readonly popupHeight: number;
  /** Move at most to the adjacent point per swipe instead of projecting the fling. */
  readonly sequential: boolean;
}
/**
 * What a release does on a drawer with snap points. The drag target is the current offset plus the drag
 * (clamped to the popup); a fast release projects further (`SNAP_VELOCITY_MULTIPLIER` px per px/ms). The
 * result is the nearest point, or CLOSE when the fully hidden position (offset = popup height) is nearer than
 * any point or the fling was fast and downward. In sequential mode a fast fling past the adjacent point
 * stops at it, and a fast fling past the lowest point closes.
 */
export declare function decideSnapRelease(input: SnapReleaseInput): SnapRelease;
/** Scroll position of a scroll container along one axis: `offset` is scrollTop or scrollLeft, `max` the furthest it goes. */
export interface SwipeScrollMetrics {
  readonly offset: number;
  readonly max: number;
}
/**
 * Whether the drawer is dismissed from the START edge of a scroll container (scrolled to its top for a
 * `down` drawer, to its left for a `right` one) or from its END edge; `null` when the swipe direction is
 * not on this axis, so the container always scrolls.
 */
export declare function dismissFromStartEdge(direction: SwipeDirection, axis: "vertical" | "horizontal"): boolean | null;
/** A press that begins on a scroll container may start a swipe only when the container sits at the edge the swipe starts from. */
export declare function isAtSwipeStartEdge(metrics: SwipeScrollMetrics, axis: "vertical" | "horizontal", direction: SwipeDirection): boolean;
/** A move that began on a scroll container hands over to the swipe when it goes toward dismissal AND the container is at that edge. */
export declare function canSwipeFromScrollEdge(metrics: SwipeScrollMetrics, axis: "vertical" | "horizontal", direction: SwipeDirection, delta: number): boolean;
/**
 * A touch that starts on a drawer containing a cross-axis scroller (a horizontal carousel in a bottom
 * drawer) keeps its native scroll when the gesture is mostly across: at least 6 px across and more than 2 px
 * further across than along.
 */
export declare function shouldPreserveCrossAxisScroll(alongDrawerAxis: number, acrossDrawerAxis: number): boolean;
/** The pending-move variant: whether a swipe may begin from a scroll container's edge given the first moves (`null` when neither axis moved). */
export declare function canSwipeFromScrollEdgeOnPendingMove(scroll: {
  readonly vertical: SwipeScrollMetrics;
  readonly horizontal: SwipeScrollMetrics;
}, deltaX: number, deltaY: number, allowed: AllowedDirections): boolean | null;
//#endregion