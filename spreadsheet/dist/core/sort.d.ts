import { CellValue } from "./values.js";
//#region src/core/sort.d.ts
/** The ways a sort runs: `asc` for A→Z, `desc` for Z→A. */
export declare const SORT_DIRECTIONS: readonly ["asc", "desc"];
/** One of `SORT_DIRECTIONS`. */
export type SortDirection = (typeof SORT_DIRECTIONS)[number];
/** Compare two values ascending; blanks are not handled here (see {@link sortOrder}). */
export declare function compareValues(a: CellValue, b: CellValue): number;
/** The order rows should take: `keys[i]` is row i's sort value; returns the old row indices in new order. */
export declare function sortOrder(keys: readonly CellValue[], direction: SortDirection): number[];
//#endregion