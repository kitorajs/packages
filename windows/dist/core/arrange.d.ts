import { TextDirection, TileMode } from "./vocabulary.js";
import { Rect, Size } from "./geometry.js";
//#region src/core/arrange.d.ts
/** Offset between cascaded windows: one title bar, so each title stays visible. */
export declare const CASCADE_STEP = 32;
/**
 * The rect of the `index`-th cascaded window of `size` in `area`. Slots run
 * diagonally from the area's top-left (top-right when `direction` is `rtl`,
 * W108) and wrap to the first slot when the next one would leave the area, so
 * a long cascade never walks off the desktop.
 */
export declare function cascadeRect(index: number, size: Size, area: Rect, step?: number, direction?: TextDirection): Rect;
/**
 * `count` rects tiling `area` (W71). `columns`: side by side; `rows`: stacked;
 * `grid`: ⌈√n⌉ columns, filled row by row, with the last row's windows widened
 * to fill it, so the area is always covered with no hole.
 */
export declare function tileRects(count: number, area: Rect, mode: TileMode): Rect[];
//#endregion