import { XY } from "../core/model.js";
//#region src/dom/wheel.d.ts
/** What a plain wheel does on the canvas: pan, or zoom at the cursor. */
export declare const WHEEL_MODES: readonly ["pan", "zoom"];
/** One of `WHEEL_MODES`. */
export type WheelMode = (typeof WHEEL_MODES)[number];
/** Wheel delta to zoom factor: zoom × exp(-delta × k). */
export declare const WHEEL_ZOOM_K = 0.0015;
/** The same for a trackpad pinch, whose deltas are much smaller. */
export declare const PINCH_ZOOM_K = 0.01;
/** What one wheel event asks for: zoom by `factor` at a point, or pan by a delta. */
export type WheelIntent = {
  readonly type: "zoom";
  readonly factor: number;
  readonly at: XY;
} | {
  readonly type: "pan";
  readonly dx: number;
  readonly dy: number;
};
/** The fields of a wheel event `wheelIntent` reads. */
export interface WheelLike {
  readonly deltaX: number;
  readonly deltaY: number;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly shiftKey: boolean;
}
/** Reads one wheel event; `at` is the cursor relative to the pane. Shift+wheel pans sideways. */
export declare function wheelIntent(e: WheelLike, at: XY, mode?: WheelMode): WheelIntent;
//#endregion