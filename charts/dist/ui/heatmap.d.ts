import { ChartFrameOptions } from "./frame.js";
//#region src/ui/heatmap.d.ts
/** A cell position: column and row index into `xKeys` / `yKeys`. */
export interface HeatmapCell {
  readonly col: number;
  readonly row: number;
}
/** Props of `Heatmap`. */
export interface HeatmapProps<T> extends ChartFrameOptions {
  /** The cells, one row per column and row pair. */
  readonly data: readonly T[];
  /** The column a cell belongs to. */
  readonly x: (row: T) => string;
  /** The row a cell belongs to. */
  readonly y: (row: T) => string;
  /** The cell's value, which sets its shade; `null` is an empty cell. */
  readonly value: (row: T) => number | null;
  /** Column and row order; default first appearance. */
  readonly xKeys?: readonly string[];
  /** Row order, top to bottom; default first appearance. */
  readonly yKeys?: readonly string[];
  /** The chart's name; shown in the header and used as the accessible name and table caption. */
  readonly title: string;
  /** Formats values in cells, the tooltip, the legend and the table. Default: the formats adapter's `number`. */
  readonly formatValue?: (value: number) => string;
  /** Labels for column / row keys (the keys stay the identity). */
  readonly formatX?: (key: string) => string;
  /** Labels for row keys; default the key itself. */
  readonly formatY?: (key: string) => string;
  /** Show column labels only for some keys (a calendar labels the first week of each month). */
  readonly xLabelFilter?: (key: string, index: number) => boolean;
  /** Show row labels only for some keys. */
  readonly yLabelFilter?: (key: string, index: number) => boolean;
  /** The tooltip title for a cell (a calendar names the date); default "row · column". */
  readonly label?: (row: T) => string;
  /** Fixed square cell size in pixels; default fits the width (capped at 40). */
  readonly cellSize?: number;
  /** Print the value in each cell (only when cells are wide enough). */
  readonly showValues?: boolean;
  /** Fixes the colour scale; default the data's min and max. */
  readonly domain?: readonly [number, number];
  /** The active cell, `null` for none (controlled). */
  readonly activeCell?: HeatmapCell | null;
  /** The active cell at first (uncontrolled); `null` for none. */
  readonly defaultActiveCell?: HeatmapCell | null;
  /** Called when the active cell changes, with the cell or `null` when the reader leaves. */
  readonly onActiveCellChange?: (cell: HeatmapCell | null) => void;
}
/** A grid of cells shaded by value. */
export declare function Heatmap<T>(props: HeatmapProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion