import { ChartAdapters } from "../core/adapters.js";
import { Readout } from "../core/chart.js";
import { PolarLayout, PolarModel } from "../core/polar.js";
import { ActiveIndexOptions } from "../react/use-cartesian.js";
import { UsePolarPlotOptions, usePolarPlot } from "../react/use-polar.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/polar.d.ts
/** What `usePolarChart` returns, as far as the parts need it: the model and the adapters. */
export interface PolarChartState<T> {
  /** The size-free model: categories, series values, the table, the summary and the legend. */
  readonly model: PolarModel<T>;
  /** The adapters in effect (formats, palette, text measure). */
  readonly adapters: ChartAdapters;
}
/** The plot state the parts read. */
interface PolarContextValue {
  readonly layout: PolarLayout;
  readonly active: number | null;
  readonly readout: Readout | null;
  /** Where the tooltip anchors, in plot pixels. */
  readonly anchor: {
    readonly x: number;
    readonly y: number;
  } | null;
  /** The `renderTooltip` result for the active index, if Root was given one. */
  readonly tooltipContent: ReactNode;
  readonly handlers: ReturnType<typeof usePolarPlot>["handlers"];
}
/** The plot state for custom marks: the layout (scale, rings, spokes, labels, series shapes), the active index and its readout. */
export declare function usePolarContext(): PolarContextValue;
/** Props of `Polar.Root`. */
export interface PolarRootProps<T> extends ActiveIndexOptions, Pick<UsePolarPlotOptions, "readout" | "hitTest"> {
  /** The chart-level state from `usePolarChart` (or any object with its model and adapters). */
  readonly chart: PolarChartState<T>;
  /** The geometry at the plot's size (`layoutPolar`, or the radial bar's layout). */
  readonly layout: PolarLayout;
  /** The accessible name of the plot; the arrow-key hint is added to it. */
  readonly label: string;
  /**
   * What the arrow keys step through, for the hint ("Use the arrow keys to read each axis.").
   * @default "axis"
   */
  readonly itemName?: string;
  /** Called as the reader moves (pointer or keyboard), with the active index; `null` when they leave. */
  readonly onActiveChange?: (index: number | null) => void;
  /** Where the tooltip anchors for an index, in plot pixels; default the outermost point on its spoke. */
  readonly anchor?: (layout: PolarLayout, index: number) => {
    x: number;
    y: number;
  } | null;
  /** Replaces the tooltip's content; given the readout (title, rows) and the active index. */
  readonly renderTooltip?: (readout: Readout, index: number) => ReactNode;
  /** Classes added to the focusable plot element. */
  readonly className?: string;
  /** The plot's parts: `Polar.Surface` with its marks, the tooltip and the announcer. */
  readonly children: ReactNode;
}
/** The focusable plot: one tab stop; arrow keys / Home / End step categories, Esc clears. `data-active` holds the active index. */
declare function Root<T>({ chart, layout, label, itemName, onActiveChange, activeIndex, defaultActiveIndex, onActiveIndexChange, readout: readoutOverride, hitTest, anchor, renderTooltip, className, children }: PolarRootProps<T>): import("react/jsx-runtime").JSX.Element;
/** The SVG with a group translated to the centre (marks inside are relative to it); owns the pointer handlers. */
declare function Surface({ className, children }: {
  /** Classes added to the SVG element. */
  readonly className?: string;
  /** The marks, drawn relative to the centre. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The grid: rings (circles or polygons) and spokes; the active category's spoke is emphasised. `stripes` shades every other ring band. */
declare function Grid({ stripes, spokes }: {
  /**
   * Whether to shade alternate bands between rings.
   * @default false
   */
  readonly stripes?: boolean;
  /**
   * Whether to draw the spokes.
   * @default true
   */
  readonly spokes?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The category labels outside the outer ring; a truncated label carries its full name as a `<title>`. The active one is bold. */
declare function AngleAxis({ fontSize }: {
  /**
   * The label size in pixels.
   * @default 11
   */
  readonly fontSize?: number;
}): import("react/jsx-runtime").JSX.Element;
/** The value labels, one per ring, along the first spoke, haloed in the surface colour so they read over the grid. */
declare function RadiusAxis({ fontSize }: {
  /**
   * The label size in pixels.
   * @default 10
   */
  readonly fontSize?: number;
}): import("react/jsx-runtime").JSX.Element;
/** One closed shape per visible series (the radar): a translucent fill and an outline. Each carries `data-series`. */
declare function Radar({ fill, fillOpacity, className }: {
  /**
   * Whether to fill each shape (translucent) under its outline.
   * @default true
   */
  readonly fill?: boolean;
  /**
   * The fill's opacity.
   * @default 0.18
   */
  readonly fillOpacity?: number;
  /** Classes added to each shape. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A dot on every point of every visible series; a missing value has no dot (it sits at the centre only to keep the shape closed). */
declare function Dots({ radius }: {
  /**
   * The dot radius in pixels.
   * @default 3
   */
  readonly radius?: number;
}): import("react/jsx-runtime").JSX.Element;
/** Rings each visible series' point on the active axis (highlight by axis). Missing points are not ringed. */
declare function ActivePoints({ radius }: {
  /**
   * The ring radius in pixels.
   * @default 4.5
   */
  readonly radius?: number;
}): import("react/jsx-runtime").JSX.Element | null;
/** The radial bars: a faint full-sweep track behind each bar (unless `track` is off) and the bar itself; others fade while one is active. Each bar carries `data-index`. */
declare function RadialBars({ track, className }: {
  /**
   * Whether to draw the track (the full sweep) behind each bar.
   * @default true
   */
  readonly track?: boolean;
  /** Classes added to each bar path. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Each bar's name at its start, on the side the sweep leaves open; a truncated name carries its full text as a `<title>`. The active one is bold. */
declare function BarLabels({ fontSize }: {
  /**
   * The label size in pixels.
   * @default 11
   */
  readonly fontSize?: number;
}): import("react/jsx-runtime").JSX.Element;
/** A centred note when there is nothing to draw (no categories); renders nothing otherwise. */
declare function Empty({ children }: {
  /**
   * The note.
   * @default "No data"
   */
  readonly children?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The floating tooltip for the active index; `render` replaces its content (else Root's `renderTooltip`, else the readout's rows). */
declare function Tooltip({ render, className }: {
  /** Renders the tooltip's content from the readout (title, rows) and the active index, replacing the default. */
  readonly render?: (readout: Readout, index: number) => ReactNode;
  /** Classes added to the tooltip box. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The live region that reads the active index's sentence ("Speed: Model A 7, Model B 5"). */
declare function Announcer(): import("react/jsx-runtime").JSX.Element;
/** The polar parts. Rebuild a radar or radial bar chart from these to change what it draws. */
export declare const Polar: {
  Root: typeof Root;
  Surface: typeof Surface;
  Grid: typeof Grid;
  AngleAxis: typeof AngleAxis;
  RadiusAxis: typeof RadiusAxis;
  Radar: typeof Radar;
  Dots: typeof Dots;
  ActivePoints: typeof ActivePoints;
  RadialBars: typeof RadialBars;
  BarLabels: typeof BarLabels;
  Empty: typeof Empty;
  Tooltip: typeof Tooltip;
  Announcer: typeof Announcer;
};
//#endregion
export {};