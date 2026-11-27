//#region src/core/chart.d.ts
/** The swatch shape of a series: a filled square for areas and bars, a short line for lines. */
export type LegendMark = "square" | "line" | "dashed" | "dot";
/** One legend entry. `hidden` greys it out; clicking toggles it when the chart allows hiding series. */
export interface LegendItem {
  readonly key: string;
  readonly label: string;
  readonly color: string;
  readonly hidden?: boolean;
  /** A trailing value (a pie slice's share, a series total). */
  readonly detail?: string;
  readonly mark?: LegendMark;
}
/** A data table: the chart's numbers for screen readers, and for anyone who toggles to the table view. */
export interface ChartTable {
  readonly columns: readonly string[];
  readonly rows: readonly (readonly string[])[];
}
/** One row of a tooltip. */
export interface TooltipRow {
  readonly key: string;
  readonly label: string;
  readonly value: string;
  readonly color?: string;
  readonly mark?: LegendMark;
  /** Emphasised (the row under the pointer, or a total). */
  readonly strong?: boolean;
}
/** What a reader hears and sees for the active item: the tooltip title, its rows and the announced sentence. */
export interface Readout {
  readonly title: string;
  readonly rows: readonly TooltipRow[];
  readonly text: string;
}
/** Where a chart's legend sits; `none` hides it (a single series never needs one: the title names it). */
export type LegendPosition = "top" | "bottom" | "right" | "none";
/** The next hidden-set after toggling `key`; the last visible key cannot be hidden (an empty plot reads as "no data"). */
export declare function toggleHidden(hidden: ReadonlySet<string>, key: string, keys: readonly string[]): ReadonlySet<string>;
//#endregion