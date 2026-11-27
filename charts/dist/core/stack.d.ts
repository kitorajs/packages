//#region src/core/stack.d.ts
/** One series' spans after stacking, aligned with the data rows; `null` where the value is missing. */
export type StackedSpans = readonly ([number, number] | null)[];
/**
 * Stacks `columns` (one array of values per series, all the same length as the data) in order.
 * Positive values grow up from zero and negative values grow down from zero on their own baselines,
 * so a mixed stack (profit and loss) diverges from the axis instead of overlapping (d3's stackOffsetDiverging).
 * A missing value takes no space and yields `null`, so the series above it stays put.
 */
export declare function stackColumns(columns: readonly (readonly (number | null)[])[]): StackedSpans[];
/** Rescales each row of `columns` to shares of its row total (0–1), for 100% stacks; an all-zero row stays zero. */
export declare function normaliseColumns(columns: readonly (readonly (number | null)[])[]): (number | null)[][];
//#endregion