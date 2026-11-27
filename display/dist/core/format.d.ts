//#region src/core/format.d.ts
/** Shown for a value that cannot be formatted (NaN, Infinity, an invalid date). */
export declare const UNFORMATTABLE = "—";
/**
 * `1,234.5`, `$1,234.50`, `12%`, `3.2 km/h`, `12K`: `Intl.NumberFormat` with `options` (style
 * `decimal` / `currency` / `percent` / `unit`, `notation: "compact"`, digits) in `locale`
 * (the runtime's when omitted). Non-finite values render as `—`.
 */
export declare function formatNumber(value: number, locale?: string, options?: Intl.NumberFormatOptions): string;
/** How byte sizes step: `binary` divides by 1024 and names IEC units (KiB, MiB); `decimal` divides by 1000 and names SI units (kB, MB) in the locale's own words. */
export declare const BYTE_UNIT_SYSTEMS: readonly ["binary", "decimal"];
/** A byte unit system: `binary` (1024, KiB) or `decimal` (1000, kB). */
export type ByteUnitSystem = (typeof BYTE_UNIT_SYSTEMS)[number];
/** The step between byte units in each system. */
export declare const BYTE_BASE: Readonly<Record<ByteUnitSystem, number>>;
/** Options for `formatBytes`: the unit system, the fraction digits and how decimal units are spelled. */
export interface FormatBytesOptions {
  /**
   * The unit system: `binary` (1024, KiB) or `decimal` (1000, kB).
   * @default "binary"
   */
  readonly units?: ByteUnitSystem;
  /**
   * Most fraction digits a scaled size shows. Whole bytes never show a fraction.
   * @default 1
   */
  readonly maximumFractionDigits?: number;
  /**
   * `short` (`kB`), `narrow` or `long` (`kilobytes`); decimal units only, since IEC symbols have no long form in `Intl`.
   * @default "short"
   */
  readonly unitDisplay?: "short" | "narrow" | "long";
}
/**
 * A byte count as a size: `0 B`, `1,023 B`, `1 KiB`, `976.6 KiB` (binary) or `1 MB` (decimal),
 * in `locale`. The unit is picked from the magnitude, so a negative delta reads `-1.5 KiB`; a
 * value that rounds up to the next step moves to the next unit (`1 MiB`, never `1,024 KiB`).
 * Non-finite values render as `—`.
 */
export declare function formatBytes(bytes: number, locale?: string, options?: FormatBytesOptions): string;
/** The unit index and scaled value for `bytes`, moving up one unit when rounding would reach `base`. */
export declare function scaleBytes(bytes: number, base: number, maxIndex: number, fractionDigits: number): {
  readonly index: number;
  readonly scaled: number;
};
/** The default date form: `Oct 15, 2026`. */
export declare const DEFAULT_DATE_OPTIONS: Readonly<Intl.DateTimeFormatOptions>;
/**
 * A date (and/or time) in `locale`: `Intl.DateTimeFormat` with `options` (`dateStyle`,
 * `timeStyle`, `timeZone`, or field-by-field), default `{ dateStyle: "medium" }`. Pass a
 * `timeZone` when the text must match between a server and a browser. Invalid dates render as `—`.
 */
export declare function formatDate(date: Date | number, locale?: string, options?: Intl.DateTimeFormatOptions): string;
/** A `Date` from a `Date` or epoch milliseconds; `null` when it is not a real instant. */
export declare function toDate(value: Date | number): Date | null;
/** The machine-readable form for `<time dateTime>`: ISO 8601 in UTC; `undefined` for an invalid date. */
export declare function isoDateTime(value: Date | number): string | undefined;
/** How often a live relative time re-renders, by its distance from now. */
export declare const RELATIVE_TICK_MS: {
  readonly second: 1000;
  readonly minute: 60000;
  readonly hour: 3600000;
};
/**
 * The re-render interval for a relative time `distanceMs` away (past or future): every second
 * under a minute, every minute under an hour, hourly beyond. Coarser text cannot change faster.
 */
export declare function relativeTickMs(distanceMs: number): number;
//#endregion