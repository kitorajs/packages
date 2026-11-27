import { KeepPolicy, ResizeEdge } from "./vocabulary.js";
import { Point, Rect, Size } from "./geometry.js";
//#region src/core/constraints.d.ts
/** Size limits of one window (W8). `max: null` = only the work area limits it. */
export interface SizeLimits {
  readonly min: Size;
  readonly max: Size | null;
}
/**
 * Aspect-ratio lock (W9). `ratio` is content width / content height; `extra` is
 * fixed chrome around the content (a title bar's height), so a 16:9 video keeps
 * 16:9 inside a window whose frame is 32 px taller — react-rnd's
 * `lockAspectRatioExtraHeight`, generalised to both axes.
 */
export interface AspectLock {
  readonly ratio: number;
  readonly extra?: Size;
}
/** Room for a title, its controls and a line of content; what a window gets when it names no minimum. */
export declare const DEFAULT_MIN_SIZE: Size;
/** Height of the title bar the `title` keep policy keeps reachable and a collapsed window shows (W24, W45). */
export declare const DEFAULT_TITLE_HEIGHT = 32;
/** Width of a window that must stay inside the work area under the `title` policy, so its title can still be grabbed. */
export declare const DEFAULT_MIN_VISIBLE = 64;
/** What `constrainPosition` needs besides the rect. */
export interface KeepOptions {
  readonly keep: KeepPolicy;
  readonly titleHeight: number;
  readonly minVisible: number;
}
/** The four numeric bounds of `limits`, with the minimum clamped to the maximum (a max smaller than a min wins). */
export declare function sizeBounds(limits: SizeLimits): {
  readonly minW: number;
  readonly maxW: number;
  readonly minH: number;
  readonly maxH: number;
};
/** `size` inside `limits`. */
export declare function clampSize(size: Size, limits: SizeLimits): Size;
/**
 * `rect` moved (never resized) so `keep` holds against `area` (W45). `full`: the
 * whole rect inside, pinned to the top-left when it is larger than the area;
 * `title`: the top edge between the area's top and its bottom minus a title
 * bar, and at least `minVisible` px of width inside horizontally.
 */
export declare function constrainPosition(rect: Rect, area: Rect, options: KeepOptions): Rect;
/**
 * `rect` made to fit `area` after the desktop shrank or a saved layout came from
 * a bigger screen (W47, W83): each side larger than the area shrinks to it (not
 * below the window's minimum), then the position is constrained by `keep`.
 */
export declare function fitIntoArea(rect: Rect, area: Rect, limits: SizeLimits, options: KeepOptions): Rect;
/** `value` rounded to the nearest multiple of `step` counted from `origin`; a step ≤ 0 leaves it alone (W11). */
export declare function quantize(value: number, step: number, origin: number): number;
/** The rect with its top-left on the grid (W11, W31). */
export declare function snapRectToGrid(rect: Rect, step: number, origin: Point): Rect;
/** Options for `resizeRect`. */
export interface ResizeOptions {
  readonly limits: SizeLimits;
  readonly aspect: AspectLock | null;
  /** Option/Alt held: both opposite sides move, the centre stays (W10). The grid is ignored then. */
  readonly fromCenter: boolean;
  /** Growth stops at these bounds (the work area); null = unbounded (keep policy `none`). */
  readonly area: Rect | null;
  /** Grid step for the moving edge, 0 = none (W11). */
  readonly grid: number;
  readonly gridOrigin: Point;
}
/**
 * The rect after dragging `edge` by `delta` from `start` (W6, W8–W11). The edge
 * opposite the grip stays put (or the centre, with `fromCenter`); a side-edge
 * resize under an aspect lock changes the other dimension from the top or left.
 * Every limit holds at once: min, max, the area and the aspect ratio; when they
 * cannot all hold, the minimum wins (a window never shrinks below it).
 */
export declare function resizeRect(start: Rect, edge: ResizeEdge, delta: Point, options: ResizeOptions): Rect;
/** Lines a moving window's edges cling to (W29, W30): x positions for its left/right edges, y for its top/bottom. */
export interface MagnetLines {
  readonly xs: readonly number[];
  readonly ys: readonly number[];
}
/**
 * The lines `rect` may cling to: the area's four edges, and the edges of every
 * other window that overlaps it on the other axis (within `threshold`), so a
 * window snaps beside a neighbour, not to a window far above it — macOS's rule.
 */
export declare function magnetLines(rect: Rect, area: Rect, others: readonly Rect[], threshold: number): MagnetLines;
/** `rect` shifted so its nearest edge on each axis sits on a magnet line within `threshold` px (W29, W30). */
export declare function magnetize(rect: Rect, lines: MagnetLines, threshold: number): Rect;
/**
 * Where a maximised or snapped window lands when the user drags it away (W23,
 * W41): back to its normal `size`, placed so the pointer keeps the same relative
 * x on the title bar and the same distance below the top edge (capped to the
 * window's height), the way both operating systems do it.
 */
export declare function restoreUnderPointer(from: Rect, size: Size, pointer: Point): Rect;
//#endregion