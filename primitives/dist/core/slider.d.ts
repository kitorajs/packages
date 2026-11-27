//#region src/core/slider.d.ts
/** Ascending comparator for `Array.prototype.sort`. */
export declare function ascending(a: number, b: number): number;
/** Decimal places needed to write `num` exactly (`0.25` → 2, `1e-8` → 8, `10` → 0). */
export declare function decimalPrecision(num: number): number;
/** The step grid point (`min + n * step`) nearest `value`, without floating point dust (`0.1 * 3` → `0.3`). */
export declare function roundValueToStep(value: number, step: number, min: number): number;
/** {@link valueToPercent} for every value, each clamped to 0–100. */
export declare function valuesToPercents(values: readonly number[], min: number, max: number): number[];
/** A copy of `array` with `index` replaced, sorted ascending. */
export declare function replaceAt(array: readonly number[], index: number, value: number): number[];
/**
 * The value a thumb takes when a native `<input type=range>` reports `valueInput`: clamped to `[min, max]`,
 * and for a range bound to its neighbours then re-sorted into the whole array.
 */
export declare function sliderValueFor(valueInput: number, index: number, min: number, max: number, range: boolean, values: readonly number[]): number | number[];
/** True when every neighbouring pair of a range is at least `step * minStepsBetweenValues` apart (a single value always is). */
export declare function hasMinimumDistance(values: number | readonly number[], step: number, minStepsBetweenValues: number): boolean;
/** What `getPushedThumbValues` takes. */
export interface PushedThumbInput {
  readonly values: readonly number[];
  readonly index: number;
  readonly nextValue: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly minStepsBetweenValues: number;
  /** Where the thumbs were when the drag began; a pushed thumb returns toward its start when room frees up. */
  readonly initialValues?: readonly number[];
}
/** Move thumb `index` to `nextValue` and push its neighbours along so the minimum distance holds. */
export declare function pushThumbValues({ values, index, nextValue, min, max, step, minStepsBetweenValues, initialValues }: PushedThumbInput): number[];
/** What happens when a dragged thumb meets its neighbour. */
export type ThumbCollisionBehavior = "push" | "swap" | "none";
/** What `resolveThumbCollision` takes. */
export interface ThumbCollisionInput {
  readonly behavior: ThumbCollisionBehavior;
  readonly values: readonly number[];
  readonly currentValues?: readonly number[];
  readonly initialValues?: readonly number[] | null;
  readonly pressedIndex: number;
  readonly nextValue: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly minStepsBetweenValues: number;
}
/** The outcome of moving a thumb: the new value, the thumb that now holds the drag, and whether two thumbs traded places. */
export interface ThumbCollisionResult {
  readonly value: number | number[];
  readonly thumbIndex: number;
  readonly didSwap: boolean;
}
/** Resolve a drag of thumb `pressedIndex` to `nextValue` under a collision behaviour (see {@link ThumbCollisionBehavior}). */
export declare function resolveThumbCollision({ behavior, values, currentValues, initialValues, pressedIndex, nextValue, min, max, step, minStepsBetweenValues }: ThumbCollisionInput): ThumbCollisionResult;
/** Keys a thumb answers to. */
export declare const SLIDER_KEYS: readonly ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"];
/** One of {@link SLIDER_KEYS}. */
export type SliderKey = (typeof SLIDER_KEYS)[number];
/** True for a key a slider thumb handles. */
export declare function isSliderKey(key: string): key is SliderKey;
/** What `sliderKeyValue` takes. */
export interface SliderKeyInput {
  readonly key: SliderKey;
  readonly shiftKey: boolean;
  /** All thumb values, sorted. */
  readonly values: readonly number[];
  readonly index: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly largeStep: number;
  readonly minStepsBetweenValues: number;
  readonly rtl: boolean;
}
/**
 * The value a key press asks for, or `null` for a key that does nothing: arrows move one `step` (`largeStep`
 * with Shift; Right and Left swap under RTL), PageUp and PageDown move `largeStep`, Home and End jump to the
 * ends, a range thumb stopping `step * minStepsBetweenValues` short of its neighbour.
 */
export declare function sliderKeyValue({ key, shiftKey, values, index, min, max, step, largeStep, minStepsBetweenValues, rtl }: SliderKeyInput): number | null;
/** The control's box in the pointer's coordinates. */
export interface SliderRect {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
  readonly width: number;
  readonly height: number;
}
/** What `sliderValueFromPointer` takes. */
export interface SliderPointerInput {
  readonly x: number;
  readonly y: number;
  readonly rect: SliderRect;
  readonly vertical: boolean;
  readonly rtl: boolean;
  /** Border plus padding on the start / end side of the control along the slider axis. */
  readonly offsetStart: number;
  readonly offsetEnd: number;
  /** Half the thumb size for an edge-aligned slider (the thumb stops its centre this far from each end), else 0. */
  readonly insetThumbOffset: number;
  /** Pixels from the pointer to the centre of the thumb being dragged (0 when the track was pressed). */
  readonly thumbCenterOffset: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
}
/** The step-snapped, clamped value under the pointer. Horizontal grows from the left (right under RTL), vertical from the bottom. */
export declare function sliderValueFromPointer({ x, y, rect, vertical, rtl, offsetStart, offsetEnd, insetThumbOffset, thumbCenterOffset, min, max, step }: SliderPointerInput): number;
/**
 * The thumb nearest `pointer` along the slider axis, given each thumb's centre (a later thumb wins a tie, so
 * pressing past two stacked thumbs picks the one that can still move toward the end). `-1` for no thumbs.
 */
export declare function nearestThumbIndex(pointer: number, centres: readonly number[]): number;
/**
 * The `aria-valuetext` a thumb gets when the app gives none: "start range" / "end range" after the value for a
 * two-thumb range, the formatted value when a `format` is set, otherwise nothing (the native range input
 * announces its number).
 */
export declare function defaultValueText(values: readonly number[], index: number, locale: Intl.LocalesArgument | undefined, format: Intl.NumberFormatOptions | undefined): string | undefined;
//#endregion