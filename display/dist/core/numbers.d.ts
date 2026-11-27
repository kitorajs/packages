//#region src/core/numbers.d.ts
/** Which way a value moved: `up`, `down` or `flat` (no change). */
export type TrendDirection = "up" | "down" | "flat";
/** The change between two values, as `trendOf` returns it. */
export interface Trend {
  /** The difference `current - previous`. */
  readonly delta: number;
  /** Relative change; null when the previous value is 0 (undefined ratio). */
  readonly ratio: number | null;
  /** Which way the value moved. */
  readonly direction: TrendDirection;
}
/** The change from `previous` to `current`. */
export declare function trendOf(current: number, previous: number): Trend;
/** Whether a direction is good news: for most metrics up is good, for costs, latency and errors (`invert`) down is. */
export declare function trendTone(direction: TrendDirection, invert?: boolean): "positive" | "negative" | "neutral";
/** `12.4K`, `3.1M`; numbers under 1,000 keep `maximumFractionDigits`. */
export declare function formatCompact(value: number, locale?: string, maximumFractionDigits?: number): string;
/** `+12.5%` / `−3.0%`, with a real minus sign; null ratio → `—`. */
export declare function formatRatio(ratio: number | null, locale?: string): string;
//#endregion