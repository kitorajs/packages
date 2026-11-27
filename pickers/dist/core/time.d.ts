import { IsoDate } from "./date.js";
//#region src/core/time.d.ts
/** `HH:mm` or `HH:mm:ss`, 24-hour. */
export type IsoTime = string;
/** `YYYY-MM-DDTHH:mm` (or with `:ss`), a zone-free local date and time. */
export type IsoDateTime = string;
/** A wall-clock time as numbers (24-hour), the parsed form of an `IsoTime`. */
export interface PlainTime {
  readonly hour: number;
  readonly minute: number;
  readonly second: number;
}
/** Parses `HH:mm[:ss]`; `null` for anything malformed or out of range. */
export declare function parseIsoTime(value: string | null | undefined): PlainTime | null;
/** Formats parts as `HH:mm`, or `HH:mm:ss` when `withSeconds`. */
export declare function toIsoTime(t: PlainTime, withSeconds?: boolean): IsoTime;
/** Minutes since midnight, for comparing and stepping. */
export declare const timeToMinutes: (t: PlainTime) => number;
/** The time `m` minutes after midnight, wrapped into one day (seconds 0). */
export declare const minutesToTime: (m: number) => PlainTime;
/** True when the locale shows a 12-hour clock with a day period (en-US yes, de-DE no). */
export declare function localeUses12Hour(locale?: string): boolean;
/** Formats a time with Intl: "2:30 PM" / "14:30". */
export declare function formatIsoTime(iso: IsoTime, locale?: string, opts?: {
  seconds?: boolean;
  hour12?: boolean;
}): string;
/**
 * Times from `min` to `max` (inclusive) every `stepMinutes`, as `HH:mm`. The
 * list a time picker's popover offers; a bound that is not on the step grid is
 * rounded inward.
 */
export declare function timeSlots(stepMinutes: number, min?: IsoTime, max?: IsoTime): IsoTime[];
/** The slot nearest to `iso`, so the list opens scrolled to the current value. */
export declare function nearestSlot(slots: readonly IsoTime[], iso: IsoTime | null): IsoTime | null;
/** Splits `YYYY-MM-DDTHH:mm[:ss]` into its date and time; either may be null. */
export declare function splitDateTime(value: IsoDateTime | null | undefined): {
  date: IsoDate | null;
  time: IsoTime | null;
};
/** Joins a date and time; null unless both are present. */
export declare function joinDateTime(date: IsoDate | null, time: IsoTime | null): IsoDateTime | null;
/** Formats a date-time with Intl: "15 Oct 2026, 14:30". */
export declare function formatIsoDateTime(value: IsoDateTime, locale?: string): string;
/**
 * How fine a picker's value is: `day` is a date alone; `hour`, `minute` and
 * `second` add a time of that precision. The value stays a floating ISO
 * date-time: an hour-precision value is
 * `2026-11-11T14:00`, a minute one `2026-11-11T14:30`, a second one
 * `2026-11-11T14:30:15`.
 */
export declare const TIME_GRANULARITIES: readonly ["day", "hour", "minute", "second"];
/** One of `TIME_GRANULARITIES`: the precision of a date-time value, from a bare day to seconds. */
export type TimeGranularity = (typeof TIME_GRANULARITIES)[number];
/** The time units a panel edits, largest first; a precision is the smallest one shown. */
export declare const TIME_UNITS: readonly ["hour", "minute", "second"];
/** One of `TIME_UNITS`: a time unit a panel edits. */
export type TimeUnit = (typeof TIME_UNITS)[number];
/** A 12- or 24-hour clock (`undefined` in an option means the locale's). */
export type HourCycle = 12 | 24;
/** Seconds in a minute. */
export declare const SECONDS_PER_MINUTE = 60;
/** Seconds in an hour. */
export declare const SECONDS_PER_HOUR = 3600;
/** Seconds in a day. */
export declare const SECONDS_PER_DAY = 86400;
/** Seconds since midnight (the seconds count, unlike `timeToMinutes`). */
export declare const timeToSeconds: (t: PlainTime) => number;
/** Seconds since midnight → a wall time, wrapping past midnight either way. */
export declare function secondsToTime(s: number): PlainTime;
/** Seconds since midnight of an ISO time, or null when it is not one. */
export declare function isoTimeSeconds(iso: IsoTime | null | undefined): number | null;
/** Compares two ISO times by their seconds (`14:30` equals `14:30:00`); a malformed one sorts first. */
export declare const compareIsoTime: (a: IsoTime, b: IsoTime) => number;
/** The time precision of a granularity; `day` has none. */
export declare const granularityPrecision: (g: TimeGranularity) => TimeUnit | null;
/** Formats seconds since midnight as an ISO time of `precision` (`second` writes `:ss`). */
export declare const secondsToIsoTime: (s: number, precision?: TimeUnit) => IsoTime;
/** Steps per unit: hours always step by one; `minuteStep` and `secondStep` divide the hour and the minute. */
export interface TimeSteps {
  readonly minuteStep?: number;
  readonly secondStep?: number;
}
/** The seconds between two neighbouring times on the grid of `precision` and `steps` (an hour, `minuteStep` minutes or `secondStep` seconds). */
export declare function gridSeconds(precision: TimeUnit, steps?: TimeSteps): number;
/** True when `iso` sits on the grid: its minute a multiple of `minuteStep`, its second of `secondStep`, nothing finer than `precision`. */
export declare function onTimeGrid(iso: IsoTime, precision: TimeUnit, steps?: TimeSteps): boolean;
/** Rounds a time down onto the grid ("Now" at 14:37 with 15-minute steps is 14:30). */
export declare function snapTimeDown(iso: IsoTime, precision: TimeUnit, steps?: TimeSteps): IsoTime | null;
/**
 * Every time from `min` to `max` (inclusive) every `stepSeconds`, as ISO times
 * of `precision`: the list a time panel offers (a bound off the grid is
 * rounded inward). A floating wall time has every one of them on every day, a
 * DST day included (see `zonedDayTimes` for the times a zone actually has).
 */
export declare function timeGrid(stepSeconds: number, precision?: TimeUnit, min?: IsoTime, max?: IsoTime): IsoTime[];
/** The values one column of a time panel offers: hours (0–23, or 12, 1–11 on a 12-hour clock), minutes or seconds on their step. */
export declare function timeColumnValues(unit: TimeUnit, hourCycle: HourCycle, steps?: TimeSteps): number[];
/** A 24-hour hour from a 12-hour clock's hour (12, 1–11) and day period (0 AM, 1 PM). */
export declare const hourFrom12: (hour12: number, dayPeriod: 0 | 1) => number;
/** The day period of a 24-hour hour: 0 before noon, 1 from noon. */
export declare const dayPeriodOf: (hour: number) => 0 | 1;
/**
 * A time range's length in seconds. With `overnight`, an end before the start
 * runs past midnight (a 22:00–06:00 night shift is 8 hours); without it such a
 * range is negative, which the picker treats as backwards.
 */
export declare function timeRangeSeconds(start: IsoTime, end: IsoTime, overnight?: boolean): number | null;
/** What a time preset resolves against: the current wall time and the panel's grid. */
export interface TimePresetContext {
  /** The current wall time (`HH:mm:ss`). */
  readonly now: IsoTime;
  readonly precision: TimeUnit;
  readonly steps: TimeSteps;
}
/**
 * A named time (Now, Noon, End of day), as data like the range presets. The
 * built-in ids get their labels from the `pickers` catalog; a custom preset
 * brings its own `label`. `today` presets also set the date to today in a
 * date-time picker ("Now" means today, now).
 */
export interface TimePreset {
  readonly id: string;
  readonly label?: string;
  readonly today?: boolean;
  readonly resolve: (ctx: TimePresetContext) => IsoTime;
}
/** The built-in time presets' ids. */
export declare const TIME_PRESET_IDS: readonly ["now", "noon", "end-of-day"];
/** The last time on the grid of the day (23:59, 23:59:59, or 23:45 with 15-minute steps). */
export declare function endOfDayTime(precision: TimeUnit, steps?: TimeSteps): IsoTime;
/** Now (today), noon and the end of the day, each on the panel's grid. */
export declare const DEFAULT_TIME_PRESETS: readonly TimePreset[];
/** The host clock's wall time as `HH:mm:ss` (in `timeZone` when given). */
export declare function nowIsoTime(timeZone?: string, now?: Date): IsoTime;
/**
 * Formats a time with Intl ("2:30 PM", "14:30", "2:30:15 PM" with seconds). An
 * hour-precision time keeps its minutes ("2:00 PM", "14:00"): a 24-hour "14"
 * alone does not read as a time. A 24-hour clock pads the hour ("09:00", as
 * the segments and the columns write it); a 12-hour one does not ("9:00 AM").
 */
export declare function formatTimeAt(iso: IsoTime, precision: TimeUnit, locale?: string, hourCycle?: HourCycle): string;
/** A boolean `hour12` (the older props) as an hour cycle; undefined stays the locale's. */
export declare const hourCycleOf: (hour12: boolean | undefined) => HourCycle | undefined;
/** The hour cycle a locale shows when none is forced. */
export declare const localeHourCycle: (locale?: string) => HourCycle;
//#endregion