//#region src/core/spotlight.d.ts
/** A rectangle in viewport coordinates, px. */
export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}
/** A width and height in px. */
export interface Size {
  readonly width: number;
  readonly height: number;
}
/** Default gap between the target's edge and the hole's edge, px. */
export declare const DEFAULT_SPOTLIGHT_PADDING = 6;
/** Default corner radius of the hole, px. */
export declare const DEFAULT_SPOTLIGHT_RADIUS = 8;
/** `rect` grown by `padding` on every side. */
export declare function inflateRect(rect: Rect, padding: number): Rect;
/** `rect` clipped to the viewport; null when nothing of it is visible. */
export declare function clipRect(rect: Rect, viewport: Size): Rect | null;
/** True when the whole rect (plus `margin`) is inside the viewport, i.e. no scroll is needed to show it. */
export declare function isRectInView(rect: Rect, viewport: Size, margin?: number): boolean;
/** Two rects equal to the pixel; the renderer skips a state update when the target has not moved. */
export declare function sameRect(a: Rect | null, b: Rect | null): boolean;
/**
 * An SVG path for the backdrop: the full viewport, then the hole as a rounded
 * rect, filled with `fill-rule="evenodd"` so the hole is transparent. `hole`
 * null = a full backdrop (a centred step). The radius is clamped to half the
 * hole's shorter side so a thin target still gets a valid path.
 */
export declare function spotlightPath(viewport: Size, hole: Rect | null, radius?: number): string;
/** The anchor rect for a step with no target: a point a third of the way down the viewport's centre line. */
export declare function centeredAnchor(viewport: Size): Rect;
//#endregion