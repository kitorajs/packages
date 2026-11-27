//#region src/core/toast-swipe.d.ts
/** Fraction of the toast's width a slow drag must cover to dismiss. */
export declare const TOAST_SWIPE_DISTANCE_RATIO = 0.4;
/** A flick faster than this (px per ms) dismisses even when short. */
export declare const TOAST_SWIPE_VELOCITY = 0.5;
/** A flick must still travel this far, so a tap with jitter never dismisses. */
export declare const TOAST_SWIPE_MIN_PX = 24;
/** What a lateral swipe on a toast ends in: `dismiss` or `cancel`. */
export declare const TOAST_SWIPE_OUTCOMES: readonly ["dismiss", "cancel"];
/** One of `TOAST_SWIPE_OUTCOMES`. */
export type ToastSwipeOutcome = (typeof TOAST_SWIPE_OUTCOMES)[number];
/** A finished swipe on a toast: its travel, its duration and the toast's width. */
export interface ToastSwipeSample {
  /** Horizontal travel since pointerdown, px (either direction). */
  readonly dx: number;
  /** Vertical travel; a mostly vertical drag is a scroll, never a dismiss. */
  readonly dy: number;
  /** How long the swipe took, ms. */
  readonly elapsedMs: number;
  /** The toast's width, px. */
  readonly width: number;
}
/** Whether a finished swipe dismisses the toast: a mostly vertical drag cancels; otherwise distance or speed decides. */
export declare function toastSwipeOutcome({ dx, dy, elapsedMs, width }: ToastSwipeSample): ToastSwipeOutcome;
/**
 * The same rule when the gesture reports its own average speed (px per ms) instead of a duration, as the shared swipe gesture's release does
 * (`SwipeReleaseInfo.velocityX`), and has already kept a mostly vertical drag from counting.
 */
export declare function toastSwipeOutcomeBySpeed({ dx, speed, width }: {
  readonly dx: number;
  readonly speed: number;
  readonly width: number;
}): ToastSwipeOutcome;
/** Opacity while dragging: fades out as the toast nears the dismiss distance. */
export declare function toastSwipeOpacity(dx: number, width: number): number;
//#endregion