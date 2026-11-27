import { Box, Point } from "./geometry.js";
//#region src/core/shapes.d.ts
/** Every kind of shape, in toolbar order. */
export declare const SHAPE_KINDS: readonly ["rect", "ellipse", "diamond", "line", "arrow", "text", "sticky", "draw"];
/** One kind of shape (`SHAPE_KINDS`). */
export type ShapeKind = (typeof SHAPE_KINDS)[number];
/** Kinds drawn as a path through `points`. */
export declare const PATH_KINDS: readonly ["line", "arrow", "draw"];
/** A shape kind drawn as a path: line, arrow or draw. */
export type PathKind = (typeof PATH_KINDS)[number];
/** Kinds that hold editable text. */
export declare const TEXT_KINDS: readonly ["text", "sticky", "rect", "ellipse", "diamond"];
/** Every horizontal text alignment, in the order the style panel shows them. */
export declare const TEXT_ALIGNS: readonly ["start", "middle", "end"];
/** How a shape's text lines up horizontally: start, middle or end. */
export type TextAlign = (typeof TEXT_ALIGNS)[number];
/** Every stroke dash style, in the order the style panel shows them. */
export declare const DASH_STYLES: readonly ["solid", "dashed", "dotted"];
/** How a shape's stroke is drawn: solid, dashed or dotted. */
export type DashStyle = (typeof DASH_STYLES)[number];
/** Paint for one shape. Colours are any CSS colour; "none" means no fill. */
export interface ShapeStyle {
  readonly stroke: string;
  readonly fill: string;
  readonly strokeWidth: number;
  readonly dash: DashStyle;
  readonly opacity: number;
  readonly fontSize: number;
  readonly textColor: string;
  readonly align: TextAlign;
}
/** The style new shapes get unless the host passes its own. */
export declare const DEFAULT_STYLE: ShapeStyle;
/** Sticky-note paper colours offered by the style panel. */
export declare const STICKY_COLORS: readonly ["#fef08a", "#fbcfe8", "#bfdbfe", "#bbf7d0", "#fed7aa", "#e9d5ff"];
interface ShapeBase extends Box {
  readonly id: string;
  /** Radians, clockwise, around the box centre. */
  readonly rotation: number;
  readonly style: ShapeStyle;
  /** Shapes sharing a group id select and move together. */
  readonly groupId?: string;
  readonly locked?: boolean;
  readonly text?: string;
}
/** A shape drawn from its box: rect, ellipse, diamond, text or sticky note. */
export interface BoxShape extends ShapeBase {
  readonly kind: "rect" | "ellipse" | "diamond" | "text" | "sticky";
}
/** A line, arrow or freehand drawing: a path through `points` inside its box. */
export interface PathShape extends ShapeBase {
  readonly kind: PathKind;
  /** Local points, relative to (x, y). */
  readonly points: readonly Point[];
}
/** Any whiteboard shape: a box shape or a path shape. */
export type Shape = BoxShape | PathShape;
/** Whether `s` is a path shape (line, arrow or draw). */
export declare const isPathShape: (s: Shape) => s is PathShape;
/** Whether kind `k` is a path kind (line, arrow or draw). */
export declare const isPathKind: (k: ShapeKind) => k is PathKind;
/** Whether shape `s` can hold text (every box shape). */
export declare const holdsText: (s: Shape) => boolean;
/** The minimum side a box shape keeps while resizing, in world units. */
export declare const MIN_SIZE = 4;
/** The shape's unrotated box. */
export declare const shapeBox: (s: Shape) => Box;
/** The axis-aligned world bounds of a shape, rotation included. */
export declare const shapeBounds: (s: Shape) => Box;
/** The centre of the shape's box, which it rotates around. */
export declare const shapeCenter: (s: Shape) => Point;
/** World points of a path shape (rotation applied). */
export declare function worldPoints(s: PathShape): readonly Point[];
/**
 * A path shape from world points: the box becomes their bounds and the points go local. Used by the
 * line, arrow and draw tools, and when an endpoint is dragged.
 */
export declare function pathFromWorld<S extends PathShape>(s: S, world: readonly Point[]): S;
/** `p` (world) in the shape's unrotated frame, so tests can treat the shape as axis-aligned. */
export declare const toLocal: (s: Shape, p: Point) => Point;
/**
 * Does world point `p` hit shape `s`? `tolerance` is in world units (the caller divides its pixel
 * tolerance by the zoom). Filled box shapes hit inside; unfilled rects and ellipses hit near the outline
 * or anywhere inside (power users click inside an empty frame to grab it), path shapes near the path.
 */
export declare function hitShape(s: Shape, p: Point, tolerance: number): boolean;
/** Next shape id: a short random suffix. Hosts swap it through the store's `createId` option. */
export declare function defaultCreateId(): string;
interface ShapeInputBase {
  readonly id?: string;
  readonly text?: string;
  readonly style?: Partial<ShapeStyle>;
  readonly rotation?: number;
  readonly groupId?: string;
  readonly locked?: boolean;
}
/** What `createShape` takes: a box for box kinds, world points for path kinds. */
export type ShapeInput = (ShapeInputBase & Box & {
  readonly kind: BoxShape["kind"];
}) | (ShapeInputBase & {
  readonly kind: PathKind;
  readonly points: readonly Point[];
});
/** A shape from friendly input (defaults filled in), for seeding boards from data. */
export declare function createShape(input: ShapeInput, createId?: () => string): Shape;
//#endregion
export {};