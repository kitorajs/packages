import { Box, Point } from "./geometry.js";
//#region src/core/camera.d.ts
/** A viewport over the infinite plane: a pan offset in screen pixels and a zoom factor. */
export interface Camera {
  /** Screen position of the world origin, in pixels. */
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
}
/** The starting camera: no pan, zoom 1. */
export declare const DEFAULT_CAMERA: Camera;
/** The smallest and largest zoom a camera may reach. */
export interface ZoomLimits {
  readonly min: number;
  readonly max: number;
}
/** Zoom limits used when none are given: 10% to 800%. */
export declare const DEFAULT_ZOOM_LIMITS: ZoomLimits;
/** Zoom factor per button press / keyboard step. */
export declare const ZOOM_STEP = 1.2;
/** Convert a screen point (pixels) to a world point under camera `c`. */
export declare const screenToWorld: (c: Camera, p: Point) => Point;
/** Convert a world point to a screen point (pixels) under camera `c`. */
export declare const worldToScreen: (c: Camera, p: Point) => Point;
/** Clamp `zoom` into `limits`. */
export declare const clampZoom: (zoom: number, limits?: ZoomLimits) => number;
/** Zoom to `zoom` keeping the world point under screen point `at` fixed. */
export declare function zoomAt(c: Camera, at: Point, zoom: number, limits?: ZoomLimits): Camera;
/** Move the camera by `dx`, `dy` screen pixels. */
export declare const panBy: (c: Camera, dx: number, dy: number) => Camera;
/** A camera that shows `bounds` centred in a `viewport`-sized screen with `padding` pixels around. */
export declare function fitBounds(bounds: Box, viewport: {
  readonly w: number;
  readonly h: number;
}, padding?: number, limits?: ZoomLimits): Camera;
/** A camera that puts world point `p` at the centre of the viewport, keeping the zoom. */
export declare const centerOn: (c: Camera, p: Point, viewport: {
  readonly w: number;
  readonly h: number;
}) => Camera;
/** The world box the viewport currently shows. */
export declare function visibleWorld(c: Camera, viewport: {
  readonly w: number;
  readonly h: number;
}): Box;
//#endregion