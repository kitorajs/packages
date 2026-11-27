import { Readout } from "../core/chart.js";
import { FunnelLabels, FunnelShape } from "../core/funnel.js";
import { ActiveIndexOptions } from "../react/use-cartesian.js";
import "../react/index.js";
import { ChartFrameOptions } from "./frame.js";
import { ReactNode } from "react";
//#region src/ui/funnel.d.ts
/** The default plot height of a funnel, px. */
export declare const FUNNEL_HEIGHT = 260;
/** Props of `FunnelChart`. The active index is the stage. */
export interface FunnelChartProps<T> extends ChartFrameOptions, ActiveIndexOptions {
  /** The stages, in order; never sorted (a stage larger than the one before it is drawn as it is). */
  readonly data: readonly T[];
  /** Reads a stage's name. */
  readonly label: (row: T) => string;
  /** Reads a stage's count; negative values count as zero. */
  readonly value: (row: T) => number;
  /** Per-stage colour; default one palette slot darkening by step (or each stage's slot with `colorBy="stage"`). */
  readonly color?: (row: T, index: number) => string;
  /**
   * `step` shades one colour darker per stage; `stage` gives each stage its own categorical slot.
   * @default "step"
   */
  readonly colorBy?: "step" | "stage";
  /** The chart's name; shown in the header and used as the accessible name and table caption. */
  readonly title: string;
  /**
   * `vertical` puts the widest stage on top; `horizontal` reads from the inline start.
   * @default "vertical"
   */
  readonly orientation?: "vertical" | "horizontal";
  /**
   * `funnel` joins each stage to the next as a trapezoid; `bars` draws centred bars with no joins.
   * @default "funnel"
   */
  readonly shape?: FunnelShape;
  /**
   * The space between stages in pixels.
   * @default 2
   */
  readonly gap?: number;
  /**
   * What each stage's label shows: the value, the percent, both, or nothing.
   * @default "both"
   */
  readonly labels?: FunnelLabels;
  /**
   * What the label's percent is a share of; the tooltip and the table always show both.
   * @default "first"
   */
  readonly percentOf?: "first" | "previous";
  /** Formats values in the labels, the tooltip, the live region and the table. Default: the formats adapter's `number`. */
  readonly formatValue?: (value: number) => string;
  /**
   * Plot height in pixels.
   * @default 260
   */
  readonly height?: number;
  /**
   * Whether to show the tooltip for the active stage.
   * @default true
   */
  readonly tooltip?: boolean;
  /** Replaces the tooltip's content; given the readout and the active stage's index. */
  readonly renderTooltip?: (readout: Readout, index: number) => ReactNode;
  /** Called as the reader moves between stages (pointer or keyboard), with the stage's index; `null` when they leave. */
  readonly onActiveChange?: (index: number | null) => void;
}
/** A conversion funnel. Hover or arrow keys pick a stage; the tooltip shows its value, % of the first and % of the previous step. */
export declare function FunnelChart<T>(props: FunnelChartProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion