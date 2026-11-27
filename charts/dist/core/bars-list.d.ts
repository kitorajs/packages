import { ChartAdapters } from "./adapters.js";
import { ChartTable } from "./chart.js";
//#region src/core/bars-list.d.ts
/** What the bars list model needs. */
export interface BarsListOptions<T> {
  readonly data: readonly T[];
  readonly label: (row: T) => string;
  /** A row's value; negative and non-finite values count as zero. */
  readonly value: (row: T) => number;
  /** Per-row colour; defaults to the first palette slot for every row. */
  readonly color?: (row: T, index: number) => string;
  readonly title: string;
  /** Largest first. @default true */
  readonly sort?: boolean;
  /** The value of a full bar; default the largest value. */
  readonly max?: number;
  /** How many rows to show; the rest are not drawn and are counted. */
  readonly limit?: number;
  readonly formatValue?: (value: number) => string;
}
/** One row as drawn. */
export interface BarsListRow<T> {
  readonly key: string;
  readonly row: T;
  readonly label: string;
  readonly value: number;
  /** The bar's length as a share of the full bar, 0..1. */
  readonly share: number;
  readonly color: string;
  readonly text: string;
}
/** The rows shown, how many were left out, the full-bar value, the table and the summary. */
export interface BarsListModel<T> {
  readonly rows: readonly BarsListRow<T>[];
  readonly leftOut: number;
  readonly max: number;
  readonly table: ChartTable;
  readonly summary: string;
}
/** Sorts (unless `sort` is false), cuts to `limit`, and sizes each bar against `max` or the largest value. */
export declare function buildBarsListModel<T>(options: BarsListOptions<T>, adapters: ChartAdapters): BarsListModel<T>;
//#endregion