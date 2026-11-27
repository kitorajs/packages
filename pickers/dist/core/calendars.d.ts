import { DayCell, IsoDate, Weekday } from "./date.js";
//#region src/core/calendars.d.ts
/** The calendar systems a calendar can be drawn in (the Intl ids). */
export declare const CALENDAR_IDS: readonly ["gregory", "persian", "islamic-umalqura", "buddhist", "japanese", "hebrew"];
/** One of `CALENDAR_IDS`: an Intl calendar system a calendar can be drawn in. */
export type CalendarId = (typeof CALENDAR_IDS)[number];
/** Whether `value` is one of the supported `CALENDAR_IDS`. */
export declare const isCalendarId: (value: string | null | undefined) => value is CalendarId;
/**
 * The calendar a picker draws: the `calendar` option, else the locale's
 * `-u-ca-` extension, else Gregorian. An id this module does not draw (or the
 * engine cannot format) falls back to Gregorian.
 */
export declare function resolveCalendarId(calendar?: string, locale?: string): CalendarId;
/**
 * `locale` with `calendar` pinned as its `-u-ca-` extension, so every Intl label
 * made with it is in that calendar. Returned unchanged (even `undefined`) when
 * the locale already formats in that calendar, so the usual en-US + Gregorian
 * case formats exactly as before.
 */
export declare function calendarLocale(locale: string | undefined, calendar: CalendarId): string | undefined;
/** One day's fields in a calendar: the era, the year in it, the month's name (its identity) and the day of the month. */
export interface CalendarFields {
  readonly era: string;
  readonly year: number;
  /** The month as the engine names it in English with Latin digits (`8`, `Adar II`): an identity, not a label to show. */
  readonly month: string;
  readonly day: number;
}
/** The engine's fields for `iso` in `calendar` (read from `formatToParts`, Latin digits, English month identities). */
export declare function calendarFields(iso: IsoDate, calendar: CalendarId): CalendarFields;
/**
 * A calendar's months and years over ISO days: everything the calendar hook
 * pages, drills and draws by. Every method takes and returns ISO Gregorian
 * dates; a "month" is named by its first day.
 */
export interface CalendarSystem {
  readonly id: CalendarId;
  /** The months and years are the Gregorian ones (gregory, buddhist, japanese). */
  readonly gregorianMonths: boolean;
  /** The day of the month in this calendar (1–31). */
  readonly day: (iso: IsoDate) => number;
  /** The year number used for paging (the Gregorian year when `gregorianMonths`, else the calendar's own year). */
  readonly yearNumber: (iso: IsoDate) => number;
  readonly monthStart: (iso: IsoDate) => IsoDate;
  readonly monthEnd: (iso: IsoDate) => IsoDate;
  /** `iso` plus `n` calendar months, the day clamped to the target month's length. */
  readonly addMonths: (iso: IsoDate, n: number) => IsoDate;
  /** `iso` plus `n` calendar years: the same month (Adar becomes Adar II in a leap year) and day, clamped. */
  readonly addYears: (iso: IsoDate, n: number) => IsoDate;
  readonly yearStart: (iso: IsoDate) => IsoDate;
  readonly yearEnd: (iso: IsoDate) => IsoDate;
  /** The first day of every month of the calendar year around `iso` (12, or 13 in a Hebrew leap year). */
  readonly monthsOfYear: (iso: IsoDate) => readonly IsoDate[];
  /** A month's period key: `2026-11` for Gregorian months, `persian:1405-08` otherwise. */
  readonly monthKey: (iso: IsoDate) => string;
  /** A year's period key: `2026` for Gregorian years, `persian:1405` otherwise. */
  readonly yearKey: (iso: IsoDate) => string;
}
/** The system for a calendar id (cached; the Gregorian one is the date core itself). */
export declare function calendarSystem(id?: CalendarId): CalendarSystem;
/** The Gregorian system, the default everywhere a calendar is not given. */
export declare const GREGORIAN: CalendarSystem;
/**
 * The 6×7 grid of the calendar month containing `iso`, starting on
 * `weekStart`: every cell's `day` is its day in that calendar, and `inMonth`
 * marks the calendar month's own days. The Gregorian grid is `monthGrid` itself.
 */
export declare function calendarMonthGrid(system: CalendarSystem, iso: IsoDate, weekStart: Weekday): DayCell[][];
/** `count` consecutive calendar months from the one containing `first` (their first days). */
export declare function calendarMonthsFrom(system: CalendarSystem, first: IsoDate, count: number): IsoDate[];
/** How many calendar months from the one containing `a` to the one containing `b` (0 for the same month, negative when `b` is earlier). */
export declare function calendarMonthsBetween(system: CalendarSystem, a: IsoDate, b: IsoDate): number;
/** The year page of the years view: `size` calendar years from a multiple of `size`, as their first days. */
export declare function calendarYearPage(system: CalendarSystem, iso: IsoDate, size: number): IsoDate[];
/** Gregorian months the given calendar months touch (any day in each), for loaders keyed by Gregorian month. */
export declare function gregorianMonthsCovering(system: CalendarSystem, months: readonly IsoDate[]): IsoDate[];
/** A month's name in `locale` (already pinned to the calendar with `calendarLocale`). */
export declare function formatCalendarMonth(iso: IsoDate, locale: string | undefined, width?: "long" | "short"): string;
/** A year's name in `locale` (pinned to the calendar): `1405`, `2569 BE`, `Reiwa 1` / `令和元年`. */
export declare function formatCalendarYear(iso: IsoDate, locale: string | undefined): string;
//#endregion