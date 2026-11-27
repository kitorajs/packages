import { ChartAdapters } from "./adapters.js";
import { ChartTable, Readout } from "./chart.js";
//#region src/core/funnel.d.ts
/** What the funnel model needs: one row per stage, in order. */
export interface FunnelOptions<T> {
  readonly data: readonly T[];
  readonly label: (row: T) => string;
  /** A stage's count; negative and non-finite values count as zero. */
  readonly value: (row: T) => number;
  /** Per-stage colour; default one palette slot darkening by step, or each stage's own slot with `colorBy="stage"`. */
  readonly color?: (row: T, index: number) => string;
  /** @default "step" */
  readonly colorBy?: "step" | "stage";
  readonly title: string;
  readonly formatValue?: (value: number) => string;
}
/** One stage with its shares. */
export interface FunnelStage<T> {
  readonly row: T;
  readonly label: string;
  readonly value: number;
  readonly color: string;
  /** Share of the first stage, or null when the first is 0. */
  readonly ofFirst: number | null;
  /** Share of the previous stage, or null for the first stage and after a 0. */
  readonly ofPrevious: number | null;
}
/** The funnel's size-free model. */
export interface FunnelModel<T> {
  readonly stages: readonly FunnelStage<T>[];
  readonly formatValue: (value: number) => string;
  readonly formatPercent: (share: number) => string;
  readonly table: ChartTable;
  readonly summary: string;
}
/** Stages in order with their shares of the first and the previous stage, the table, the summary. */
export declare function buildFunnelModel<T>(options: FunnelOptions<T>, adapters: ChartAdapters): FunnelModel<T>;
/** "Signed up 1,240 · 31% of Visitors · 62% of the previous step", with tooltip rows for the same three facts. */
export declare function funnelReadout<T>(model: FunnelModel<T>, index: number): Readout | null;
/** How a funnel is drawn. */
export type FunnelShape = "funnel" | "bars";
/** What the label on each stage shows. */
export type FunnelLabels = "value" | "percent" | "both" | "none";
/** One stage at a size: its shape, its band (for hit testing and the active highlight) and its value label. */
export interface FunnelMark {
  readonly key: string;
  readonly index: number;
  readonly color: string;
  /** The stage's shape (a trapezoid to the next stage, or a bar); empty for a zero stage. */
  readonly d: string;
  /** The stage's band across the plot: its slot along the funnel's axis. */
  readonly band: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
  /** The stage's name: at the inline start (vertical) or under the stage (horizontal). */
  readonly name: {
    readonly x: number;
    readonly y: number;
    readonly textAnchor: "start" | "middle" | "end";
    readonly text: string;
    readonly full: string;
  };
  /** The value label, or null with `labels="none"`; `inside` labels sit on a surface pill so they read on any fill. */
  readonly valueLabel: {
    readonly x: number;
    readonly y: number;
    readonly textAnchor: "start" | "middle" | "end";
    readonly text: string;
    readonly inside: boolean;
    readonly width: number;
  } | null;
}
/** The funnel layout. */
export interface FunnelLayout {
  readonly width: number;
  readonly height: number;
  readonly marks: readonly FunnelMark[];
  readonly horizontal: boolean;
}
/** Options of `layoutFunnel`. */
export interface FunnelLayoutOptions {
  readonly width: number;
  readonly height: number;
  /** @default "vertical" */
  readonly orientation?: "vertical" | "horizontal";
  /** @default "funnel" */
  readonly shape?: FunnelShape;
  /** @default 2 */
  readonly gap?: number;
  /** @default "both" */
  readonly labels?: FunnelLabels;
  /** @default "first" */
  readonly percentOf?: "first" | "previous";
  /** Right to left: names and outside labels swap sides, a horizontal funnel starts at the right. @default "ltr" */
  readonly direction?: "ltr" | "rtl";
}
/** The text of a stage's value label. */
export declare function funnelLabelText<T>(model: FunnelModel<T>, index: number, labels: FunnelLabels, percentOf: "first" | "previous"): string;
/**
 * The funnel at a size. Stage widths (heights when horizontal) are shares of the largest stage, never reordered. A value
 * label sits inside its stage when it fits, else beside it on the inline-end side when there is room, else centred on the
 * stage over a pill, clamped to the plot, so no label ever leaves the plot.
 */
export declare function layoutFunnel<T>(model: FunnelModel<T>, options: FunnelLayoutOptions, adapters: ChartAdapters): FunnelLayout;
/** The stage under a point in plot pixels: the band along the funnel's axis, across the whole plot. */
export declare function funnelHitIndex(layout: FunnelLayout, x: number, y: number): number | null;
//#endregion