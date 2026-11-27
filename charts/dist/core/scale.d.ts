//#region src/core/scale.d.ts
/** A continuous scale: number → pixel, with the ticks an axis should draw. */
export interface LinearScale {
  readonly kind: "linear";
  readonly domain: readonly [number, number];
  readonly range: readonly [number, number];
  (value: number): number;
  /** The value at a pixel (the inverse map), for pointer reading. */
  invert(pixel: number): number;
  ticks(count?: number): number[];
}
/** A categorical scale: each key owns one band of equal width, separated by padding. */
export interface BandScale {
  readonly kind: "band";
  readonly domain: readonly string[];
  readonly range: readonly [number, number];
  /** The start pixel of a key's band, or NaN for a key outside the domain. */
  (key: string): number;
  readonly bandwidth: number;
  readonly step: number;
  /** The index of the band under a pixel, clamped to the domain. */
  indexAt(pixel: number): number;
}
/** The default tick count an axis asks for when it is not told; about one tick per 60–80px at chart sizes. */
export declare const DEFAULT_TICK_COUNT = 5;
/**
 * The tick step for `count` ticks across `[start, stop]`: 1, 2 or 5 times a power of ten, the same
 * "nice" steps d3 uses, so axis labels read 0, 20, 40 rather than 0, 17.3, 34.6.
 */
export declare function tickStep(start: number, stop: number, count: number): number;
/** Evenly spaced nice ticks inside `[start, stop]` (inclusive), ascending. */
export declare function niceTicks(start: number, stop: number, count?: number): number[];
/** Widens a domain outward to whole tick steps, so the axis starts and ends on a labelled tick. */
export declare function niceDomain(start: number, stop: number, count?: number): [number, number];
/** A linear scale from `domain` to `range`; a zero-width domain maps everything to the range midpoint. */
export declare function linearScale(domain: readonly [number, number], range: readonly [number, number]): LinearScale;
/**
 * A band scale over `domain` keys. `paddingInner` is the gap between bands as a fraction of the step;
 * `paddingOuter` the space before the first and after the last band, in steps.
 */
export declare function bandScale(domain: readonly string[], range: readonly [number, number], paddingInner?: number, paddingOuter?: number): BandScale;
/** The time intervals a time axis may tick on, smallest first, in milliseconds (months and years are approximate and snapped by calendar). */
declare const TIME_INTERVALS: readonly [{
  readonly unit: "minute";
  readonly ms: 60000;
  readonly every: readonly [1, 5, 15, 30];
}, {
  readonly unit: "hour";
  readonly ms: 3600000;
  readonly every: readonly [1, 3, 6, 12];
}, {
  readonly unit: "day";
  readonly ms: 86400000;
  readonly every: readonly [1, 2, 7];
}, {
  readonly unit: "month";
  readonly ms: 2629746000;
  readonly every: readonly [1, 3, 6];
}, {
  readonly unit: "year";
  readonly ms: 31556952000;
  readonly every: readonly [1, 2, 5, 10, 25, 50, 100];
}];
/** The calendar unit a time axis ticks on: minute, hour, day, month or year. */
export type TimeUnit = (typeof TIME_INTERVALS)[number]["unit"];
/** Options for `timeTicks`. */
export interface TimeTicksOptions {
  /** Align to UTC midnights and month starts instead of the system's local ones. */
  readonly utc?: boolean;
}
/** Time ticks: calendar-aligned instants (midnight, the 1st of a month, Jan 1) inside `[start, stop]`, local time (UTC with `utc`). */
export declare function timeTicks(start: number, stop: number, count?: number, options?: TimeTicksOptions): {
  ticks: number[];
  unit: TimeUnit;
};
/** Limits `value` to the range `[lo, hi]`. */
export declare function clamp(value: number, lo: number, hi: number): number;
//#endregion
export {};