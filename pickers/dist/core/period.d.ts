import { IsoDate, Weekday } from "./date.js";
import { DateRange } from "./range.js";
//#region src/core/period.d.ts
/** A calendar month, `YYYY-MM`. */
export type IsoMonth = string;
/** A calendar quarter, `YYYY-Qn` (n = 1–4). */
export type IsoQuarter = string;
/** A calendar year, `YYYY`. */
export type IsoYear = string;
/** An ISO 8601 week id, `YYYY-Www` (Monday-based, week-numbering year by the Thursday rule). */
export type IsoWeekId = string;
/** What one cell of a calendar stands for. */
export type PeriodUnit = "day" | "week" | "month" | "quarter" | "year";
/** The units with a string value of their own (a week's value is a day range). */
export type KeyedPeriodUnit = "month" | "quarter" | "year";
/** An inclusive range of periods of one kind; `end` is null between the two clicks. */
export interface PeriodRange<T extends string = string> {
  readonly start: T | null;
  readonly end: T | null;
}
/** The month `iso` falls in, `YYYY-MM`. */
export declare const toIsoMonth: (iso: IsoDate) => IsoMonth;
/** The year `iso` falls in, `YYYY`. */
export declare const toIsoYear: (iso: IsoDate) => IsoYear;
/** The quarter `iso` falls in, `YYYY-Qn`. */
export declare function toIsoQuarter(iso: IsoDate): IsoQuarter;
/** `YYYY-MM` → year and month (1–12); null when malformed. */
export declare function parseIsoMonth(value: string | null | undefined): {
  readonly year: number;
  readonly month: number;
} | null;
/** `YYYY-Qn` → year and quarter (1–4); null when malformed. */
export declare function parseIsoQuarter(value: string | null | undefined): {
  readonly year: number;
  readonly quarter: number;
} | null;
/** `YYYY` → the year; null when malformed. */
export declare function parseIsoYear(value: string | null | undefined): number | null;
/** The ISO 8601 week `iso` falls in, e.g. `2026-W46` (Thursday rule: 2027-01-01 is `2026-W53`). */
export declare function isoWeekId(iso: IsoDate): IsoWeekId;
/** The Monday an ISO week id starts on; null when malformed or past the year's last week. */
export declare function isoWeekStart(id: IsoWeekId): IsoDate | null;
/** The ISO week id of a locale week starting on `weekStart` (see {@link MAJORITY_DAY_OFFSET}). */
export declare function localeWeekIsoId(weekStartDay: IsoDate): IsoWeekId;
/** How a calendar numbers its week rows: ISO 8601 weeks, or the locale's own week-of-year. */
export declare const WEEK_NUMBERINGS: readonly ["iso", "locale"];
/** One of `WEEK_NUMBERINGS`: ISO weeks or the locale's own week-of-year. */
export type WeekNumbering = (typeof WEEK_NUMBERINGS)[number];
/**
 * The week number of the week row starting on `weekStartDay`.
 * `iso`: the ISO week sharing most of the row's days ({@link localeWeekIsoId}),
 * the number `details.isoWeek` carries. `locale`: the locale's week-of-year:
 * week 1 is the first row holding at least `minimalDays` days of the new year
 * (1 in the US: the row with 1 January; 4 in most of Europe, which with a
 * Monday start is the ISO rule).
 */
export declare function weekNumberOf(weekStartDay: IsoDate, numbering: WeekNumbering, minimalDays?: number): number;
/** The first day of the period of `unit` containing `iso`. */
export declare function periodStart(iso: IsoDate, unit: PeriodUnit, weekStart?: Weekday): IsoDate;
/** The last day of the period of `unit` containing `iso`. */
export declare function periodEnd(iso: IsoDate, unit: PeriodUnit, weekStart?: Weekday): IsoDate;
/** The whole period of `unit` around `iso`, as a complete day range. */
export declare function periodRangeOf(iso: IsoDate, unit: PeriodUnit, weekStart?: Weekday): DateRange;
/** `iso` moved by `n` periods of `unit` (months clamp the day: 31 Jan + 1 month = 28/29 Feb). */
export declare function addPeriods(iso: IsoDate, unit: PeriodUnit, n: number): IsoDate;
/** The value string of the month, quarter or year containing `iso`. */
export declare function periodKey(iso: IsoDate, unit: KeyedPeriodUnit): string;
/** The day bounds of a month, quarter or year value; null when the string is not one. */
export declare function periodKeyRange(key: string, unit: KeyedPeriodUnit): DateRange | null;
/**
 * The range after clicking the period of `unit` around `iso`: the first click
 * (or a click after a complete range) starts at that period, the second ends at
 * the other one's last day, in either order. For `day` this is `rangeClick`.
 */
export declare function periodRangeClick(range: DateRange, iso: IsoDate, unit: PeriodUnit, weekStart?: Weekday): DateRange;
/** The range to draw while hovering `hover` between the two clicks, snapped to whole periods. */
export declare function previewPeriodRange(range: DateRange, hover: IsoDate | null, unit: PeriodUnit, weekStart?: Weekday): DateRange;
/** Whole periods of `unit` in a complete range (ends included); 0 when incomplete. */
export declare function periodCount(range: DateRange, unit: PeriodUnit, weekStart?: Weekday): number;
/** Default English quarter label; the picker passes the `pickers` catalog's instead. */
export declare const QUARTER_LABEL = "Q{quarter} {year}";
/** A month (`November 2026`), quarter (`Q4 2026`) or year (`2026`) value for display, through Intl. */
export declare function formatPeriodKey(key: string, unit: KeyedPeriodUnit, locale?: string, quarterLabel?: string): string;
/**
 * A day range of whole periods for display: days and weeks through Intl's range
 * formatter (`16 – 22 Nov 2026`), months, quarters and years by their names
 * (`January 2026 – March 2026`, `Q1 2026 – Q2 2026`); a single period shows once.
 */
export declare function formatPeriodRange(range: DateRange, unit: PeriodUnit, locale?: string, quarterLabel?: string): string;
//#endregion