import { Weekday } from "./time.js";
import { CalendarView } from "./model.js";
//#region src/core/navigation.d.ts
/** The week start and day counts that decide which days a view shows. */
export interface ViewOptions {
  readonly weekStartsOn?: Weekday;
  /** Days in the agenda list. */
  readonly agendaDays?: number;
  /** Days across the resource timeline. */
  readonly timelineDays?: number;
  /** Days in the week view (7, or 5 for a work week starting on `weekStartsOn`). */
  readonly weekDays?: number;
}
/** Days the agenda view lists when `agendaDays` is not set. */
export declare const DEFAULT_AGENDA_DAYS = 14;
/** The days a view shows for an anchor date, as a wall-time range and the list of days. */
export interface ViewRange {
  /** Wall-time start (inclusive) and end (exclusive). */
  readonly start: Date;
  readonly end: Date;
  readonly days: readonly Date[];
}
/** The days `view` shows around `date`: the month grid, the week, the day, the agenda span or the timeline span. */
export declare function viewRange(view: CalendarView, date: Date, options?: ViewOptions): ViewRange;
/** The anchor after one press of Previous (-1) or Next (+1). */
export declare function stepDate(view: CalendarView, date: Date, direction: 1 | -1, options?: ViewOptions): Date;
/** "October 2026", "Oct 12 – 18, 2026", "Thursday, Oct 15, 2026" (the default formatter's title). */
export declare function viewTitle(view: CalendarView, date: Date, range: ViewRange, locale?: string): string;
//#endregion