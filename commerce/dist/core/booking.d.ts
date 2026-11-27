import { IsoDate as IsoDate$1 } from "./timezone.js";
import { Availability, DEFAULT_DURATIONS, DEFAULT_STEP_CAP, Interval, Interval as Interval$1, MAX_AUTO_MONTHS, SLOT_DAY_PARTS, Slot, SlotRules, TimeRange, availableDates, hm, slotsForDay, weeklyHours, windowsOn } from "@kitora/pickers/core";
//#region src/core/booking.d.ts
/** A calendar month, `month` 1–12: the page a booking calendar shows. */
export interface BookingMonth {
  readonly year: number;
  readonly month: number;
}
/** The month a date falls in. */
export declare function monthOf(date: IsoDate$1): BookingMonth;
/** `month` moved by `delta` months (negative goes back), rolling the year. */
export declare function addMonths(month: BookingMonth, delta: number): BookingMonth;
/** Whole months from `from` to `to` (negative when `to` is earlier). */
export declare function monthsBetween(from: BookingMonth, to: BookingMonth): number;
/** The first day of a month as an ISO date. */
export declare function firstOfMonth(month: BookingMonth): IsoDate$1;
/**
 * One step of the opening-month search in booking months: the pickers core's
 * `firstSlotPageStep` on month pages (stay on a month with a bookable day, page
 * forward one, or go back to the current month once the next one passes the
 * horizon or `MAX_AUTO_MONTHS`).
 */
export declare function openingMonthStep(input: {
  readonly shown: BookingMonth;
  readonly hasBookableDay: boolean;
  readonly today: IsoDate$1;
  readonly now: number;
  readonly timeZone: string;
  readonly horizonDays?: number;
}): {
  readonly month: BookingMonth;
  readonly done: boolean;
};
/** Morning / afternoon / evening by the viewer's local hour, for a grouped grid. */
export declare const DAY_PARTS: ({
  label: "Morning" | "Afternoon" | "Evening";
  id: "morning";
  until: number;
} | {
  label: "Morning" | "Afternoon" | "Evening";
  id: "afternoon";
  until: number;
} | {
  label: "Morning" | "Afternoon" | "Evening";
  id: "evening";
  until: number;
})[];
/** Which part of the day a slot falls in: `"morning"`, `"afternoon"` or `"evening"`. */
export type DayPart = (typeof SLOT_DAY_PARTS)[number]["id"];
/** What the invitee asks for: the slot, its length in minutes, their name, email, notes and time zone. */
export interface BookingRequest {
  readonly slot: Interval;
  readonly duration: number;
  readonly name: string;
  readonly email: string;
  readonly notes?: string;
  /** The zone the invitee picked in, echoed in their confirmation. */
  readonly timeZone: string;
}
/** A booking the adapter accepted: the request plus its id and an optional location. */
export interface ConfirmedBooking extends BookingRequest {
  readonly id: string;
  /** A join link or location string from the adapter. */
  readonly location?: string;
}
//#endregion
export { type Availability, DEFAULT_DURATIONS, DEFAULT_STEP_CAP, type Interval$1 as Interval, MAX_AUTO_MONTHS, type Slot, type SlotRules, type TimeRange, availableDates, hm, slotsForDay, weeklyHours, windowsOn };