import { BandScale, LinearScale } from "./scale.js";
import { Curve } from "./shape.js";
import { DateUnit } from "./format.js";
import { Tick } from "./measure.js";
import { ChartAdapters } from "./adapters.js";
import { ChartTable, LegendItem, LegendMark, Readout } from "./chart.js";
//#region src/core/cartesian.d.ts
/** An x value: a category name, a number, or a date. Continuous x (numbers, dates) is sorted ascending for you. */
export type XValue = number | Date | string;
/** How a series is drawn. */
export type SeriesType = "line" | "area" | "bar";
/** Every series type, for pickers and validation. */
export declare const SERIES_TYPES: readonly SeriesType[];
/** How a bar chart with several series arranges them in each category. */
export type BarLayout = "grouped" | "stacked" | "percent";
/** Every bar layout, for pickers and validation. */
export declare const BAR_LAYOUTS: readonly BarLayout[];
/** One series: a name, how to read its value from a row, and how to draw it. */
export interface ChartSeries<T> {
  /** Stable id; also the React key and the legend toggle id. */
  readonly key: string;
  readonly label: string;
  /** The value for a row; `null`/`undefined`/NaN is a gap (lines break, bars are skipped). */
  readonly value: (row: T) => number | null | undefined;
  /** Defaults to the chart's type (line for LineChart, bar for BarChart). */
  readonly type?: SeriesType;
  /** Any CSS colour; defaults to the palette slot at the series' position (fixed, never re-assigned when others hide). */
  readonly color?: string;
  /** Series sharing a stack id stack on each other; bars in different stacks sit side by side. */
  readonly stack?: string;
  readonly curve?: Curve;
  /** A dashed line, for targets, forecasts and comparisons to a previous period. */
  readonly dashed?: boolean;
  /** Draw a dot on every point (lines and areas; skipped past 60 points where dots would merge). */
  readonly dots?: boolean;
}
/** A horizontal (or, for horizontal bars, vertical) rule at a value: a target, a limit, an average. */
export interface ReferenceLine {
  readonly value: number;
  readonly label?: string;
}
/** Everything the engine needs to know about a cartesian chart; the React props extend this. */
export interface CartesianOptions<T> {
  /** The rows to plot, one per x value. */
  readonly data: readonly T[];
  /** Reads the x value (category, number or date) of a row. */
  readonly x: (row: T) => XValue;
  /** The series to draw; each reads one value per row. */
  readonly series: readonly ChartSeries<T>[];
  /** The chart's name; shown in the header and used as the accessible name and table caption. */
  readonly title: string;
  /**
   * Plot height in pixels (the width follows the container).
   * @default 240
   */
  readonly height?: number;
  /** `horizontal` lays categories down the left edge; for bar charts with long category names. */
  readonly orientation?: "vertical" | "horizontal";
  /** 100% stacks: each stack's values become shares of their row total. */
  readonly normalise?: boolean;
  /** The type a series gets when it does not name one. */
  readonly defaultType?: SeriesType;
  /** Formats x for axis labels and the tooltip title (dates default to the axis' granularity). */
  readonly formatX?: (value: XValue) => string;
  /** Formats values in the tooltip and the table. Default: the formats adapter's `number`. */
  readonly formatValue?: (value: number) => string;
  /** Formats value-axis ticks. Default: the formats adapter's `axis`, or percentages for 100% stacks. */
  readonly formatTick?: (value: number) => string;
  /** Fixes the value axis instead of fitting the data (still widened to whole ticks). */
  readonly valueDomain?: readonly [number, number];
  /** Start the value axis at zero. Default: on when there are bars or areas, off for line-only charts. */
  readonly zero?: boolean;
  /** How lines and areas pass through their points, for series that do not set their own. */
  readonly curve?: Curve;
  /** Rules drawn across the plot at fixed values: targets, limits, averages. */
  readonly references?: readonly ReferenceLine[];
  /** Label each line at its last point (direct labels, so identity never rests on colour alone). */
  readonly endLabels?: boolean;
  /** A title for the x axis. */
  readonly xLabel?: string;
  /** A title for the value axis. */
  readonly valueLabel?: string;
}
/** The default plot height. */
export declare const CARTESIAN_HEIGHT = 240;
/** Above this many points, per-point dots and enter staggers are dropped. */
export declare const DENSE_POINTS = 60;
/** Band (categories), time or plain numbers on x. */
export type XKind = "band" | "time" | "number";
/** A visible series after stacking. */
export interface ResolvedSeries<T> {
  readonly def: ChartSeries<T>;
  readonly type: SeriesType;
  readonly color: string;
  /** Value spans per row, after stacking: [base, top]; lines use the top. */
  readonly spans: readonly ([number, number] | null)[];
  /** The raw values per row (before normalising), for the tooltip and the table. */
  readonly raw: readonly (number | null)[];
  readonly stacked: boolean;
}
/** Everything that does not depend on the measured width. */
export interface CartesianModel<T> {
  readonly kind: XKind;
  readonly rows: readonly T[];
  readonly xs: readonly XValue[];
  readonly numericXs: readonly number[];
  readonly resolved: readonly ResolvedSeries<T>[];
  readonly unit: DateUnit;
  readonly formatX: (value: XValue) => string;
  readonly formatTitle: (value: XValue) => string;
  readonly formatValue: (value: number) => string;
  readonly table: ChartTable;
  readonly summary: string;
  readonly legendItems: readonly LegendItem[];
  readonly normalise: boolean;
}
/** The legend swatch for a series type. */
export declare function seriesMark(type: SeriesType, dashed?: boolean): LegendMark;
/** A finite number, or null for a gap. */
export declare function finite(value: number | null | undefined): number | null;
/** Sorted rows, x kind, stacked spans, the table, the summary and the legend items for the visible series. */
export declare function buildCartesianModel<T>(options: CartesianOptions<T>, hidden: ReadonlySet<string>, adapters: ChartAdapters): CartesianModel<T>;
/** One bar (or stacked segment) ready to draw. `grow` names the enter-animation direction class. */
export interface BarMark {
  readonly key: string;
  readonly series: string;
  readonly index: number;
  readonly d: string;
  readonly color: string;
  readonly grow: "dkc-grow-up" | "dkc-grow-down" | "dkc-grow-right" | "dkc-grow-left";
}
/** One area fill; `gradient` means a soft vertical fade (single areas) rather than a solid stacked band. */
export interface AreaMark {
  readonly key: string;
  readonly series: string;
  readonly d: string;
  readonly color: string;
  readonly gradient: boolean;
}
/** One line (also the top edge of each area). */
export interface LineMark {
  readonly key: string;
  readonly series: string;
  readonly d: string;
  readonly stroke: string;
  readonly width: number;
  readonly dashed: boolean;
}
/** A point on a line or area, in plot pixels. */
export interface DotMark {
  readonly key: string;
  readonly series: string;
  readonly index: number;
  readonly x: number;
  readonly y: number;
  readonly color: string;
}
/** A direct label at a line's last point, already pushed apart from its neighbours. */
export interface EndLabelMark {
  readonly key: string;
  readonly label: string;
  readonly color: string;
  readonly x: number;
  readonly y: number;
}
/** A reference rule at its pixel position along the value axis. */
export interface ReferenceMark {
  readonly key: string;
  readonly position: number;
  readonly label?: string;
}
/** The plot at one width: scales, ticks, margins and every mark's geometry. */
export interface CartesianLayout {
  readonly width: number;
  readonly height: number;
  readonly horizontal: boolean;
  readonly margin: {
    readonly top: number;
    readonly right: number;
    readonly bottom: number;
    readonly left: number;
  };
  readonly plotW: number;
  readonly plotH: number;
  readonly domain: readonly [number, number];
  readonly valueScale: LinearScale;
  readonly band: BandScale;
  /** Each row's centre along the category axis. */
  readonly positions: readonly number[];
  readonly categoryLength: number;
  readonly valueTicks: readonly Tick[];
  readonly categoryTicks: readonly Tick[];
  readonly anyBar: boolean;
  /** The value-axis pixel of zero (or the nearest domain end). */
  readonly baseline: number;
  readonly dense: boolean;
  readonly bars: readonly BarMark[];
  readonly areas: readonly AreaMark[];
  readonly lines: readonly LineMark[];
  readonly dots: readonly DotMark[];
  readonly endLabels: readonly EndLabelMark[];
  readonly references: readonly ReferenceMark[];
  /** Whether any series stacks (tooltips then list top-first). */
  readonly stacked: boolean;
}
/** Lays the model out at `width`. Pure: the same inputs always give the same geometry, on the server too. */
export declare function layoutCartesian<T>(model: CartesianModel<T>, options: CartesianOptions<T>, width: number, adapters: ChartAdapters): CartesianLayout;
/** The active point of each line or area at row `index`. */
export declare function activePoints<T>(model: CartesianModel<T>, layout: CartesianLayout, index: number): DotMark[];
/** The row under a pointer at plot-local `(px, py)`, or null when it is outside the plot (4px slack). */
export declare function pointerRow<T>(model: CartesianModel<T>, layout: CartesianLayout, px: number, py: number): number | null;
/** The tooltip title, rows (stacks top-first, plus a Total) and the announced sentence for row `index`. */
export declare function cartesianReadout<T>(model: CartesianModel<T>, index: number, formats: ChartAdapters["formats"]): Readout | null;
/** Where the tooltip anchors (frame pixels) for row `index`; `pointer` is the pointer's offset across the categories, if any. */
export declare function tooltipAnchor<T>(model: CartesianModel<T>, layout: CartesianLayout, index: number, pointer: number | null): {
  x: number;
  y: number;
};
//#endregion