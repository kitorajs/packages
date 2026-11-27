import { Rect, Viewport, XY } from "./model.js";
//#region src/core/viewport.d.ts
/** Zoom limits; the canvas props can narrow them. */
export declare const MIN_ZOOM = 0.2;
/** Largest zoom the canvas allows by default. */
export declare const MAX_ZOOM = 2.5;
/** One zoom-in / zoom-out step (buttons and +/- keys). */
export declare const ZOOM_STEP = 1.2;
/** Empty screen space fit view leaves around the graph, in pixels. */
export declare const FIT_PADDING = 48;
/** The smallest and largest zoom a viewport may reach. */
export interface ZoomLimits {
  readonly minZoom: number;
  readonly maxZoom: number;
}
/** Zoom limits from `MIN_ZOOM` and `MAX_ZOOM`. */
export declare const DEFAULT_ZOOM_LIMITS: ZoomLimits;
/** Clamps `zoom` into `limits`. */
export declare function clampZoom(zoom: number, limits?: ZoomLimits): number;
/** Converts a screen point (relative to the pane) to flow coordinates. */
export declare function screenToFlow(p: XY, v: Viewport): XY;
/** Converts a flow point to screen coordinates relative to the pane. */
export declare function flowToScreen(p: XY, v: Viewport): XY;
/** Zooms to `zoom` keeping the flow point under the screen point `anchor` fixed (cursor-anchored zoom). */
export declare function zoomAt(v: Viewport, zoom: number, anchor: XY, limits?: ZoomLimits): Viewport;
/** The viewport that shows `bounds` centred in a `width × height` screen, never past `maxZoom`. */
export declare function fitBounds(bounds: Rect, width: number, height: number, limits?: ZoomLimits, padding?: number): Viewport;
/** The flow-space rect a `width × height` screen currently shows. */
export declare function visibleRect(v: Viewport, width: number, height: number): Rect;
/** Pans so the flow point `p` sits at the centre of the screen. */
export declare function centerOn(v: Viewport, p: XY, width: number, height: number): Viewport;
//#endregion