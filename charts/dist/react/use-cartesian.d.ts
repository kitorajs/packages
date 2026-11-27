import { ChartAdapters } from "../core/adapters.js";
import { Readout } from "../core/chart.js";
import { CartesianLayout, CartesianModel, CartesianOptions } from "../core/cartesian.js";
import { KeyboardEvent, PointerEvent } from "react";
//#region src/react/use-cartesian.d.ts
/** Controlled / uncontrolled hidden series. */
export interface SeriesVisibilityOptions {
  /** Hidden series keys (controlled). */
  readonly hidden?: ReadonlySet<string>;
  /** Hidden at first (uncontrolled). */
  readonly defaultHidden?: readonly string[];
  /** Called when a series is shown or hidden, with the new set of hidden keys. */
  readonly onHiddenChange?: (hidden: ReadonlySet<string>) => void;
}
/** Controlled / uncontrolled active row (the one under the pointer or keyboard cursor). */
export interface ActiveIndexOptions {
  /** The active row index, `null` for none (controlled). */
  readonly activeIndex?: number | null;
  /** The active row at first (uncontrolled); `null` for none. */
  readonly defaultActiveIndex?: number | null;
  /** Called when the active row changes, with its index or `null` when the reader leaves. */
  readonly onActiveIndexChange?: (index: number | null) => void;
}
/** Hidden-series state with the last-visible guard; `keys` are every series key in order. */
export declare function useSeriesVisibility(keys: readonly string[], options?: SeriesVisibilityOptions): {
  hidden: ReadonlySet<string>;
  setHidden: (next: ReadonlySet<string>) => void;
  toggle: (key: string) => void;
};
/** The active index, controlled or not. */
export declare function useActiveIndex(options?: ActiveIndexOptions): [number | null, (next: number | null) => void];
/** Options of `useCartesianChart`: the chart's options plus hidden-series state. */
export interface UseCartesianChartOptions<T> extends CartesianOptions<T>, SeriesVisibilityOptions {}
/** The chart-level state: the hidden set, the model and the legend toggle (the frame and the legend use these). */
export declare function useCartesianChart<T>(options: UseCartesianChartOptions<T>): {
  /** The built model: sorted rows, stacked series, the table, the summary and the legend. */
  model: CartesianModel<T>;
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
/** Options of `useCartesianPlot`: active-row state and a callback with the active row. */
export interface UseCartesianPlotOptions<T> extends ActiveIndexOptions {
  /** Called with the active row as the reader moves (pointer or keyboard); `null` when they leave. */
  readonly onActiveChange?: (row: T | null) => void;
}
/** The plot-level state at one width: the layout, the active row, its readout, and the pointer and key handlers. */
export declare function useCartesianPlot<T>(model: CartesianModel<T>, options: CartesianOptions<T>, width: number, adapters: ChartAdapters, plot?: UseCartesianPlotOptions<T>): {
  layout: CartesianLayout;
  active: number | null;
  setActive: (i: number | null) => void;
  pointer: number | null;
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