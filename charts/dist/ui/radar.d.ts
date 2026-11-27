import { LegendPosition, Readout } from "../core/chart.js";
import { ChartSeries } from "../core/cartesian.js";
import { PolarGridShape } from "../core/polar.js";
import { ActiveIndexOptions, SeriesVisibilityOptions } from "../react/use-cartesian.js";
import "../react/index.js";
import { ChartFrameOptions } from "./frame.js";
import { ReactNode } from "react";
//#region src/ui/radar.d.ts
/** The default plot height of a radar, px. */
export declare const RADAR_HEIGHT = 280;
/** Props of `RadarChart`. The active index is the axis (the row). */
export interface RadarChartProps<T> extends ChartFrameOptions, SeriesVisibilityOptions, ActiveIndexOptions {
  /** The rows, one per axis (metric). */
  readonly data: readonly T[];
  /** Reads an axis' name (the metric). */
  readonly axis: (row: T) => string;
  /** The series compared; each reads one value per axis. `color` defaults to the palette slot at its position. */
  readonly series: readonly ChartSeries<T>[];
  /** The chart's name; shown in the header and used as the accessible name and table caption. */
  readonly title: string;
  /** Fixes the value range from the centre outwards; default a nice `0..max` over every series. */
  readonly domain?: readonly [number, number];
  /**
   * The grid: polygons through the spokes, or circles.
   * @default "polygon"
   */
  readonly shape?: PolarGridShape;
  /** How many grid rings; default nice ticks for the domain. */
  readonly rings?: number;
  /**
   * Whether to fill each shape (translucent) under its outline.
   * @default true
   */
  readonly fill?: boolean;
  /**
   * Whether to draw a dot on every point.
   * @default false
   */
  readonly dots?: boolean;
  /**
   * Whether to shade alternate bands between the rings.
   * @default false
   */
  readonly stripes?: boolean;
  /** Formats values in the tooltip, the live region, the table and the radius axis. Default: the formats adapter's `number`. */
  readonly formatValue?: (value: number) => string;
  /**
   * Plot height in pixels; the circle fits `min(width, height)`.
   * @default 280
   */
  readonly height?: number;
  /** Where the legend sits, or `none`; when unset it is `top` with several series and `none` with one. */
  readonly legend?: LegendPosition;
  /**
   * Whether to show the tooltip for the active axis.
   * @default true
   */
  readonly tooltip?: boolean;
  /** Replaces the tooltip's content; given the readout (axis, rows) and the active axis index. */
  readonly renderTooltip?: (readout: Readout, index: number) => ReactNode;
  /** Called as the reader moves between axes (pointer or keyboard), with the axis index; `null` when they leave. */
  readonly onActiveChange?: (index: number | null) => void;
}
/**
 * A radar (spider) chart. Hover or arrow keys pick an axis: its spoke is emphasised, each visible series' point on it is
 * ringed and the tooltip lists every value on it. Legend entries toggle series.
 */
export declare function RadarChart<T>(props: RadarChartProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion