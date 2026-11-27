import { IsoDate } from "@kitora/pickers/core";
//#region src/core/timezone.d.ts
/** A calendar date as "YYYY-MM-DD" (no zone). */
type IsoDate$1 = IsoDate;
/** A wall-clock reading in a zone: date, hour, minute and weekday. */
export interface WallTime {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
  /** 0 = Sunday. */
  readonly weekday: number;
}
/** The wall-clock reading of `epoch` in `timeZone`. */
export declare function wallTime(epoch: number, timeZone: string): WallTime;
/** Minutes the zone is ahead of UTC at `epoch` (−300 for New York in winter). */
export declare function zoneOffsetMinutes(epoch: number, timeZone: string): number;
/** The instant a wall-clock time happens in `timeZone`: a time skipped by DST moves forward by the gap, a repeated one takes the earlier instant (the pickers zone core's `compatible` rule). */
export declare function zonedToEpoch(date: IsoDate$1, minutesOfDay: number, timeZone: string): number;
/** `[year, month, day]` of a plain date; a malformed one reads as 1970-01-01 (booking's dates come from its own grid, never from input). */
declare function parseIsoDate$1(date: IsoDate$1): readonly [number, number, number];
/** A plain date from its year, month (1–12) and day. */
export declare function isoDate(year: number, month: number, day: number): IsoDate$1;
/** The calendar date of an instant in a zone. */
export declare function isoDateIn(epoch: number, timeZone: string): IsoDate$1;
/** Shift a calendar date by whole days. */
declare function addDays$1(date: IsoDate$1, days: number): IsoDate$1;
/** The weekday of a plain date, 0 = Sunday. */
declare function weekdayOf$1(date: IsoDate$1): number;
/** Every date of a month, as a calendar grid starting on `weekStartsOn` (null = padding cell). */
export declare function monthGrid(year: number, month: number, weekStartsOn?: number): readonly (IsoDate$1 | null)[];
/** "GMT−05:00"-style label for a zone at an instant. */
export declare function offsetLabel(epoch: number, timeZone: string): string;
/** Format an instant in a zone with Intl options (cached per locale + zone + options). */
export declare function formatInZone(epoch: number, timeZone: string, options: Intl.DateTimeFormatOptions, locale?: string): string;
/** Format a calendar date (no zone involved): "Tuesday, March 4". */
export declare function formatIsoDate(date: IsoDate$1, options: Intl.DateTimeFormatOptions, locale?: string): string;
//#endregion
export { IsoDate$1 as IsoDate, addDays$1 as addDays, parseIsoDate$1 as parseIsoDate, weekdayOf$1 as weekdayOf };