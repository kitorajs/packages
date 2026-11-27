import { CellData } from "./engine.js";
//#region src/core/fill.d.ts
/** Which way the handle was dragged. */
export declare const FILL_DIRECTIONS: readonly ["down", "up", "right", "left"];
/** One of `FILL_DIRECTIONS`: the way a fill-handle drag went. */
export type FillDirection = (typeof FILL_DIRECTIONS)[number];
/**
 * The cells a fill writes for one lane. `offsets` are positions relative to the
 * source's first cell (`n, n+1, …` going down or right; `-1, -2, …` going up or left).
 * `axis` says how one offset step moves a formula: by rows or by columns.
 */
export declare function fillLane(source: readonly (CellData | undefined)[], offsets: readonly number[], axis: "row" | "col"): (CellData | undefined)[];
//#endregion