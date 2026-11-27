//#region src/core/time.d.ts
/** Milliseconds in a minute. */
export declare const MINUTE_MS = 60000;
/** Minutes in an hour. */
export declare const HOUR_MINUTES = 60;
/** Minutes in a day. */
export declare const DAY_MINUTES: number;
/** Milliseconds in a day (24 hours, ignoring DST). */
export declare const DAY_MS: number;
/** Days in a week; month grids are always whole weeks. */
export declare const WEEK_DAYS = 7;
/** 0 = Sunday … 6 = Saturday, the `Date#getDay` numbering. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;
/** Local midnight of the day holding `d`. */
export declare function startOfDay(d: Date): Date;
/** Adds calendar days, keeping the wall-clock time even across a DST change. */
export declare function addDays(d: Date, days: number): Date;
/** `d` plus `minutes` of elapsed time (crossing a DST change moves the wall clock). */
export declare function addMinutes(d: Date, minutes: number): Date;
/** Adds calendar months, clamping the day (Jan 31 + 1 month = Feb 28/29). */
export declare function addMonths(d: Date, months: number): Date;
/** Days in the zero-based `month` of `year`. */
export declare function daysInMonth(year: number, month: number): number;
/** Local midnight of the first day of the week holding `d`, for weeks that start on `weekStartsOn`. */
export declare function startOfWeek(d: Date, weekStartsOn?: Weekday): Date;
/** Local midnight of the first day of the month holding `d`. */
export declare function startOfMonth(d: Date): Date;
/** Whether `a` and `b` fall on the same local calendar day. */
export declare function isSameDay(a: Date, b: Date): boolean;
/** Whole calendar days from a to b (b - a), immune to DST hour shifts. */
export declare function diffDays(a: Date, b: Date): number;
/** Whole minutes from `a` to `b` (b - a), rounded. */
export declare function diffMinutes(a: Date, b: Date): number;
/** Minutes since local midnight. */
export declare function minuteOfDay(d: Date): number;
/** The same day at `minutes` past midnight. */
export declare function atMinute(day: Date, minutes: number): Date;
/** Rounds to the nearest multiple of `step` (in the same unit as `value`). */
export declare function snap(value: number, step: number): number;
/** `value` limited to the range `[min, max]`. */
export declare function clamp(value: number, min: number, max: number): number;
/** `count` consecutive days from `start`. */
export declare function dayRange(start: Date, count: number): Date[];
/** The weeks a month view shows: whole weeks covering the month, as rows of seven days. */
export declare function monthGrid(anchor: Date, weekStartsOn?: Weekday, fixedWeeks?: boolean): Date[][];
/** Day key `YYYY-MM-DD` of a wall date, for maps and React keys. */
export declare function dayKey(d: Date): string;
/** Do the half-open ranges [aStart, aEnd) and [bStart, bEnd) share time? */
export declare function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean;
//#endregion