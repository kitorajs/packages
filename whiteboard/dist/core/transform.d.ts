import { Box, Point } from "./geometry.js";
import { PathShape, Shape } from "./shapes.js";
//#region src/core/transform.d.ts
/** The eight resize handles, by compass point. */
export declare const RESIZE_HANDLES: readonly ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
/** One of the eight resize handles, named by compass point. */
export type ResizeHandle = (typeof RESIZE_HANDLES)[number];
/** Unit direction of each handle from the box centre. */
export declare const HANDLE_DIR: { readonly [H in ResizeHandle]: Point; };
/** CSS cursor per handle for an unrotated box. */
export declare const HANDLE_CURSOR: { readonly [H in ResizeHandle]: string; };
/** Rotation snaps to this step while Shift is held. */
export declare const ROTATE_SNAP: number;
/** World position of a handle on a box rotated by `rotation`. */
export declare function handlePoint(box: Box, rotation: number, handle: ResizeHandle): Point;
/** The axis-aligned bounds of several shapes, or null for none. */
export declare const selectionBounds: (shapes: readonly Shape[]) => Box | null;
/** Translate shapes by `delta`. */
export declare const moveShapes: (shapes: readonly Shape[], delta: Point) => Shape[];
/** Lock a drag delta to its dominant axis (Shift while moving). */
export declare const constrainAxis: (d: Point) => Point;
/**
 * The new unrotated box when `handle` of `box` is dragged to `local` (pointer already in the box's
 * unrotated frame). The opposite side stays put; sides never cross (they stop at MIN_SIZE). With
 * `keepAspect` a corner scales both sides by the larger factor.
 */
export declare function resizeBox(box: Box, handle: ResizeHandle, local: Point, keepAspect: boolean): Box;
/**
 * Resize one shape by a handle, honouring its rotation: the pointer is taken into the shape's frame,
 * the box resized there, and the new centre placed so the opposite handle does not move on screen.
 */
export declare function resizeShape(s: Shape, handle: ResizeHandle, pointer: Point, keepAspect: boolean): Shape;
/** Resize a selection by its axis-aligned bounds: every shape's centre and size scale with the box. */
export declare function resizeSelection(shapes: readonly Shape[], handle: ResizeHandle, pointer: Point, keepAspect: boolean): Shape[];
/** Rotate shapes around `pivot` by `delta` radians: centres orbit, each shape turns by the same amount. */
export declare function rotateShapes(shapes: readonly Shape[], pivot: Point, delta: number): Shape[];
/** The rotation delta for a rotate drag from `start` to `pointer` around `pivot`, snapped with Shift. */
export declare function rotationDelta(pivot: Point, start: Point, pointer: Point, base: number, snap: boolean): number;
/** Move endpoint `index` (0 = start, last = end) of a line or arrow to world point `to`. */
export declare function moveEndpoint(s: PathShape, index: number, to: Point): PathShape;
/** Snap `p` around `origin` to the nearest 45° ray (Shift while drawing a line). */
export declare function snapToAngle(origin: Point, p: Point): Point;
/** The box a box tool draws from `origin` to `p`; with `square` (Shift) the box is square. */
export declare function dragBox(origin: Point, p: Point, square: boolean): Box;
//#endregion