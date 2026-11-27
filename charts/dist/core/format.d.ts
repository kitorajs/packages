//#region src/core/format.d.ts
/** The granularities a date axis labels at (see `timeTicks`). */
export type DateUnit = "minute" | "hour" | "day" | "month" | "year";
/**
 * The formatting seam every chart reads through. `createIntlFormats` builds one for any locale; pass your
 * own object (via `ChartConfigProvider` or a chart's `formatValue` / `formatX` props) for anything else.
 */
export interface ChartFormats {
  /** Full numbers for tooltips and tables: 12,345.67. */
  readonly number: (value: number) => string;
  /** Short numbers: 1.2K, 3.4M (values under 10,000 keep their digits). */
  readonly compact: (value: number) => string;
  /** A 0–1 share as a percentage: 0.125 → 12.5%. */
  readonly percent: (value: number) => string;
  /** A date at an axis granularity: "Mar 4", "Mar", "2026". */
  readonly date: (value: Date | number, unit?: DateUnit) => string;
  /** A full date for tooltips and tables. */
  readonly dateLong: (value: Date | number) => string;
  /** A formatter for one value axis, chosen from all its ticks so one axis never mixes "8,000" with "10K". */
  readonly axis: (ticks: readonly number[]) => (value: number) => string;
  /**
   * The IANA time zone `date` and `dateLong` show instants in; the system's when absent. A time axis ticks at
   * midnights and month starts in UTC when this is `"UTC"`, in the system's zone otherwise.
   */
  readonly timeZone?: string;
}
/** Options for `createIntlFormats`: the locale, the time zone, and extra Intl options for plain numbers (a currency, a unit). */
export interface IntlFormatsOptions {
  readonly locale?: string | readonly string[];
  /** The IANA time zone dates show in (the system's when omitted); `"UTC"` also makes time axes tick in UTC. */
  readonly timeZone?: string;
  /** Merged into the plain and compact number formats, e.g. `{ style: "currency", currency: "EUR" }`. */
  readonly number?: Intl.NumberFormatOptions;
}
/** The default `ChartFormats` on Intl, for one locale (the reader's when omitted) and one time zone (the system's when omitted). */
export declare function createIntlFormats(options?: IntlFormatsOptions): ChartFormats;
/** The formats charts use when no `ChartConfigProvider` supplies others: Intl in the reader's locale. */
export declare const DEFAULT_FORMATS: ChartFormats;
/** Short numbers for ticks (the default formats' `compact`). */
export declare function formatCompact(value: number): string;
/** One axis' tick formatter (the default formats' `axis`). */
export declare function axisFormatter(ticks: readonly number[]): (value: number) => string;
/** Full numbers (the default formats' `number`). */
export declare function formatNumber(value: number): string;
/** A share as a percentage (the default formats' `percent`). */
export declare function formatPercent(value: number): string;
/** A date at an axis granularity (the default formats' `date`). */
export declare function formatDate(value: Date | number, unit?: DateUnit): string;
/** A full date (the default formats' `dateLong`). */
export declare function formatDateLong(value: Date | number): string;
//#endregion