import { CalendarView } from "./model.js";
//#region src/core/format.d.ts
/** Formats wall-time dates (already in the display zone) into the strings the views draw. */
export interface CalendarFormatter {
  /** An event time: "9:30 AM" / "09:30". */
  readonly time: (date: Date) => string;
  /** An hour gutter label: "9 AM" / "09:00". */
  readonly hour: (date: Date) => string;
  /** A short weekday for column headers: "Mon". */
  readonly weekday: (date: Date) => string;
  /** A short day for headers and bars: "Oct 12". */
  readonly shortDate: (date: Date) => string;
  /** A long day for accessible names: "Thursday, October 15". */
  readonly longDate: (date: Date) => string;
  /** A full date for section labels: "Thursday, October 15, 2026". */
  readonly fullDate: (date: Date) => string;
  /** The toolbar title for a view over `[start, end)`: "October 2026", "Oct 12 – 18, 2026". */
  readonly title: (view: CalendarView, date: Date, range: {
    readonly start: Date;
    readonly end: Date;
  }) => string;
}
/** The locale and clock {@link intlFormatter} formats with. */
export interface IntlFormatterOptions {
  /** BCP 47 locale; the runtime's when unset. */
  readonly locale?: string;
  /** 12- or 24-hour clock; the locale's when unset. */
  readonly hour12?: boolean;
}
/** The default formatter, on `Intl.DateTimeFormat`. Formatters are built once per call, so memoise the result. */
export declare function intlFormatter(options?: IntlFormatterOptions): CalendarFormatter;
//#endregion