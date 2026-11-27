import { PointerKind } from "./vocabulary.js";
import { Point } from "./geometry.js";
//#region src/core/activation.d.ts
/**
 * - `distance`: start once the pointer moved `distance` px (0 = on press). A
 *   click that never moves that far stays a click.
 * - `delay`: start after holding `delay` ms; moving more than `tolerance` px
 *   first aborts, so a touch swipe still scrolls the page (long-press).
 */
export type ActivationConstraint = {
  readonly kind: "distance";
  readonly distance: number;
} | {
  readonly kind: "delay";
  readonly delay: number;
  readonly tolerance: number;
};
/** `pending` = keep waiting; `activate` = start the drag; `abort` = it was a scroll or a click, give the press back. */
export type ActivationVerdict = "pending" | "activate" | "abort";
/** One constraint per pointer kind; a partial map overrides `DEFAULT_ACTIVATION` per kind. */
export type ActivationMap = { readonly [K in PointerKind]: ActivationConstraint; };
/** Mouse and pen: a few px, so a click on a draggable row is not a drag. */
export declare const MOUSE_ACTIVATION_DISTANCE_PX = 3;
/** Touch: long-press length. Long enough that a swipe scrolls, short enough to feel direct (the field's common 200–300 ms). */
export declare const TOUCH_ACTIVATION_DELAY_MS = 250;
/** Touch: finger jitter allowed during the hold before it counts as a scroll. */
export declare const TOUCH_ACTIVATION_TOLERANCE_PX = 5;
/** Starts on press: keyboard, scripted and native drags have already decided they are drags. */
export declare const IMMEDIATE: ActivationConstraint;
/**
 * The defaults: a short delay on touch only, a small distance for
 * mouse and pen, immediate for the rest. A handle that sets
 * `touch-action: none` may opt into immediate touch drags per surface.
 */
export declare const DEFAULT_ACTIVATION: ActivationMap;
/** `DEFAULT_ACTIVATION` with the caller's per-kind overrides on top. */
export declare function resolveActivation(overrides?: Partial<ActivationMap>): ActivationMap;
/** The verdict for a press that started at `start`, is now at `current`, and has been held `elapsedMs`. */
export declare function checkActivation(constraint: ActivationConstraint, start: Point, current: Point, elapsedMs: number): ActivationVerdict;
//#endregion