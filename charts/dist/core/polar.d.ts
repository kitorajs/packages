import { LinearScale } from "./scale.js";
import { Point } from "./shape.js";
import { TextMeasure } from "./measure.js";
import { ChartAdapters } from "./adapters.js";
import { ChartTable, LegendItem, Readout } from "./chart.js";
import { ChartSeries } from "./cartesian.js";
//#region src/core/polar.d.ts
/**
 * The angle of each of `count` categories, evenly around `startAngle`..`endAngle`. A full turn (the default, from 12
 * o'clock) puts them `turn / count` apart, so the last does not land on the first; a partial sweep puts the first at the
 * start and the last at the end.
 */
export declare function polarAngles(count: number, startAngle?: number, endAngle?: number): number[];
/** The value ticks and the radial scale of a polar plot. */
export interface RadialScale {
  /** Value → distance from the centre in pixels, clamped to 0..radius so an out-of-domain value never leaves the plot. */
  readonly scale: LinearScale;
  readonly domain: readonly [number, number];
  /** The grid values, inner to outer, ending at the domain's top. */
  readonly ticks: readonly number[];
}
/**
 * The radial value scale: `domain` when given, otherwise a nice `0..max` (or `min..max` when values go below zero), with
 * `rings` evenly spaced grid values when given and nice ticks otherwise. The centre is the domain's start.
 */
export declare function radialScale(values: readonly number[], radius: number, options?: {
  readonly domain?: readonly [number, number];
  readonly rings?: number;
}): RadialScale;
/** How grid rings are drawn: true circles, or polygons through the spokes (the classic radar web). */
export type PolarGridShape = "circle" | "polygon";
/** Every grid shape, for pickers and validation. */
export declare const POLAR_GRID_SHAPES: readonly PolarGridShape[];
/** A grid ring (centred on the origin) as a closed path. A polygon needs at least three angles; fewer falls back to a circle. */
export declare function gridRingPath(r: number, angles: readonly number[], shape: PolarGridShape): string;
/** Where an angle label sits and how it is anchored: left of centre it ends at the spoke, right of it it starts there. */
export interface AngleLabelAnchor {
  readonly x: number;
  readonly y: number;
  readonly textAnchor: "start" | "middle" | "end";
  /** The baseline shift in pixels so the text sits outside the ring: above at the top, below at the bottom, centred at the sides. */
  readonly dy: number;
}
/** The anchor of a label for `angle` at `radius` from the centre, for text `fontSize` px tall. */
export declare function angleLabelAnchor(angle: number, radius: number, fontSize?: number): AngleLabelAnchor;
/** One series' points around the categories; a missing value is drawn at the centre and flagged. */
export interface RadarPoint {
  readonly x: number;
  readonly y: number;
  readonly value: number | null;
  readonly missing: boolean;
}
/** The points of one series: each value at its category's angle, a missing value (null, NaN) at the centre. */
export declare function radarPoints(values: readonly (number | null | undefined)[], angles: readonly number[], scale: LinearScale): RadarPoint[];
/** A closed path through a series' points (the radar shape); empty with no points. */
export declare function radarPath(points: readonly Point[]): string;
/** The smallest angular distance between two angles, 0..π. */
export declare function angleDistance(a: number, b: number): number;
/** The angle of a point relative to the centre, clockwise from 12 o'clock, 0..2π. */
export declare function pointAngle(x: number, y: number): number;
/** The index of the category whose spoke is nearest a point (relative to the centre), or null beyond `maxRadius` or with no categories. */
export declare function nearestSpoke(x: number, y: number, angles: readonly number[], maxRadius: number): number | null;
/** Shortens `label` with an ellipsis until `measure` says it fits `maxWidth`; returns it whole when it fits, "…" at worst. */
export declare function truncateLabel(label: string, maxWidth: number, measure: TextMeasure): string;
/** What the polar model needs: one row per category, the series read from each row. The React props extend this. */
export interface PolarOptions<T> {
  /** The rows, one per category (a radar axis, a radial bar). */
  readonly data: readonly T[];
  /** Reads a row's category name. */
  readonly axis: (row: T) => string;
  /** The series; each reads one value per row. */
  readonly series: readonly ChartSeries<T>[];
  /** The chart's name; the accessible name, the table caption and the summary's first words. */
  readonly title: string;
  /** Fixes the radial value axis (the centre is its start); default a nice `0..max` over every series. */
  readonly domain?: readonly [number, number];
  /** Formats values in the tooltip, the live region, the table and the radius axis. Default: the formats adapter's `number`. */
  readonly formatValue?: (value: number) => string;
}
/** One series of the model with its values per category. */
export interface PolarSeries<T> {
  readonly def: ChartSeries<T>;
  readonly key: string;
  readonly label: string;
  readonly color: string;
  /** Its position in the series list (its palette slot, kept when others hide). */
  readonly index: number;
  readonly hidden: boolean;
  /** One value per category; `null` = missing. */
  readonly values: readonly (number | null)[];
}
/** Everything about a polar chart that does not depend on its size. */
export interface PolarModel<T> {
  readonly rows: readonly T[];
  readonly categories: readonly string[];
  /** Every series, hidden ones included (the legend lists them all). */
  readonly series: readonly PolarSeries<T>[];
  /** The series drawn. */
  readonly visible: readonly PolarSeries<T>[];
  /** Every finite value of every series: the default domain covers them all, so hiding a series never rescales the others. */
  readonly values: readonly number[];
  readonly formatValue: (value: number) => string;
  readonly table: ChartTable;
  readonly summary: string;
  readonly legendItems: readonly LegendItem[];
  readonly domain?: readonly [number, number];
}
/** The word a missing value reads as in the readout and the table. */
export declare const MISSING_TEXT = "missing";
/** Categories, series values, the table (categories as rows, series as columns), the summary and the legend. */
export declare function buildPolarModel<T>(options: PolarOptions<T>, hidden: ReadonlySet<string>, adapters: ChartAdapters): PolarModel<T>;
/** What a reader hears and sees for the category at `index`: "Speed: Model A 7, Model B 5" over the visible series. */
export declare function polarReadout<T>(model: PolarModel<T>, index: number): Readout | null;
/** A grid ring with its value (the radius axis labels one per ring). */
export interface PolarRing {
  readonly key: string;
  readonly value: number;
  readonly r: number;
  readonly d: string;
}
/** A spoke from the centre to the outer ring at a category's angle. */
export interface PolarSpoke {
  readonly key: string;
  readonly index: number;
  readonly x: number;
  readonly y: number;
}
/** A category label outside the outer ring; `text` is truncated to fit, `full` is the whole name (shown as a `<title>`). */
export interface PolarAngleLabel extends AngleLabelAnchor {
  readonly key: string;
  readonly index: number;
  readonly text: string;
  readonly full: string;
  readonly truncated: boolean;
}
/** A radius-axis label, placed along the first spoke. */
export interface PolarRadiusTick {
  readonly key: string;
  readonly value: number;
  readonly label: string;
  readonly x: number;
  readonly y: number;
}
/** One visible series drawn as a radar shape. */
export interface RadarMark {
  readonly key: string;
  readonly series: string;
  readonly color: string;
  readonly d: string;
  readonly points: readonly RadarPoint[];
}
/** The size-dependent geometry every polar part draws from; coordinates of marks are relative to the centre (`cx`, `cy`). */
export interface PolarLayout {
  readonly width: number;
  readonly height: number;
  readonly cx: number;
  readonly cy: number;
  /** The outer ring's radius. */
  readonly radius: number;
  readonly angles: readonly number[];
  readonly shape: PolarGridShape;
  readonly scale: LinearScale;
  readonly domain: readonly [number, number];
  readonly rings: readonly PolarRing[];
  readonly spokes: readonly PolarSpoke[];
  readonly angleLabels: readonly PolarAngleLabel[];
  readonly radiusTicks: readonly PolarRadiusTick[];
  readonly radar: readonly RadarMark[];
  /** One concentric bar per category (the radial bar chart); empty for a radar. */
  readonly bars: readonly RadialBarMark[];
  /** How many categories the layout has (the keyboard steps through them; 0 draws the empty state). */
  readonly count: number;
  /** How far from the centre the pointer still picks a category (the outer ring plus the label band). */
  readonly hitRadius: number;
}
/** Options of `layoutPolar`. */
export interface PolarLayoutOptions {
  readonly width: number;
  readonly height: number;
  /** @default "polygon" */
  readonly shape?: PolarGridShape;
  /** Grid rings; default nice ticks. */
  readonly rings?: number;
  /** Where the first category sits, radians clockwise from 12 o'clock. @default 0 */
  readonly startAngle?: number;
  /** Where the sweep ends. @default startAngle + 2π */
  readonly endAngle?: number;
}
/**
 * The radar layout at a size: the circle fits `min(width, height)`, shrunk so the measured category labels fit beside it
 * (down to half the half-size, after which labels truncate with an ellipsis), then rings, spokes, labels, radius ticks
 * and one closed shape per visible series. Empty data gives an empty layout with no NaN anywhere.
 */
export declare function layoutPolar<T>(model: PolarModel<T>, options: PolarLayoutOptions, adapters: ChartAdapters): PolarLayout;
/** The category under a point given in plot pixels (from the plot's top-left), or null: the nearest spoke on a radar, the ring under the point on a radial bar. */
export declare function polarHitIndex(layout: PolarLayout, x: number, y: number): number | null;
/** Where the tooltip anchors for the category at `index`, in plot pixels: the outermost visible point on its spoke (a radar), the end of its bar (a radial bar). */
export declare function polarAnchor(layout: PolarLayout, index: number): {
  x: number;
  y: number;
} | null;
/**
 * An annular sector with semicircular ends (a bar along a ring with round caps), centred on the origin. The caps stay
 * inside `startAngle`..`endAngle`: the straight part is shortened by each cap, and a sweep too short for two caps draws
 * one round dot at the start. Empty for a zero sweep or no thickness.
 */
export declare function roundedArcPath(inner: number, outer: number, startAngle: number, endAngle: number): string;
/** What the radial bar model needs: one row per bar. */
export interface RadialBarOptions<T> {
  readonly data: readonly T[];
  /** Reads a bar's name. */
  readonly label: (row: T) => string;
  /** Reads a bar's value; negative and non-finite values count as zero (a bar cannot run backwards). */
  readonly value: (row: T) => number;
  /** Per-bar colour; defaults to the categorical slot at the row's input position (kept when sorted). */
  readonly color?: (row: T, index: number) => string;
  readonly title: string;
  /** The value of a full sweep (a goal such as 100); default the largest value. */
  readonly max?: number;
  /** Largest first (outermost) instead of input order. @default false */
  readonly sort?: boolean;
  /** Formats values in the tooltip, the live region, the labels and the table. Default: the formats adapter's `number`. */
  readonly formatValue?: (value: number) => string;
}
/** The radial bar model: a polar model with one series (the value) plus the full-sweep value and each bar's colour and share. */
export interface RadialBarModel<T> extends PolarModel<T> {
  /** The value of a full sweep. */
  readonly max: number;
  /** Each bar's colour, in drawing order (outermost first). */
  readonly colors: readonly string[];
  /** Each bar's value, in drawing order, negatives and gaps as 0. */
  readonly amounts: readonly number[];
  /** Each bar's value as a share of `max`, 0..1 (more than 1 when a value passes a fixed `max`; the bar stops at the end). */
  readonly shares: readonly number[];
  readonly formatPercent: (share: number) => string;
}
/** Bars in drawing order (input order, or largest first), the table (label, value, share of max), the summary and the legend. */
export declare function buildRadialBarModel<T>(options: RadialBarOptions<T>, adapters: ChartAdapters): RadialBarModel<T>;
/** What a reader hears and sees for the bar at `index`: "Storage: 72 of 100, 72%". */
export declare function radialBarReadout<T>(model: RadialBarModel<T>, index: number): Readout | null;
/** One bar of a radial bar chart: its ring, its track (the full sweep) and its value arc, with the label at its start. */
export interface RadialBarMark {
  readonly key: string;
  readonly index: number;
  readonly color: string;
  readonly inner: number;
  readonly outer: number;
  /** The ring's centre line radius. */
  readonly mid: number;
  readonly startAngle: number;
  readonly endAngle: number;
  /** Where the bar ends (the value's angle). */
  readonly valueAngle: number;
  /** The bar (rounded ends); empty for a zero value. */
  readonly d: string;
  /** The track behind the bar (the full sweep, rounded ends). */
  readonly track: string;
  /** The category name at the bar's start, truncated to fit; `full` is the whole name. */
  readonly label: {
    readonly x: number;
    readonly y: number;
    readonly textAnchor: "start" | "middle" | "end";
    readonly text: string;
    readonly full: string;
    readonly truncated: boolean;
  };
}
/** Options of `layoutRadialBars`. */
export interface RadialBarLayoutOptions {
  readonly width: number;
  readonly height: number;
  /** Where every bar starts, radians clockwise from 12 o'clock. @default 0 */
  readonly startAngle?: number;
  /** Where a full bar ends. @default 1.5π (270°) */
  readonly endAngle?: number;
  /** Each bar's thickness, px; default fitted to the radius (6 to 28). */
  readonly barSize?: number;
  /** The space between bars, px. @default 4 */
  readonly gap?: number;
}
/**
 * The radial bar layout: the circle fits `min(width, height)`, one ring per bar from the outside in (the first row
 * outermost), each bar's track the full sweep and its value arc from the start to the value's angle, and each name at
 * the bar's start on the side the sweep leaves open. Empty data gives an empty layout with no NaN anywhere.
 */
export declare function layoutRadialBars<T>(model: RadialBarModel<T>, options: RadialBarLayoutOptions, adapters: ChartAdapters): PolarLayout;
/** The bar whose ring is under a point in plot pixels (anywhere along its track), or null. */
export declare function radialBarHitIndex(layout: PolarLayout, x: number, y: number): number | null;
//#endregion