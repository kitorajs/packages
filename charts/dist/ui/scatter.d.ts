import { LegendPosition } from "../core/chart.js";
import { ActiveIndexOptions, SeriesVisibilityOptions } from "../react/use-cartesian.js";
import "../react/index.js";
import { ChartFrameOptions } from "./frame.js";
//#region src/ui/scatter.d.ts
/** `hidden` / `defaultHidden` / `onHiddenChange` name hidden groups; the active index is into the left-to-right walk order. */
export interface ScatterChartProps<T> extends ChartFrameOptions, SeriesVisibilityOptions, ActiveIndexOptions {
  /** The points, one row each. */
  readonly data: readonly T[];
  /** Reads a point's horizontal measure. */
  readonly x: (row: T) => number;
  /** Reads a point's vertical measure. */
  readonly y: (row: T) => number;
  /** A third measure drawn as the dot's area (a bubble chart). */
  readonly size?: (row: T) => number;
  /** Colour groups; their order is first appearance unless `groups` fixes it. */
  readonly group?: (row: T) => string;
  /** Fixes the order (and so the colours) of the groups. */
  readonly groups?: readonly string[];
  /** The tooltip title for a dot. */
  readonly label?: (row: T) => string;
  /** The chart's name; shown in the header and used as the accessible name and table caption. */
  readonly title: string;
  /** Names the x measure: the axis title, and the tooltip and table label (else "x"). */
  readonly xLabel?: string;
  /** Names the y measure: the axis title, and the tooltip and table label (else "y"). */
  readonly yLabel?: string;
  /** Names the size measure in the tooltip and the table (else "Size"). */
  readonly sizeLabel?: string;
  /** Formats x values on the axis, in the tooltip and the table. */
  readonly formatX?: (value: number) => string;
  /** Formats y values on the axis, in the tooltip and the table. */
  readonly formatY?: (value: number) => string;
  /** Formats size values in the tooltip and the table. Default: the formats adapter's `number`. */
  readonly formatSize?: (value: number) => string;
  /** A least-squares trend line per group (or overall without groups). */
  readonly trend?: boolean;
  /** Start both axes at zero. */
  readonly zero?: boolean;
  /**
   * Plot height in pixels; the width follows the container.
   * @default 260
   */
  readonly height?: number;
  /** Where the legend sits, or `none`; when unset it is `top` with several groups and `none` otherwise. */
  readonly legend?: LegendPosition;
}
/** A scatter plot; with `size` a bubble chart. Hover picks the nearest dot; arrow keys walk dots left to right. */
export declare function ScatterChart<T>(props: ScatterChartProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion