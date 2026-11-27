import { LegendPosition } from "../core/chart.js";
import { ActiveIndexOptions } from "../react/use-cartesian.js";
import "../react/index.js";
import { ChartFrameOptions } from "./frame.js";
import { ReactNode } from "react";
//#region src/ui/pie.d.ts
/** The active index is into the drawn slices (after sorting and folding). */
export interface PieChartProps<T> extends ChartFrameOptions, ActiveIndexOptions {
  /** The rows, one per slice. */
  readonly data: readonly T[];
  /** Reads a slice's name, shown in the legend, tooltip and table. */
  readonly label: (row: T) => string;
  /** Reads a slice's size; slices are shares of the total. */
  readonly value: (row: T) => number;
  /** Per-slice colour; defaults to the categorical slots in order. */
  readonly color?: (row: T, index: number) => string;
  /** The chart's name; shown in the header and used as the accessible name and table caption. */
  readonly title: string;
  /** Inner radius as a share of the outer one: 0 is a pie, ~0.6 a donut. */
  readonly innerRadius?: number;
  /** What the donut hole shows; defaults to the total. `null` leaves it empty. */
  readonly center?: ReactNode | null;
  /**
   * The caption under the centre value.
   * @default "Total"
   */
  readonly centerLabel?: string;
  /**
   * Whether to sort slices largest first; `false` keeps the input order, for when the order means something (age bands, stages).
   * @default true
   */
  readonly sort?: boolean;
  /**
   * Slices beyond this many fold into one "Other" slice. The default is the palette's slot count (8).
   * @default palette.slots
   */
  readonly maxSlices?: number;
  /** Formats values in the centre, tooltip, legend and table. Default: the formats adapter's `number`. */
  readonly formatValue?: (value: number) => string;
  /**
   * Plot height in pixels; the circle fits inside it.
   * @default 220
   */
  readonly height?: number;
  /**
   * Where the legend (with each slice's share) sits, or `none`.
   * @default "right"
   */
  readonly legend?: LegendPosition;
  /**
   * Whether to show the tooltip for the active slice.
   * @default true
   */
  readonly tooltip?: boolean;
}
/** A pie (or, with `innerRadius`, a donut). Hover or arrow keys pick a slice; the legend lists shares. */
export declare function PieChart<T>(props: PieChartProps<T>): import("react/jsx-runtime").JSX.Element;
/** A donut: a pie with a hole that shows the total (or the active slice's share). */
export declare function DonutChart<T>(props: PieChartProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion