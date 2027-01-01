import { Point, Rect } from "../core/geometry.js";
//#region src/dom/autoscroll.d.ts
/** Tuning. Every field is optional where it is taken; these are the defaults. */
export interface AutoScrollOptions {
  /** Depth of the edge band, px; capped at a third of the scroller so the two bands never meet. */
  readonly threshold: number;
  /** Speed at the very edge, px per second. */
  readonly maxSpeed: number;
  /** Time from entering a band to full speed, ms (D69: no jump to full speed when the pointer grazes an edge). */
  readonly rampMs: number;
  /** How far past a scroller's edge the pointer may be and still scroll it at full speed, px (D68). */
  readonly overflow: number;
  /**
   * Scroll a scroller only toward a drop target it still hides: one that reaches past its visible edge in that
   * direction. A list whose every target is already in sight (a sidebar tree near the window's bottom) then never
   * scrolls the page away from under the pointer when the pointer nears the edge to drop on its last row. A virtual
   * list keeps scrolling while its overscan renders rows past the edge. @default false
   */
  readonly towardTargets: boolean;
}
/** Defaults: a 56 px band, 1200 px/s at the edge, half a second of ramp, 96 px of overflow, any direction that can move. */
export declare const DEFAULT_AUTO_SCROLL: AutoScrollOptions;
/**
 * Signed depth in [-1, 1] of `pos` in the start (-) or end (+) band of the
 * span `[start, start + size)`: 0 outside the bands, growing quadratically
 * towards the edge, ±1 at or past the edge up to `overflow` px beyond it, 0
 * further out.
 */
export declare function edgeFraction(pos: number, start: number, size: number, options: Pick<AutoScrollOptions, "threshold" | "overflow">): number;
/** Per scroller and axis: the direction it is scrolling and when that started. */
export interface AxisState {
  /** Scroll direction on this axis: -1 back, 0 still, 1 forward. */
  readonly dir: -1 | 0 | 1;
  /** When scrolling in `dir` started, as a timestamp in ms. */
  readonly since: number;
}
/** Not scrolling. */
export declare const IDLE_AXIS: AxisState;
/**
 * The next state and the speed (px per second, signed) for one axis.
 * Hysteresis (D69): the direction never flips in one step; a fraction of the
 * opposite sign first returns to idle, and the new direction ramps up from
 * zero, so a pointer held still at an edge never makes a scroller shake.
 */
export declare function stepAxis(prev: AxisState, fraction: number, now: number, options: Pick<AutoScrollOptions, "maxSpeed" | "rampMs">): {
  readonly state: AxisState;
  readonly speed: number;
};
/** The innermost element at a viewport point, descending into open shadow roots (D145). */
export declare function deepElementFromPoint(p: Point): Element | null;
/** Scroll containers from `el` outwards (D67), not including the document scroller. */
export declare function scrollAncestors(el: Element | null): Element[];
/**
 * True when `el` can still scroll on `axis` in direction `dir`. Range-based,
 * not trial-based, so a sub-pixel step at the start of the ramp does not read
 * as "stuck" and hand the scroll to an outer scroller. RTL-aware: a
 * right-to-left scroller's `scrollLeft` runs from 0 down to -max.
 */
export declare function canScroll(el: Element, axis: "x" | "y", dir: -1 | 1): boolean;
/**
 * True when one of `targets` (viewport rects) reaches past the scroller box `r` on `axis` in direction `dir`: scrolling
 * that way would bring a hidden target into sight (`towardTargets`).
 */
export declare function targetBeyond(targets: readonly Rect[], r: Rect, axis: "x" | "y", dir: -1 | 1): boolean;
/** What the driver needs from its host each frame. */
export interface AutoScrollerSource {
  /** The pointer, viewport px; null when there is none (keyboard drags scroll by focus instead). */
  pointer(): Point | null;
  /** Extra elements whose scrollers count even when the pointer is outside them (the source, the current target): D68. */
  related(): readonly Element[];
  /** The drop targets' elements, read only with `towardTargets`. */
  targets?(): readonly Element[];
}
/** The running auto-scroller of one drag. */
export interface AutoScroller {
  /** One frame: scrolls what should scroll; true when anything moved (the host then remeasures). */
  frame(now: number): boolean;
  /** Forget every axis state (a new drag). */
  reset(): void;
}
/** The DOM driver; see the file header. */
export declare function createAutoScroller(source: AutoScrollerSource, options?: Partial<AutoScrollOptions>): AutoScroller;
//#endregion