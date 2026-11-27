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
/** The origin, and the "no offset" transform. */
export declare const ORIGIN: Point;
/** True when `p` is inside `r`; the right and bottom edges are exclusive, so adjacent rects never both contain a point. */
export declare function containsPoint(r: Rect, p: Point): boolean;
/** The centre of `r`. */
export declare function rectCenter(r: Rect): Point;
/** The four corners of `r`, top-left clockwise; closest-corners collision compares them pairwise. */
export declare function rectCorners(r: Rect): readonly Point[];
/** Euclidean distance between two points. */
export declare function distance(a: Point, b: Point): number;
/** `r` moved by `offset`. */
export declare function translateRect(r: Rect, offset: Point): Rect;
/** Area of the overlap of `a` and `b` (0 when they do not touch). */
export declare function intersectionArea(a: Rect, b: Rect): number;
/** A zero-size rect at `p`: the dragged "rect" when the source has no measured box (a file, a scripted drag). */
export declare function pointRect(p: Point): Rect;
/** `a - b`, component-wise. */
export declare function subtract(a: Point, b: Point): Point;
/** `a + b`, component-wise. */
export declare function add(a: Point, b: Point): Point;
//#endregion