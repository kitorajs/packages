import { DataGridColumn } from "./types.js";
//#region src/aggregate.d.ts
/**
 * Compute the footer value for one column. Returns `undefined` when the
 * column has no `meta.aggregate` set so the renderer can leave the cell
 * empty (or render the column id, or whatever the caller wants).
 */
export declare function computeAggregate<TRow>(col: DataGridColumn<TRow>, rows: TRow[]): React.ReactNode | undefined;
/** True when at least one column declares an aggregator. */
export declare function hasAggregates<TRow>(columns: readonly DataGridColumn<TRow>[]): boolean;
//#endregion