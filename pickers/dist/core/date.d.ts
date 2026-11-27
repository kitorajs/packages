//#region src/core/date.d.ts
/** An ISO calendar date, `YYYY-MM-DD`. */
export type IsoDate = string;
/** A calendar date split into its parts; `month` is 1–12. */
export interface PlainDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}
/** 0 = Sunday … 6 = Saturday, the `Date#getUTCDay` numbering. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
/** Days in `month` (1–12) of `year`, leap years included. */
export declare function daysInMonth(year: number, month: number): number;
/** Parses `YYYY-MM-DD`; `null` for anything malformed or impossible (2026-02-30). */
export declare function parseIsoDate(value: string | null | undefined): PlainDate | null;
/** Formats parts as `YYYY-MM-DD`. */
export declare function toIsoDate(d: PlainDate): IsoDate;
/** The UTC midnight `Date` of a plain date (for Intl formatting with `timeZone: "UTC"`). */
export declare function toUtcDate(iso: IsoDate): Date;
/** Today in the host's zone (the only place the host clock is read), or in `timeZone`. */
export declare function todayIso(timeZone?: string, now?: Date): IsoDate;
/** `iso` plus `n` days (negative goes back). */
export declare function addDays(iso: IsoDate, n: number): IsoDate;
/** `iso` plus `n` months, with the day clamped to the target month (31 Jan + 1 month = 28/29 Feb). */
export declare function addMonths(iso: IsoDate, n: number): IsoDate;
/** `iso` plus `n` years, with 29 Feb clamped to 28 Feb in a common year. */
export declare const addYears: (iso: IsoDate, n: number) => IsoDate;
/** ISO strings sort lexically, so plain string comparison orders dates. */
export declare const compareIso: (a: IsoDate, b: IsoDate) => number;
/** Whole days from `a` to `b` (positive when `b` is later). */
export declare function daysBetween(a: IsoDate, b: IsoDate): number;
/** The day of the week of `iso` (0 = Sunday … 6 = Saturday). */
export declare const weekdayOf: (iso: IsoDate) => Weekday;
/** The first day of the month holding `iso`. */
export declare const startOfMonth: (iso: IsoDate) => IsoDate;
/** The last day of the month holding `iso`. */
export declare function endOfMonth(iso: IsoDate): IsoDate;
/** 1 January of the year holding `iso`. */
export declare const startOfYear: (iso: IsoDate) => IsoDate;
/** 31 December of the year holding `iso`. */
export declare const endOfYear: (iso: IsoDate) => IsoDate;
/** The first day of the quarter holding `iso` (1 Jan, 1 Apr, 1 Jul or 1 Oct). */
export declare const startOfQuarter: (iso: IsoDate) => IsoDate;
/** The first day of the week containing `iso`, for weeks starting on `weekStart`. */
export declare function startOfWeek(iso: IsoDate, weekStart: Weekday): IsoDate;
/** Clamps `iso` into `[min, max]` (either bound optional). */
export declare function clampIso(iso: IsoDate, min?: IsoDate | null, max?: IsoDate | null): IsoDate;
/**
 * The locale's first day of the week. Uses `Intl.Locale#getWeekInfo` (or the
 * older `weekInfo` getter) where the engine has it, else Monday except for the
 * regions that start on Sunday or Saturday.
 */
export declare function localeWeekStart(locale?: string): Weekday;
/**
 * The locale's weekend days (0 = Sunday … 6 = Saturday): `Intl.Locale` week
 * info's `weekend` where the engine has it, else the CLDR regions above, else
 * Saturday and Sunday. A calendar tints these columns.
 */
export declare function localeWeekendDays(locale?: string): readonly Weekday[];
/** The fewest days of a new year the locale's first week of the year must hold (week info's `minimalDays` where present). */
export declare function localeMinimalDays(locale?: string): number;
/** One cell of a month grid. */
export interface DayCell {
  readonly iso: IsoDate;
  readonly day: number;
  /** False for the leading and trailing days borrowed from the neighbouring months. */
  readonly inMonth: boolean;
}
/** The 6×7 grid for the month containing `iso`, starting on `weekStart`. Always 6 rows so the popover never jumps. */
export declare function monthGrid(iso: IsoDate, weekStart: Weekday): DayCell[][];
/**
 * Weekday headers in grid order: a compact label for the column and the long
 * name for screen readers. The compact label is the short name cut to two
 * letters when it is a short Latin-style abbreviation ("Mo", "Di"), else the
 * locale's narrow form, because cutting a word like Arabic "الأحد" leaves only
 * the article.
 */
export declare function weekdayLabels(locale: string | undefined, weekStart: Weekday): {
  short: string;
  long: string;
}[];
/** Locale month names, January first. */
export declare function monthNames(locale: string | undefined, width?: "long" | "short"): string[];
/** Formats a plain date with Intl (`options` default to a medium date). */
export declare function formatIsoDate(iso: IsoDate, locale?: string, options?: Intl.DateTimeFormatOptions): string;
/** "October 2026" for a calendar caption. */
export declare function formatMonthYear(iso: IsoDate, locale?: string): string;
//#endregion