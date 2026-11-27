//#region src/core/geometry.d.ts
/** A point in world units (or screen pixels, where a function says so). */
export interface Point {
  readonly x: number;
  readonly y: number;
}
/** An axis-aligned box: top-left corner plus size. */
export interface Box {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}
/** Make a point from `x` and `y`. */
export declare const point: (x: number, y: number) => Point;
/** The sum `a + b`. */
export declare const add: (a: Point, b: Point) => Point;
/** The difference `a - b`. */
export declare const sub: (a: Point, b: Point) => Point;
/** `a` multiplied by `k`. */
export declare const scale: (a: Point, k: number) => Point;
/** The straight-line distance between `a` and `b`. */
export declare const dist: (a: Point, b: Point) => number;
/** `p` rotated by `angle` radians around `origin`. */
export declare function rotateAround(p: Point, origin: Point, angle: number): Point;
/** The centre of box `b`. */
export declare const center: (b: Box) => Point;
/** A box from two corners in any order (a drag from `a` to `b`). */
export declare function boxFromPoints(a: Point, b: Point): Box;
/** The smallest box around `points`; a zero box at the origin when there are none. */
export declare function boundsOfPoints(points: readonly Point[]): Box;
/** The union of boxes, or null for none. */
export declare function unionBoxes(boxes: readonly Box[]): Box | null;
/** The four corners of `b` rotated by `angle` around its centre, clockwise from top-left. */
export declare function corners(b: Box, angle: number): readonly Point[];
/** The axis-aligned box around `b` once rotated by `angle` around its centre. */
export declare const rotatedBounds: (b: Box, angle: number) => Box;
/** Whether `p` lies inside `b` (edges included). */
export declare const boxContainsPoint: (b: Box, p: Point) => boolean;
/** Whether `inner` lies wholly inside `outer`. */
export declare const boxContainsBox: (outer: Box, inner: Box) => boolean;
/** Whether boxes `a` and `b` overlap or touch. */
export declare const boxesIntersect: (a: Box, b: Box) => boolean;
/** Distance from `p` to the segment `a`–`b`. */
export declare function distToSegment(p: Point, a: Point, b: Point): number;
/** Distance from `p` to an open polyline; Infinity for an empty one. */
export declare function distToPolyline(p: Point, points: readonly Point[]): number;
/** Snap an angle (radians) to the nearest multiple of `step`. */
export declare const snapAngle: (angle: number, step: number) => number;
/** Normalise an angle to (-π, π]. */
export declare function normalizeAngle(angle: number): number;
/** Round to 2 decimals, so saved documents and exported SVG stay short. */
export declare const round2: (n: number) => number;
//#endregion