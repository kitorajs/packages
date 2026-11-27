import { LegendPosition } from "../core/chart.js";
import { GaugeSegment } from "../core/gauge.js";
import { ChartFrameOptions } from "./frame.js";
import { ReactNode } from "react";
//#region src/ui/gauge.d.ts
/** The default dial size, px. */
export declare const GAUGE_SIZE = 160;
/** Props of `GaugeChart`. */
export interface GaugeChartProps extends ChartFrameOptions {
  /** The value shown. Outside `min..max` the dial stops at the end, while the text and `aria-valuetext` keep the real value. */
  readonly value: number;
  /**
   * The value at the start of the dial.
   * @default 0
   */
  readonly min?: number;
  /**
   * The value at the end of the dial.
   * @default 100
   */
  readonly max?: number;
  /** The accessible name; shown by the frame unless `hideTitle`. */
  readonly title: string;
  /**
   * Where the dial starts, degrees clockwise from 12 o'clock.
   * @default -120
   */
  readonly startAngle?: number;
  /**
   * Where the dial ends, degrees clockwise from 12 o'clock.
   * @default 120
   */
  readonly endAngle?: number;
  /** The arc's thickness in pixels; default a tenth of the size. */
  readonly thickness?: number;
  /** The value arc's colour; default the band the value ends in, else the first palette slot. */
  readonly color?: string;
  /** Coloured bands on the track (green to 60, amber to 85, red above); a legend lists them. */
  readonly segments?: readonly GaugeSegment[];
  /** Formats the centre text and `aria-valuetext`; default the formats adapter's `number`. */
  readonly format?: (value: number) => string;
  /** A caption under the value ("of 100", "CPU"). */
  readonly centerLabel?: string;
  /** Replaces the centre content (value and caption). */
  readonly children?: ReactNode;
  /**
   * The dial's diameter in pixels; it shrinks to the plot's width.
   * @default 160
   */
  readonly size?: number;
  /** Where the band legend sits, or `none`; when unset it is `bottom` with `segments` and `none` without. */
  readonly legend?: LegendPosition;
}
/**
 * A single value on a dial: `value` between `min` and `max`, optional coloured `segments`, the formatted value in the
 * centre. A change of value animates the arc (none under reduced motion).
 */
export declare function GaugeChart(props: GaugeChartProps): import("react/jsx-runtime").JSX.Element;
//#endregion