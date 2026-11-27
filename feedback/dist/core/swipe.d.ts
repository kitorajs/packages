import { ToastSwipeOutcome, ToastSwipeSample } from "@kitora/primitives/core";
//#region src/core/swipe.d.ts
/** Fraction of the toast's width a slow drag must cover to dismiss. */
export declare const SWIPE_DISTANCE_RATIO = 0.4;
/** A flick faster than this (px per ms) dismisses even when short. */
export declare const SWIPE_VELOCITY = 0.5;
/** A flick must still travel this far, so a tap with jitter never dismisses. */
export declare const SWIPE_MIN_PX = 24;
/** What a swipe on release can lead to: the toast is dismissed or snaps back. */
export declare const SWIPE_OUTCOMES: readonly ["dismiss", "cancel"];
/** One of {@link SWIPE_OUTCOMES}. */
export type SwipeOutcome = ToastSwipeOutcome;
/** One swipe as a renderer measures it on release: distance, duration and the toast's width. */
export type SwipeSample = ToastSwipeSample;
/** Whether a released swipe dismisses the toast: a drag past {@link SWIPE_DISTANCE_RATIO} of its width, or a quick flick of at least {@link SWIPE_MIN_PX}. */
export declare const swipeOutcome: (sample: SwipeSample) => SwipeOutcome;
/** Opacity while dragging: fades out as the toast nears the dismiss distance. */
export declare const swipeOpacity: (dx: number, width: number) => number;
/** The same rule for a gesture that reports its own average speed (px per ms), as the primitives' shared swipe does. */
export declare const swipeOutcomeBySpeed: (sample: {
  readonly dx: number;
  readonly speed: number;
  readonly width: number;
}) => SwipeOutcome;
/** The directions a kit toast can be swiped away in: the two lateral ones and the two vertical edges. */
export declare const TOAST_SWIPE_DIRECTIONS: readonly ["left", "right", "up", "down"];
/** One of {@link TOAST_SWIPE_DIRECTIONS}. */
export type ToastSwipeDirection = (typeof TOAST_SWIPE_DIRECTIONS)[number];
/** Today's gesture: a sideways swipe in either direction. */
export declare const LATERAL_SWIPE_DIRECTIONS: readonly ToastSwipeDirection[];
/**
 * A toaster's `swipeDirections` option: a fixed list, or `"auto"`, which is the lateral pair plus the edge the stack sits on (down for a bottom stack, up for a top
 * one) under a coarse pointer, the way a phone user flicks a notification off the screen (Sonner's, Base UI's `swipeDirection`). Opt-in: the default stays lateral.
 */
export type ToastSwipeOption = readonly ToastSwipeDirection[] | "auto";
/** The screen edge a stack at `position` sits on, as the direction that swipes a toast off it. */
export declare function edgeSwipeDirection(position: string): ToastSwipeDirection;
/** The directions a toast at `position` takes for `option`; `coarse` is whether the primary pointer is coarse (a touch screen). Pure, so it is tested without a device. */
export declare function resolveSwipeDirections(option: ToastSwipeOption, position: string, coarse: boolean): readonly ToastSwipeDirection[];
//#endregion