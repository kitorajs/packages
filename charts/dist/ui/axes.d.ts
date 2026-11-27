import { Tick } from "../core/measure.js";
//#region src/ui/axes.d.ts
/** Horizontal or vertical hairlines across the plot at each tick. */
export declare function GridLines({ ticks, orientation, length }: {
  /** Where to draw a line, one per tick. */
  ticks: readonly Tick[];
  /** `horizontal` draws lines across the plot (value ticks); `vertical` draws them down it (x ticks). */
  orientation: "horizontal" | "vertical";
  /** How long each line is, in pixels: the plot's width for horizontal lines, its height for vertical. */
  length: number;
}): import("react/jsx-runtime").JSX.Element;
/** Labels along the bottom edge (at `y`), centred on their ticks; `baseline` draws the axis line. */
export declare function AxisBottom({ ticks, y, width, baseline, title }: {
  /** The labelled ticks to draw. */
  ticks: readonly Tick[];
  /** The y position of the axis, in pixels from the plot's top. */
  y: number;
  /** The plot's width in pixels; sets the axis line's length and where edge labels align. */
  width: number;
  /**
   * Whether to draw the axis line.
   * @default true
   */
  baseline?: boolean;
  /** A title drawn under the labels, at the right end. */
  title?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Labels along the left edge, right-aligned against the plot, vertically centred on their ticks. */
export declare function AxisLeft({ ticks, title, baseline, height }: {
  /** The labelled ticks to draw. */
  ticks: readonly Tick[];
  /** A title drawn above the axis, at the top left. */
  title?: string;
  /**
   * Whether to draw the axis line.
   * @default false
   */
  baseline?: boolean;
  /**
   * The axis line's length in pixels (the plot's height); only used with `baseline`.
   * @default 0
   */
  height?: number;
}): import("react/jsx-runtime").JSX.Element;
//#endregion