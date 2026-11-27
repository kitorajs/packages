//#region src/core/safe-polygon.d.ts
/** A box in viewport pixels. */
export interface SafeRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}
/** The physical side of the trigger the popup sits on. */
export type SafePolygonSide = "top" | "bottom" | "left" | "right";
/** One pointer sample: a `mousemove` on the document or the `mouseleave` of the trigger or popup. */
export interface SafePolygonSample {
  readonly clientX: number;
  readonly clientY: number;
  /** `performance.now()`-style milliseconds, for the speed check. */
  readonly time: number;
  /** `"leave"` for a `mouseleave`, else `"move"`. */
  readonly type: "move" | "leave";
  /** The sample's target is inside the popup. */
  readonly overFloating: boolean;
  /** The sample's target is inside the trigger. */
  readonly overReference: boolean;
  /** A `mouseleave` whose `relatedTarget` is inside the popup (the pointer went from the trigger onto the popup). */
  readonly leaveIntoFloating: boolean;
}
/** What `createSafePolygon` needs: the side the popup sits on and where the pointer left the trigger. */
export interface SafePolygonContext {
  /** Where the popup sits (the rendered side, physical). */
  readonly side: SafePolygonSide;
  /** Where the pointer was when it left the trigger. */
  readonly x: number;
  readonly y: number;
  /** True while a popup nested in this one is open: this one must not close under it. */
  readonly hasOpenChild: () => boolean;
}
/** What a sample means for the popup. */
export type SafePolygonVerdict =
/** Keep it open. */
"stay" |
/** Close it (after its close delay). */
"close" |
/** Inside the polygon but not landed: close if no further sample arrives within `SAFE_POLYGON_ARM_MS`. */
"arm";
/** Pointer speed under which the pointer counts as stopped, in px per ms. */
export declare const CURSOR_SPEED_THRESHOLD = 0.1;
/** How long a pointer may rest inside the polygon without landing before the popup closes. */
export declare const SAFE_POLYGON_ARM_MS = 40;
/** Even-odd test of a point against the quadrilateral (x1,y1)-(x2,y2)-(x3,y3)-(x4,y4). */
export declare function isPointInQuadrilateral(px: number, py: number, x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, x4: number, y4: number): boolean;
/**
 * One decision maker per hover-out. Feed it every sample from the moment the pointer leaves the trigger; it
 * remembers whether the pointer has landed on the popup and how fast it is moving.
 */
export declare function createSafePolygon(context: SafePolygonContext): (sample: SafePolygonSample, reference: SafeRect, floating: SafeRect) => SafePolygonVerdict;
//#endregion