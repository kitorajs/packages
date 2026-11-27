import { LegendPosition, Readout } from "../core/chart.js";
import { ActiveIndexOptions } from "../react/use-cartesian.js";
import "../react/index.js";
import { ChartFrameOptions } from "./frame.js";
import { ReactNode } from "react";
//#region src/ui/radial-bar.d.ts
/** The default plot height of a radial bar chart, px. */
export declare const RADIAL_BAR_HEIGHT = 260;
/** Props of `RadialBarChart`. The active index is into the drawn bars (after sorting). */
export interface RadialBarChartProps<T> extends ChartFrameOptions, ActiveIndexOptions {
  /** The rows, one per bar; the first is the outermost ring. */
  readonly data: readonly T[];
  /** Reads a bar's name, shown at its start, in the tooltip and the table. */
  readonly label: (row: T) => string;
  /** Reads a bar's value; negative values count as zero. */
  readonly value: (row: T) => number;
  /** Per-bar colour; defaults to the categorical slot at the row's input position (kept when sorted). */
  readonly color?: (row: T, index: number) => string;
  /** The chart's name; shown in the header and used as the accessible name and table caption. */
  readonly title: string;
  /** The value of a full sweep (a goal such as 100); default the largest value. A value past it stops at the end. */
  readonly max?: number;
  /**
   * Where every bar starts, degrees clockwise from 12 o'clock.
   * @default 0
   */
  readonly startAngle?: number;
  /**
   * Where a full bar ends, degrees clockwise from 12 o'clock.
   * @default 270
   */
  readonly endAngle?: number;
  /**
   * Whether to draw a faint full-sweep track behind each bar.
   * @default true
   */
  readonly track?: boolean;
  /** Each bar's thickness in pixels; default fitted to the plot (6 to 28). */
  readonly barSize?: number;
  /**
   * The space between bars in pixels.
   * @default 4
   */
  readonly gap?: number;
  /**
   * Whether to order bars largest first (outermost); `false` keeps the input order.
   * @default false
   */
  readonly sort?: boolean;
  /**
   * Whether to write each bar's name at its start.
   * @default true
   */
  readonly labels?: boolean;
  /** Formats values in the tooltip, the live region, the legend and the table. Default: the formats adapter's `number`. */
  readonly formatValue?: (value: number) => string;
  /**
   * Plot height in pixels; the circle fits `min(width, height)`.
   * @default 260
   */
  readonly height?: number;
  /** Where the legend (each bar with its value) sits, or `none`; when unset it is `none` with `labels` and `bottom` without. */
  readonly legend?: LegendPosition;
  /**
   * Whether to show the tooltip for the active bar.
   * @default true
   */
  readonly tooltip?: boolean;
  /** Replaces the tooltip's content; given the readout and the active bar's index. */
  readonly renderTooltip?: (readout: Readout, index: number) => ReactNode;
  /** Called as the reader moves between bars (pointer or keyboard), with the bar's index; `null` when they leave. */
  readonly onActiveChange?: (index: number | null) => void;
}
/**
 * Concentric bars against a common full sweep: goals, quotas, storage per kind. Hover a ring or step with the arrow keys
 * to read a bar ("Storage: 72 of 100, 72%"); the others fade.
 */
export declare function RadialBarChart<T>(props: RadialBarChartProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion