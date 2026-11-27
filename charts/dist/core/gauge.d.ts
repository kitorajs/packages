import { ArcGeometry } from "./shape.js";
//#region src/core/gauge.d.ts
/** A coloured band on the gauge's track, from the previous band's end (or the minimum) up to `to`. */
export interface GaugeSegment {
  /** Where the band ends, in value units; bands are read in order of `to`. */
  readonly to: number;
  /** Any CSS colour. */
  readonly color: string;
  /** Names the band in the legend, the table and the summary ("Healthy"). */
  readonly label?: string;
}
/** What `layoutGauge` needs. Angles are radians clockwise from 12 o'clock. */
export interface GaugeOptions {
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly startAngle: number;
  readonly endAngle: number;
  /** The dial's box (width and height of a full circle), px. */
  readonly size: number;
  /** The stroke width, px. */
  readonly thickness: number;
  readonly segments?: readonly GaugeSegment[];
}
/** One band drawn on the track. */
export interface GaugeBand {
  readonly key: string;
  readonly from: number;
  readonly to: number;
  readonly color: string;
  readonly label?: string;
  /** The band's stretch of the track, as an open arc in the box (stroke it, butt caps). */
  readonly d: string;
}
/** The gauge at a size: the track and value geometry, the bands, the clamped value and the box it needs. */
export interface GaugeLayout {
  /** The value kept inside min..max (what the dial and `aria-valuenow` show; the text keeps the real value). */
  readonly clamped: number;
  /** How much of the sweep the value fills, 0..1. */
  readonly fraction: number;
  /** The track and the value dash: `arcGeometry` over the whole sweep with `fraction` painted. */
  readonly arc: ArcGeometry;
  readonly bands: readonly GaugeBand[];
  /** The band the value ends in, or -1 without bands. */
  readonly bandIndex: number;
  /** The height the dial needs: the arc's extent in the box (a 240° dial is shorter than a full ring), px. */
  readonly height: number;
  /** How far down the box the dial's top sits once trimmed to `height` (the box's top is cut where the arc does not reach), px. */
  readonly offsetY: number;
}
/** The y extent (top, bottom) of a sweep on the unit circle, y down: the end points and any of 12 / 6 o'clock inside it. */
export declare function sweepExtent(startAngle: number, endAngle: number): {
  top: number;
  bottom: number;
};
/** The gauge's geometry: the value clamped into min..max, the shared arc with that share painted, the bands and the trimmed box. */
export declare function layoutGauge(options: GaugeOptions): GaugeLayout;
//#endregion