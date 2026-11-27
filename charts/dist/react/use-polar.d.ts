import { ChartAdapters } from "../core/adapters.js";
import { Readout } from "../core/chart.js";
import { PolarLayout, PolarModel, PolarOptions } from "../core/polar.js";
import { ActiveIndexOptions, SeriesVisibilityOptions } from "./use-cartesian.js";
import "../index.js";
import { KeyboardEvent, PointerEvent } from "react";
//#region src/react/use-polar.d.ts
/** Options of `usePolarChart`: the chart's options plus hidden-series state. */
export interface UsePolarChartOptions<T> extends PolarOptions<T>, SeriesVisibilityOptions {}
/** The chart-level polar state: the hidden set, the model and the legend toggle. */
export declare function usePolarChart<T>(options: UsePolarChartOptions<T>): {
  /** The built model: categories, series values, the table, the summary and the legend. */
  model: PolarModel<T>;
  /** The adapters in effect (formats, palette, text measure). */
  adapters: ChartAdapters;
  /** The keys of the hidden series. */
  hidden: ReadonlySet<string>;
  /** Shows or hides one series by key; the last visible series stays shown. */
  toggle: (key: string) => void;
  /** Replaces the set of hidden series keys. */
  setHidden: (next: ReadonlySet<string>) => void;
  /** Whether the legend may toggle series (there is more than one). */
  canToggle: boolean;
};
/** Options of `usePolarPlot`. */
export interface UsePolarPlotOptions extends ActiveIndexOptions {
  /** Called with the active category's index as the reader moves (pointer or keyboard); `null` when they leave. */
  readonly onActiveChange?: (index: number | null) => void;
  /** Replaces the readout (tooltip rows and the announced sentence) for the active index; default the model's. */
  readonly readout?: (index: number) => Readout | null;
  /** Replaces the hit test (plot pixels → index); default the nearest spoke. */
  readonly hitTest?: (layout: PolarLayout, x: number, y: number) => number | null;
}
/** The plot-level polar state at one layout: the active category, its readout, and the pointer and key handlers. */
export declare function usePolarPlot<T>(model: PolarModel<T>, layout: PolarLayout, plot?: UsePolarPlotOptions): {
  active: number | null;
  setActive: (i: number | null) => void;
  readout: Readout | null;
  handlers: {
    onPointerMove: (event: PointerEvent<Element>) => void;
    onPointerLeave: () => void;
  };
  focusHandlers: {
    onKeyDown: (event: KeyboardEvent<Element>) => void;
    onBlur: () => void;
  };
};
//#endregion