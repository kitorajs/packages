//#region src/core/geometry.d.ts
/** A point or a 2D offset. */
export interface Point {
  readonly x: number;
  readonly y: number;
}
/** An axis-aligned box, `DOMRect`-compatible on the four fields the core reads. */
export interface Rect {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}
/** A width and a height. */
export interface Size {
  readonly width: number;
  readonly height: number;
}
/** Space reserved at each side of the desktop (a taskbar, a dock, a header), W48. */
export interface Insets {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}
/** No reserved space. */
export declare const NO_INSETS: Insets;
/** Half, for centres; named so the maths reads as intent. */
export declare const HALF = 0.5;
/** The right edge of `r`. */
export declare function rightOf(r: Rect): number;
/** The bottom edge of `r`. */
export declare function bottomOf(r: Rect): number;
/** `value` limited to `[lo, hi]`; when the range is empty (`hi < lo`), `lo` wins, so a minimum is never broken by a maximum. */
export declare function clamp(value: number, lo: number, hi: number): number;
/** `r` moved by `d`. */
export declare function translateRect(r: Rect, d: Point): Rect;
/** `r` shrunk by `insets`; a side never goes negative, so an over-inset desktop is an empty rect, not an inverted one. */
export declare function insetRect(r: Rect, insets: Insets): Rect;
/** True when both rects have the same four numbers (events fire only on a real change). */
export declare function sameRect(a: Rect, b: Rect): boolean;
/** `p - q`. */
export declare function subtract(p: Point, q: Point): Point;
//#endregion