//#region src/core/meter.d.ts
/** The three regions of a meter's range, best first (HTML calls the last one "even less good"). */
export declare const METER_ZONES: readonly ["optimum", "suboptimal", "critical"];
/** One of `METER_ZONES`: `optimum`, `suboptimal` or `critical`. */
export type MeterZone = (typeof METER_ZONES)[number];
/** A meter's inputs; everything but `value` is optional, with the `<meter>` element's defaults. */
export interface MeterRange {
  readonly value: number;
  /** Default 0. */
  readonly min?: number;
  /** Default 1 in HTML; 100 here, matching Progress. */
  readonly max?: number;
  /** Upper end of the low region (default `min`). */
  readonly low?: number;
  /** Lower end of the high region (default `max`). */
  readonly high?: number;
  /** The best value (default the midpoint of min and max). */
  readonly optimum?: number;
}
/** A range with every boundary resolved and clamped, as the HTML algorithm does before it compares. */
export interface ResolvedMeter {
  /** The value, clamped to `min`..`max`. */
  readonly value: number;
  /** The low end of the range. */
  readonly min: number;
  /** The high end of the range, never below `min`. */
  readonly max: number;
  /** The upper end of the low region, clamped to the range. */
  readonly low: number;
  /** The lower end of the high region, clamped to `low`..`max`. */
  readonly high: number;
  /** The best value, clamped to the range. */
  readonly optimum: number;
}
/** The default `max` (see {@link MeterRange.max}). */
export declare const DEFAULT_METER_MAX = 100;
/**
 * Resolves the boundaries the way the HTML spec does: `max` below `min` becomes
 * `min`; `value` and `optimum` clamp into [min, max]; `low` clamps into
 * [min, max]; `high` clamps into [low, max]. A NaN or missing value reads as min.
 */
export declare function resolveMeter(range: MeterRange): ResolvedMeter;
/**
 * Which zone the value falls in (the `<meter>` gauge region):
 * - optimum between low and high: [low, high] is optimum, either side suboptimal;
 * - optimum below low: below low is optimum, [low, high] suboptimal, above high critical;
 * - optimum above high: above high is optimum, [low, high] suboptimal, below low critical.
 */
export declare function meterZone(range: MeterRange): MeterZone;
/** Everything a meter's parts read, computed once per render. */
export interface MeterState extends ResolvedMeter {
  /** Where the value sits in the range, 0 to 100 (0 when `min` equals `max`). */
  readonly percent: number;
  /** The region the value is in. */
  readonly zone: MeterZone;
}
/** The resolved range with its percentage (clamped: the value is) and zone. */
export declare function meterState(range: MeterRange): MeterState;
/**
 * Turns a meter's state into the text a screen reader hears (aria-valuetext)
 * and the Value part shows: "7.2 GB of 10 GB", "Strong", "62%". The seam for
 * units and locales.
 */
export type MeterFormatter = (state: MeterState) => string;
/** The default: the rounded percent of the range ("62%"). */
export declare const percentMeterFormat: MeterFormatter;
/**
 * The value as text for Base UI's `Meter.Root`: `value` itself through `Intl.NumberFormat(locale, format)`; without
 * `format` a percentage of 100 (so 50 reads "50%"), like Progress's.
 */
export declare function formatMeterValue(value: number, locale: Intl.LocalesArgument | undefined, format: Intl.NumberFormatOptions | undefined): string;
/** The default `aria-valuetext` of `Meter.Root`: the formatted value when a `format` is given, else `value%`. */
export declare function meterValueText(formattedValue: string, value: number, hasFormat: boolean): string;
//#endregion