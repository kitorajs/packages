import { ByteUnitSystem } from "../core/format.js";
import { ReactNode } from "react";
//#region src/ui/format.d.ts
/** Shared props of every format component. */
interface FormatBaseProps {
  /** A per-component locale; default the adapter's (the provider's `locale`, else the runtime's). */
  readonly locale?: string | undefined;
  /** Class for the element that holds the text. */
  readonly className?: string | undefined;
  /** Render the formatted text yourself. */
  readonly children?: ((text: string) => ReactNode) | undefined;
}
export interface FormatNumberProps extends FormatBaseProps {
  /** The number to format. */
  readonly value: number;
  /** `Intl.NumberFormat` options: `{ style: "currency", currency: "EUR" }`, `{ style: "percent" }`, `{ style: "unit", unit: "kilometer-per-hour" }`, `{ notation: "compact" }`. */
  readonly options?: Intl.NumberFormatOptions | undefined;
}
/** A number in the locale: decimal, currency, percent, unit or compact. Tabular figures. */
export declare function FormatNumber({ value, options, locale, className, children }: FormatNumberProps): import("react/jsx-runtime").JSX.Element;
export interface FormatBytesProps extends FormatBaseProps {
  /** A byte count; negative for a shrink. */
  readonly value: number;
  /**
   * `binary` (1024, KiB) or `decimal` (1000, kB).
   * @default "binary"
   */
  readonly units?: ByteUnitSystem | undefined;
  /**
   * Most fraction digits a scaled size shows; whole bytes never show a fraction.
   * @default 1
   */
  readonly maximumFractionDigits?: number | undefined;
  /**
   * How decimal units are spelled: `short` (`kB`), `narrow` or `long` (`kilobytes`); binary symbols do not change.
   * @default "short"
   */
  readonly unitDisplay?: "short" | "narrow" | "long" | undefined;
}
/** A file or transfer size: `1.5 MiB`, `1.5 MB`. */
export declare function FormatBytes({ value, units, maximumFractionDigits, unitDisplay, locale, className, children }: FormatBytesProps): import("react/jsx-runtime").JSX.Element;
export interface FormatDateProps extends FormatBaseProps {
  /** The date as a `Date` or epoch milliseconds. */
  readonly value: Date | number;
  /** `Intl` date style (`full`, `long`, `medium`, `short`); `medium` when neither style nor `options` is given. */
  readonly dateStyle?: Intl.DateTimeFormatOptions["dateStyle"];
  /** `Intl` time style (`full`, `long`, `medium`, `short`); no time when omitted. */
  readonly timeStyle?: Intl.DateTimeFormatOptions["timeStyle"];
  /** Field-by-field options; win over `dateStyle` / `timeStyle`. */
  readonly options?: Intl.DateTimeFormatOptions | undefined;
  /** An IANA zone (`UTC`, `Asia/Kolkata`); set it when the text must match between server and browser. */
  readonly timeZone?: string | undefined;
}
/** A date and/or time as `<time dateTime>`; an invalid date renders `—` with no `dateTime`. */
export declare function FormatDate({ value, dateStyle, timeStyle, options, timeZone, locale, className, children }: FormatDateProps): import("react/jsx-runtime").JSX.Element;
export interface RelativeTimeProps extends FormatBaseProps {
  /** The instant, as a `Date` or epoch milliseconds. */
  readonly value: Date | number;
  /** A fixed "now": the first render already reads relative (and matches on server and browser). */
  readonly now?: Date | number | undefined;
  /** Re-render from the real clock after mount (every second under a minute, every minute under an hour, else hourly). Default: true without `now`, false with it. */
  readonly live?: boolean | undefined;
  /**
   * Options of the absolute form (the tooltip, and the text until mounted when there is no `now`); by default `{ dateStyle: "medium", timeStyle: "short" }`.
   * @default `ABSOLUTE_OPTIONS`
   */
  readonly absoluteOptions?: Intl.DateTimeFormatOptions | undefined;
}
/**
 * `3 min. ago`, `in 2 days`, as `<time dateTime title={absolute}>`. Without `now` the server and
 * the first browser render show the absolute date, so hydration matches; the relative text
 * replaces it once mounted and stays current while `live`.
 */
export declare function RelativeTime({ value, now, live, absoluteOptions, locale, className, children }: RelativeTimeProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};