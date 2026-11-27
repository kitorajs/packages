//#region src/core/shape.d.ts
/** A point in pixels; `null` coordinates break a line (a gap for a missing value). */
export interface Point {
  readonly x: number;
  readonly y: number;
}
/**
 * How a line passes through its points. `monotone` is a smooth curve that never overshoots a data
 * point (no fake peaks between samples, unlike a plain cubic); `step` holds each value until the next.
 */
export type Curve = "linear" | "monotone" | "step";
/** Every curve, for pickers and validation. */
export declare const CURVES: readonly Curve[];
/** One SVG path for a polyline; each run of non-null points becomes its own subpath, so gaps stay gaps. */
export declare function linePath(points: readonly (Point | null)[], curve?: Curve): string;
/**
 * A closed area between a top line and a baseline; `bottom` is per point (a stacked area's lower edge)
 * and must have the same length as `top`. A null in either breaks the area.
 */
export declare function areaPath(top: readonly (Point | null)[], bottom: readonly (Point | null)[], curve?: Curve): string;
/** One slice of a pie layout: its angles in radians, clockwise from 12 o'clock. */
export interface PieSlice {
  readonly index: number;
  readonly value: number;
  readonly startAngle: number;
  readonly endAngle: number;
  /** The slice's share of the total, 0–1. */
  readonly fraction: number;
}
/**
 * Lays values around a circle in input order (callers sort when they want largest first). Negative and
 * non-finite values count as zero: a pie cannot show them, and silently flipping them would lie.
 */
export declare function pieLayout(values: readonly number[], padAngle?: number): PieSlice[];
/**
 * An annular sector path centred on the origin. `inner` 0 draws a pie wedge; angles are radians clockwise
 * from 12 o'clock. A full circle is drawn as two half arcs, since one SVG arc cannot close on itself.
 */
export declare function arcPath(inner: number, outer: number, startAngle: number, endAngle: number): string;
/** Options of `arcGeometry`: a stroked arc in a `size` × `size` box. */
export interface ArcGeometryOptions {
  /** The box's width and height in pixels; the arc is centred in it. */
  readonly size: number;
  /** The stroke width in pixels; the radius is `(size - thickness) / 2`, so the stroke stays inside the box. */
  readonly thickness: number;
  /**
   * Where the arc starts, radians clockwise from 12 o'clock.
   * @default 0
   */
  readonly startAngle?: number;
  /**
   * Where the arc ends, radians clockwise from 12 o'clock; a sweep of 2π or more is a full ring.
   * @default 2π
   */
  readonly endAngle?: number;
  /**
   * The painted share of the arc, 0 to 1 (clamped; NaN paints nothing).
   * @default 1
   */
  readonly fraction?: number;
}
/** A stroked arc: its circle, its length, the track path and the dash that paints a share of it. */
export interface ArcGeometry {
  /** The centre's x in the box. */
  readonly cx: number;
  /** The centre's y in the box. */
  readonly cy: number;
  /** The radius of the stroke's centre line: `(size - thickness) / 2`. */
  readonly r: number;
  /** The stroke width. */
  readonly strokeWidth: number;
  /** The arc's length in pixels (`r` × sweep; the circumference for a full ring). */
  readonly length: number;
  /** The arc from `startAngle` to `endAngle` as an open path in box pixels, to stroke with no fill; a full ring is two half arcs. Empty when the sweep is 0. */
  readonly d: string;
  /** The dash that paints `fraction` of the arc from its start, with round caps. */
  readonly dash: {
    readonly strokeLinecap: "round";
    readonly strokeDasharray: number;
    readonly strokeDashoffset: number;
  };
}
/**
 * The one arc drawing behind feedback's `CircularProgress` and `Meter.Ring` and the charts kit's `GaugeChart`: a circle of
 * radius `(size - thickness) / 2` centred in a `size` box, painted from `startAngle` by a dash of the arc's length offset by
 * the unpainted share. A full sweep gives exactly the circle and dash those rings have always drawn (`strokeDasharray` = 2πr,
 * `strokeDashoffset` = 2πr × (1 − fraction)); a partial sweep (a 240° dial) uses the same radius rule, caps and dash.
 * A reversed sweep (end before start) is treated as empty.
 */
export declare function arcGeometry({ size, thickness, startAngle, endAngle, fraction }: ArcGeometryOptions): ArcGeometry;
/** A point at `radius` and `angle` (radians clockwise from 12 o'clock), in SVG coordinates (y down). */
export declare function polar(radius: number, angle: number): [number, number];
/** Which end of a bar carries the rounded corners: the data end, away from the baseline. */
export type BarEnd = "top" | "bottom" | "right" | "left" | "none";
/**
 * A bar rectangle with its two corners at `end` rounded by `radius` (clamped to fit), so bars read as
 * anchored to the baseline and rounded only where the value ends.
 */
export declare function barPath(x: number, y: number, width: number, height: number, radius: number, end: BarEnd): string;
//#endregion