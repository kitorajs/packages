//#region src/filters/controls/calendar-day.d.ts
/** A stored ISO timestamp → the calendar's local `YYYY-MM-DD` day; null when empty or unparseable. */
export declare function toCalendarDay(value: string | null | undefined): string | null;
/** A calendar `YYYY-MM-DD` day → that day's local midnight as a `Date`. */
export declare function calendarDayStart(day: string): Date;
/** A calendar day → the last millisecond of that local day (the inclusive end of a range, as the presets store it). */
export declare function calendarDayEnd(day: string): Date;
/** A calendar day → the stored single-date value: local midnight as `toISOString()`. */
export declare function fromCalendarDay(day: string): string;
/** The inclusive start and end of one calendar day, as ISO timestamps. */
export interface DayBounds {
  from: string;
  to: string;
}
/**
 * A stored single-date value → the whole local day it names, for the date
 * operator `eq` ("is"): "on this calendar day", not "at this instant". Uses
 * the same local time zone as the date control, so the day the user clicked
 * is the day that matches. The end is the day's last millisecond, inclusive,
 * matching the date-range presets. Null when empty or unparseable.
 */
export declare function dayBounds(value: string | null | undefined): DayBounds | null;
//#endregion