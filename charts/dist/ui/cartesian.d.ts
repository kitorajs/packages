import { ChartAdapters } from "../core/adapters.js";
import { LegendPosition, Readout } from "../core/chart.js";
import { BarLayout, CartesianLayout, CartesianOptions, DotMark } from "../core/cartesian.js";
import { ActiveIndexOptions, SeriesVisibilityOptions, useCartesianChart, useCartesianPlot } from "../react/use-cartesian.js";
import "../react/index.js";
import { ChartFrameOptions } from "./frame.js";
import { ReactNode } from "react";
//#region src/ui/cartesian.d.ts
/** What `useCartesianChart` returns: the model, the adapters and the legend toggle. */
export type CartesianChartState<T> = ReturnType<typeof useCartesianChart<T>>;
/** The plot state the parts read. Row-typed values are resolved in `Root`, so the context needs no row type. */
interface CartesianContextValue {
  readonly layout: CartesianLayout;
  readonly adapters: ChartAdapters;
  readonly active: number | null;
  /** The pointer's offset across the categories, or null when the keyboard moved last. */
  readonly pointer: number | null;
  readonly readout: Readout | null;
  /** The ringed points of each line at the active row. */
  readonly activeMarks: readonly DotMark[];
  /** Where the tooltip anchors, in frame pixels. */
  readonly anchor: {
    readonly x: number;
    readonly y: number;
  } | null;
  /** The `renderTooltip` result for the active row, if Root was given one. */
  readonly tooltipContent: ReactNode;
  readonly gradientId: string;
  readonly handlers: ReturnType<typeof useCartesianPlot>["handlers"];
}
/** The plot state for custom marks: model, layout (scales, ticks, geometry), the active row and its readout. */
export declare function useCartesianContext(): CartesianContextValue;
/** Props of `Cartesian.Root`. */
export interface CartesianRootProps<T> extends ActiveIndexOptions {
  /** The chart-level state from `useCartesianChart`. */
  readonly chart: CartesianChartState<T>;
  /** The chart's options (data, series, scales, formats) the plot lays out. */
  readonly options: CartesianOptions<T>;
  /** The measured width (from `Chart.Plot`). */
  readonly width: number;
  /** Called as the reader moves through the data (pointer or keyboard), with the active row; `null` when they leave. */
  readonly onActiveChange?: (row: T | null) => void;
  /** Replaces the tooltip's content; given the readout (title, rows) and the active row. */
  readonly renderTooltip?: (readout: Readout, row: T) => ReactNode;
  /** Classes added to the focusable plot element. */
  readonly className?: string;
  /** The plot's parts: `Cartesian.Surface` with its marks, the tooltip and the announcer. */
  readonly children: ReactNode;
}
/** The focusable plot: arrow keys / Home / End read rows, Esc clears. `data-active` holds the active row index. */
declare function Root<T>({ chart, options, width, onActiveChange, activeIndex, defaultActiveIndex, onActiveIndexChange, renderTooltip, className, children }: CartesianRootProps<T>): import("react/jsx-runtime").JSX.Element;
/** The SVG and its plot-area group (marks inside are in plot pixels); owns the pointer handlers and area gradients. */
declare function Surface({ className, children }: {
  /** Classes added to the SVG element. */
  readonly className?: string;
  /** The marks, drawn in plot pixels. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Hairlines at the value ticks. */
declare function Grid(): import("react/jsx-runtime").JSX.Element;
/** The soft band behind the active category on bar charts. */
declare function BandCursor(): import("react/jsx-runtime").JSX.Element | null;
/** The filled areas of area series, under the lines. Each carries `data-series`. */
declare function Areas({ className }: {
  /** Classes added to each area path. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Bars and stacked segments; inactive rows dim while one is active. Each carries `data-series` and `data-index`. */
declare function Bars({ className }: {
  /** Classes added to each bar path. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Dashed rules at reference values, with their labels. */
declare function References(): import("react/jsx-runtime").JSX.Element;
/** The lines of line and area series; dashed series fade in, solid ones draw on. Each carries `data-series`. */
declare function Lines({ className }: {
  /** Classes added to each line path. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Per-point dots on series with `dots` (dropped on dense data). */
declare function Dots({ radius }: {
  /**
   * The dot radius in pixels.
   * @default 3
   */
  readonly radius?: number;
}): import("react/jsx-runtime").JSX.Element;
/** The vertical hairline at the active row (lines and areas only; bars get the band cursor). */
declare function Crosshair(): import("react/jsx-runtime").JSX.Element | null;
/** A ringed dot on each line at the active row. */
declare function ActivePoints({ radius }: {
  /**
   * The ring radius in pixels.
   * @default 4.5
   */
  readonly radius?: number;
}): import("react/jsx-runtime").JSX.Element;
/** Both axes (and the zero line when the domain crosses zero). */
declare function Axes({ xLabel, valueLabel }: {
  /** A title for the x (category) axis. */
  readonly xLabel?: string;
  /** A title for the value axis. */
  readonly valueLabel?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Direct labels at each line's last point (with `endLabels`). */
declare function EndLabels(): import("react/jsx-runtime").JSX.Element;
/** The floating tooltip for the active row; `render` replaces its content (else Root's `renderTooltip`, else the default rows). */
declare function Tooltip({ render, className }: {
  /** Renders the tooltip's content from the readout (title, rows), replacing the default. */
  readonly render?: (readout: Readout) => ReactNode;
  /** Classes added to the tooltip box. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The polite live region announcing the active row. */
declare function Announcer(): import("react/jsx-runtime").JSX.Element;
/** The cartesian parts. `CartesianPlot` shows the default arrangement; compose your own from these. */
export declare const Cartesian: {
  Root: typeof Root;
  Surface: typeof Surface;
  Grid: typeof Grid;
  BandCursor: typeof BandCursor;
  Areas: typeof Areas;
  Bars: typeof Bars;
  References: typeof References;
  Lines: typeof Lines;
  Dots: typeof Dots;
  Crosshair: typeof Crosshair;
  ActivePoints: typeof ActivePoints;
  Axes: typeof Axes;
  EndLabels: typeof EndLabels;
  Tooltip: typeof Tooltip;
  Announcer: typeof Announcer;
};
/** Props of `CartesianChart` and its presets (LineChart, AreaChart, BarChart, ComboChart). */
export interface CartesianChartProps<T> extends CartesianOptions<T>, SeriesVisibilityOptions, ActiveIndexOptions, ChartFrameOptions {
  /**
   * Whether to draw hairlines at the value ticks.
   * @default true
   */
  readonly grid?: boolean;
  /** Where the legend sits, or `none`; when unset it is `top` with several series and `none` with one. */
  readonly legend?: LegendPosition;
  /**
   * Whether to show the floating tooltip for the active row.
   * @default true
   */
  readonly tooltip?: boolean;
  /** Replaces the tooltip's content; given the readout (title, rows) and the active row. */
  readonly renderTooltip?: (readout: Readout, row: T) => ReactNode;
  /** Called as the reader moves through the data (pointer or keyboard); `null` when they leave. */
  readonly onActiveChange?: (row: T | null) => void;
}
/** The default plot arrangement, built only from `Cartesian.*`. */
export declare function CartesianPlot<T>({ chart, props, width }: {
  /** The chart-level state from `useCartesianChart`. */
  chart: CartesianChartState<T>;
  /** The chart's props: options, tooltip and grid switches, active-row state. */
  props: CartesianChartProps<T>;
  /** The measured plot width in pixels. */
  width: number;
}): import("react/jsx-runtime").JSX.Element;
/**
 * The general chart: mix line, area and bar series on one value axis (a "combo" chart: bars for volume
 * with a line for the target or the moving average). See the presets for the common shapes.
 */
export declare function CartesianChart<T>(props: CartesianChartProps<T>): import("react/jsx-runtime").JSX.Element;
/** Lines over time or categories; series default to `line`. */
export declare function LineChart<T>(props: Omit<CartesianChartProps<T>, "defaultType">): import("react/jsx-runtime").JSX.Element;
/** Filled areas; `stacked` stacks every series without its own stack id, `normalise` makes it a 100% stack. */
export declare function AreaChart<T>({ stacked, series, ...props }: Omit<CartesianChartProps<T>, "defaultType"> & {
  /** Whether to stack every series that has no stack id of its own. */
  stacked?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** Bars; `layout` groups, stacks or 100%-stacks the series, `orientation="horizontal"` lays them sideways. */
export declare function BarChart<T>({ layout, series, ...props }: Omit<CartesianChartProps<T>, "defaultType" | "normalise"> & {
  /**
   * How several series share a category: side by side, stacked, or stacked as shares of 100%.
   * @default "grouped"
   */
  layout?: BarLayout;
}): import("react/jsx-runtime").JSX.Element;
/** Bars and lines (and areas) together on one value axis: volume with its target, actuals with a moving average. Give each series its `type`. */
export declare function ComboChart<T>(props: Omit<CartesianChartProps<T>, "defaultType">): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};