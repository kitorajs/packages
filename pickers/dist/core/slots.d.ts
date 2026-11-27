import { IsoDate, Weekday } from "./date.js";
import { HourCycle } from "./time.js";
import { IsoInstant } from "./zone.js";
//#region src/core/slots.d.ts
/** Minutes from local midnight, start inclusive, end exclusive: 540–1020 is 09:00–17:00. */
export interface TimeRange {
  readonly start: number;
  readonly end: number;
}
/** The host's published hours. */
export interface Availability {
  /** IANA zone the hours are written in. */
  readonly timeZone: string;
  /** Index 0 = Sunday. An empty list = unavailable that weekday. */
  readonly weekly: readonly (readonly TimeRange[])[];
  /** Per-date replacements (a holiday = []). */
  readonly overrides?: {
    readonly [date: IsoDate]: readonly TimeRange[];
  };
  /** Invitees per slot (a group session); default 1, a one-to-one meeting. */
  readonly seats?: number;
}
/** An interval in epoch ms, end exclusive. */
export interface Interval {
  /** Start of the interval, in epoch ms (included). */
  readonly start: number;
  /** End of the interval, in epoch ms (excluded). */
  readonly end: number;
}
/** One bookable slot. `id` is the start as a string, stable across reloads. */
export interface Slot extends Interval {
  /** The slot's start in epoch ms as a string; stable across reloads, so it can key a list or a selection. */
  readonly id: string;
  /** Seats still free (1 for a one-to-one meeting). */
  readonly remaining?: number;
}
/** A slot as the picker's value: two UTC instants (`2026-11-11T14:00:00Z`). */
export interface SlotValue {
  readonly start: IsoInstant;
  readonly end: IsoInstant;
}
/** How bookable slots are cut from availability: the meeting length, the step between starts, buffers and notice. */
export interface SlotRules {
  /** Meeting length in minutes. */
  readonly duration: number;
  /** Start times every `step` minutes (defaults to the duration, capped at {@link DEFAULT_STEP_CAP}). */
  readonly step?: number;
  /** Gap kept free around a busy block or another meeting. */
  readonly bufferMinutes?: number;
  /** No slot starts sooner than this many minutes from `now`. */
  readonly minNoticeMinutes?: number;
  /** Furthest bookable start, in days from `now`. */
  readonly horizonDays?: number;
  /** At most this many meetings on one host-local day: a day with that many `bookings` offers nothing more. */
  readonly maxPerDay?: number;
}
/** What an availability adapter answers for a range of instants: the hours, the busy blocks, and this event's own bookings. */
export interface SlotData {
  readonly availability: Availability;
  /** Time the host is not free (other meetings, a calendar's events), widened by `bufferMinutes`. */
  readonly busy: readonly Interval[];
  /** Meetings already booked on this event: each takes a seat of the slot it starts with, counts toward `maxPerDay`, and blocks any other slot it overlaps (with the buffer). */
  readonly bookings?: readonly Interval[];
}
/**
 * Where a slot picker's availability comes from (the commerce kit's
 * `BookingAdapter` shape): called with the instants a page shows (a month or
 * a week in the invitee's zone), once per page.
 */
export interface SlotAvailabilityAdapter {
  load(range: Interval): Promise<SlotData>;
}
/** The meeting lengths most booking pages offer. */
export declare const DEFAULT_DURATIONS: readonly [15, 30, 45, 60];
/** The longest default step between starts: a two-hour meeting still starts on every half hour. */
export declare const DEFAULT_STEP_CAP = 30;
/** One minute and one day in ms. */
export declare const MINUTE_MS = 60000;
/** One day in ms. */
export declare const DAY_MS = 86400000;
/** Parse "09:30" into minutes from midnight. */
export declare function hm(value: string): number;
/** Weekly hours from a compact map: `{ 1: [["09:00", "17:00"]], ... }`. */
export declare function weeklyHours(byDay: {
  readonly [weekday: number]: readonly (readonly [string, string])[];
}): readonly (readonly TimeRange[])[];
/** The host's open windows on one host-local date, as instants (a window across a DST change is as long as the clocks make it). */
export declare function windowsOn(availability: Availability, hostDate: IsoDate): readonly Interval[];
/** Everything `slotsForDay` reads. */
export interface SlotsForDayInput {
  readonly availability: Availability;
  /** The invitee's day. */
  readonly viewerDate: IsoDate;
  /** The invitee's zone: the day runs from its midnight to the next. */
  readonly viewerTimeZone: string;
  readonly rules: SlotRules;
  readonly busy?: readonly Interval[];
  readonly bookings?: readonly Interval[];
  /** The clock, epoch ms (notice and horizon count from it). */
  readonly now: number;
}
/**
 * Bookable slots on `viewerDate` in `viewerTimeZone` (see the file header for
 * the rules). Walks the host-local dates that can touch the invitee's day (a
 * day either side covers every offset), steps through each open window, and
 * keeps the starts that pass every rule, sorted.
 */
export declare function slotsForDay(input: SlotsForDayInput): readonly Slot[];
/** Which dates of a list have at least one slot (for greying calendar days). */
export declare function availableDates(input: Omit<SlotsForDayInput, "viewerDate"> & {
  readonly dates: readonly IsoDate[];
}): ReadonlySet<IsoDate>;
/** The parts of a day slots are grouped by, each up to (not including) `until` minutes of the invitee's clock. Labels are in the pickers catalog. */
export declare const SLOT_DAY_PARTS: readonly [{
  readonly id: "morning";
  readonly until: number;
}, {
  readonly id: "afternoon";
  readonly until: number;
}, {
  readonly id: "evening";
  readonly until: number;
}];
/** One of the `SLOT_DAY_PARTS` ids: the part of the day (`morning`, `afternoon`, `evening`) a slot is grouped under. */
export type SlotDayPart = (typeof SLOT_DAY_PARTS)[number]["id"];
/** The minutes of the day an instant reads in a zone. */
export declare function minutesInZone(epoch: number, timeZone: string): number;
/** The day part an instant falls in, on the invitee's clock. */
export declare function dayPartOf(epoch: number, timeZone: string): SlotDayPart;
/** Slots split into morning / afternoon / evening by the invitee's clock, empty parts left out, order kept. */
export declare function groupSlotsByDayPart<S extends Interval>(slots: readonly S[], timeZone: string): readonly {
  readonly part: SlotDayPart;
  readonly slots: readonly S[];
}[];
/** A slot as the picker's value (two `Z` instants). */
export declare function slotValueOf(slot: Interval): SlotValue;
/** A value back to a slot (any instant string `parseToEpoch` reads); null when either end is unreadable or the end is not after the start. */
export declare function slotFromValue(value: SlotValue | null | undefined): Slot | null;
/** The pages a slot picker shows: a month or a week. */
export declare const SLOT_PAGE_UNITS: readonly ["month", "week"];
/** One of `SLOT_PAGE_UNITS`: whether a slot picker pages by month or by week. */
export type SlotPageUnit = (typeof SLOT_PAGE_UNITS)[number];
/** The first day of the page holding `date`: the 1st of its month, or its week's first day. */
export declare function slotPageOf(date: IsoDate, unit: SlotPageUnit, weekStart: Weekday): IsoDate;
/** The page `delta` pages from `page` (negative goes back). */
export declare function addSlotPages(page: IsoDate, unit: SlotPageUnit, delta: number): IsoDate;
/** The days of a page, first to last. */
export declare function slotPageDays(page: IsoDate, unit: SlotPageUnit): readonly IsoDate[];
/** The instants a page covers in a zone: its first day's midnight to the next page's. */
export declare function slotPageRange(page: IsoDate, unit: SlotPageUnit, timeZone: string): Interval;
/**
 * How far the page search goes on its own looking for a page with a slot,
 * when the host names no month (the opening page) or the invitee asks for the
 * next available time: a year of months, or a quarter of weeks. Past it the
 * search gives up (see {@link firstSlotPageStep}).
 */
export declare const MAX_AUTO_MONTHS = 12;
/** How many weeks the page search looks ahead on its own (a quarter); see `MAX_AUTO_MONTHS`. */
export declare const MAX_AUTO_WEEKS = 13;
/** The page search's limit per page unit: `MAX_AUTO_MONTHS` months or `MAX_AUTO_WEEKS` weeks. */
export declare const MAX_AUTO_PAGES: Readonly<Record<SlotPageUnit, number>>;
/** One step of the page search's input. */
export interface SlotPageStepInput {
  /** The page on screen (its first day). */
  readonly shown: IsoDate;
  /** Whether that page has a bookable day. */
  readonly hasSlot: boolean;
  /** Where the search started and goes back to when it gives up: the page holding today, or the page "Next available" was pressed on. */
  readonly home: IsoDate;
  readonly unit: SlotPageUnit;
  readonly weekStart: Weekday;
  /** Today in the invitee's zone (the cap counts from its page). */
  readonly today: IsoDate;
  /** The clock and the invitee's zone, for the horizon's last day. */
  readonly now: number;
  readonly timeZone: string;
  readonly horizonDays?: number;
}
/**
 * One step of the page search, pure so it can be tested with a fixed clock:
 * stay on a page with a slot (`done`), or page forward one, or, once the next
 * page would pass the horizon (`horizonDays` from `now`, read in `timeZone`)
 * or the cap ({@link MAX_AUTO_PAGES} from today's page), go back `home` and
 * stop (`found: false`).
 */
export declare function firstSlotPageStep(input: SlotPageStepInput): {
  readonly page: IsoDate;
  readonly done: boolean;
  readonly found: boolean;
};
/** Intl options of a slot's time: hour and minute on the invitee's clock, 12 or 24 hours. */
export declare function slotTimeFormatOptions(timeZone: string, hourCycle?: HourCycle): Intl.DateTimeFormatOptions;
/** "9:00 AM" or "09:00": an instant on the invitee's clock (the formatter is cached per locale, zone and cycle). */
export declare function formatSlotTime(epoch: number, timeZone: string, locale?: string, hourCycle?: HourCycle): string;
/** The keys a slot grid answers (Left / Right are mirrored under RTL by the caller's `rtl`). */
export declare const SLOT_GRID_KEYS: readonly ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"];
/** One of `SLOT_GRID_KEYS`: a key a slot grid moves the focus with. */
export type SlotGridKey = (typeof SLOT_GRID_KEYS)[number];
/** A position in a slot grid: a day column and a row in it. */
export interface SlotGridPosition {
  readonly column: number;
  readonly row: number;
}
/**
 * The arrow-key maths of a slot grid: columns of different lengths (one per
 * day in the week layout; one column in the month layout's list). Up / Down
 * move within a column and stop at its ends; Left / Right go to the nearest
 * non-empty column that way, at the same row or its last; Home / End go to the
 * column's first and last slot. Null when the key goes nowhere.
 */
export declare function moveSlotFocus(lengths: readonly number[], at: SlotGridPosition, key: SlotGridKey, rtl?: boolean): SlotGridPosition | null;
//#endregion