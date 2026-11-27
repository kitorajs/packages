import { Point } from "./geometry.js";
//#region src/core/smoothing.d.ts
/** Live smoothing weight: 0 = raw input, closer to 1 = heavier lag and smoother line. */
export declare const DEFAULT_STREAMLINE = 0.45;
/** RDP tolerance in world units when a stroke ends. */
export declare const DEFAULT_SIMPLIFY_TOLERANCE = 0.6;
/** The next live point: `input` pulled towards the previous point by `streamline`. */
export declare function streamlinePoint(prev: Point | undefined, input: Point, streamline?: number): Point;
/** Ramer–Douglas–Peucker: drop points closer than `tolerance` to the line through their neighbours. */
export declare function simplify(points: readonly Point[], tolerance?: number): Point[];
/**
 * An SVG path `d` through `points`: straight for one or two points, quadratic curves through the
 * midpoints otherwise. A single point becomes a dot (a zero-length segment, drawn by a round cap).
 */
export declare function smoothPath(points: readonly Point[]): string;
//#endregion