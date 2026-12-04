import { IsoDate, Weekday } from "../core/date.js";
import { HourCycle } from "../core/time.js";
import { Slot, SlotAvailabilityAdapter, SlotRules, SlotValue } from "../core/slots.js";
import "../core/index.js";
import { KeyboardEvent } from "react";
//#region src/react/use-slot-picker.d.ts
/** The two layouts: a calendar and the picked day's slots, or seven day columns. */
export declare const SLOT_PICKER_LAYOUTS: readonly ["month", "week"];
/** A slot picker layout: `month` or `week`. */
export type SlotPickerLayout = (typeof SLOT_PICKER_LAYOUTS)[number];
/** A fixed 12- or 24-hour clock, or a switch between them the invitee flips. */
export type SlotHourCycleOption = HourCycle | "toggle";
/** The zone row: a switch (`true`, default), the zone shown fixed (`"locked"`), or nothing (`false`). */
export type SlotZonePickerMode = boolean | "locked";
/** Slot rules besides the duration. */
export type SlotPickerRules = Omit<SlotRules, "duration">;
/** What `onChange` says beside the value. */
export interface SlotChangeDetails {
  /** The picked slot as epoch ms (with its seats left), or null when cleared. */
  readonly slot: Slot | null;
  /** The invitee's zone at the time of the pick. */
  readonly timeZone: string;
}
/** What a day of the visible page looks like to a calendar. */
export type SlotDayStatus = "past" | "loading" | "available" | "none" | "unknown";
/** What `useSlotPicker` and the styled `SlotPicker` take. */
export interface SlotPickerOptions {
  /** Where the hours, busy blocks and bookings come from (one call per page). */
  readonly availability: SlotAvailabilityAdapter;
  /**
   * Meeting lengths to choose from (minutes).
   * @default [30]
   */
  readonly durations?: readonly number[];
  /** The meeting length in minutes, controlled. */
  readonly duration?: number;
  /** The meeting length when uncontrolled; default the first of `durations`. */
  readonly defaultDuration?: number;
  /** Called when the invitee picks another meeting length, with its minutes. */
  readonly onDurationChange?: (minutes: number) => void;
  /** Slot step, buffers, minimum notice, horizon and daily cap. */
  readonly rules?: SlotPickerRules;
  /** The invitee's IANA zone, controlled. */
  readonly timeZone?: string;
  /** The invitee's zone when uncontrolled; without it the picker renders in UTC first and adopts the browser's zone after mount. */
  readonly defaultTimeZone?: string;
  /** Called when the invitee switches zone, with the new zone. */
  readonly onTimeZoneChange?: (zone: string) => void;
  /**
   * The zone row: a switch (`true`), the zone shown fixed (`"locked"`), or nothing (`false`).
   * @default true
   */
  readonly zonePicker?: SlotZonePickerMode;
  /** Zones the switch offers; default every zone the engine knows. */
  readonly timeZones?: readonly string[];
  /** A fixed 12- or 24-hour clock, or `toggle` for a switch the invitee flips; default the locale's clock. */
  readonly hourCycle?: SlotHourCycleOption;
  /** With `hourCycle="toggle"`: the clock it starts on; default the locale's. */
  readonly defaultHourCycle?: HourCycle;
  /** Called when the invitee flips the clock (with `hourCycle="toggle"`), with the new cycle. */
  readonly onHourCycleChange?: (cycle: HourCycle) => void;
  /**
   * A calendar and the picked day's slots (`month`), or seven day columns of slots (`week`).
   * @default "month"
   */
  readonly layout?: SlotPickerLayout;
  /** Group a day's slots into morning, afternoon and evening. */
  readonly groupByDayPart?: boolean;
  /** Show the seats left on each slot ("3 left"). */
  readonly capacity?: boolean;
  /** The picked slot as `{ start, end }` UTC instants, controlled; `null` for none. */
  readonly value?: SlotValue | null;
  /** The picked slot when uncontrolled. */
  readonly defaultValue?: SlotValue | null;
  /** Called when a slot is picked or cleared, with its value (null when cleared) and the slot with the zone. */
  readonly onChange?: (value: SlotValue | null, details: SlotChangeDetails) => void;
  /** The picked day in the invitee's zone. */
  readonly date?: IsoDate | null;
  /** The picked day when uncontrolled; naming one turns the opening search off. */
  readonly defaultDate?: IsoDate | null;
  /** Called when the picked day changes, with the day (null when cleared). */
  readonly onDateChange?: (date: IsoDate | null) => void;
  /** The month on screen (any day in it), controlled, `layout="month"` only; a named month turns the opening search off. */
  readonly month?: IsoDate;
  /** The month on screen when uncontrolled (any day in it), `layout="month"` only; naming one turns the opening search off. */
  readonly defaultMonth?: IsoDate;
  /** Called when the month on screen changes (`layout="month"` only), with its first day. */
  readonly onMonthChange?: (month: IsoDate) => void;
  /** BCP 47 tag; default the browser's. Drives time labels, the clock and the week start. */
  readonly locale?: string;
  /** Override the locale's first day of the week. */
  readonly weekStartsOn?: Weekday;
  /** The clock (epoch ms); default `Date.now`. Read on mount and on `refresh()`. */
  readonly now?: () => number;
  /** Whether the whole picker is disabled. */
  readonly disabled?: boolean;
}
/** The headless slot picker (see the file header). */
export declare function useSlotPicker(options: SlotPickerOptions): {
  /** The layout drawn: `month` or `week`. */
  readonly layout: "month" | "week";
  /** The caller's BCP 47 locale (undefined: the browser's). */
  readonly locale: string;
  /** Whether the whole picker is disabled. */
  readonly disabled: boolean;
  /** The meeting lengths offered, in minutes. */
  readonly durations: readonly number[];
  /** The meeting length in minutes. */
  readonly duration: number;
  /** Picks a meeting length; clears the picked slot. */
  readonly setDuration: (minutes: number) => void;
  /** The slot rules in force, with the duration. */
  readonly rules: SlotRules;
  /** The invitee's zone (UTC until the browser's is adopted after mount). */
  readonly timeZone: string;
  /** Switches the invitee's zone; the picked slot stays and the picked day follows it. */
  readonly setTimeZone: (zone: string) => void;
  /** The zone row: a switch (`true`), the zone shown fixed (`"locked"`), or nothing (`false`). */
  readonly zonePicker: SlotZonePickerMode;
  /** The zones the switch offers (undefined: every zone). */
  readonly timeZones: readonly string[] | undefined;
  /** The clock times are shown in, or undefined for the locale's. */
  readonly hourCycle: HourCycle | undefined;
  /** Whether the invitee can flip between a 12- and a 24-hour clock. */
  readonly hourCycleToggle: boolean;
  /** Sets the clock the toggle shows. */
  readonly setHourCycle: (next: HourCycle) => void;
  /** Whether a day's slots are grouped into morning, afternoon and evening. */
  readonly groupByDayPart: boolean;
  /** Whether each slot shows its seats left. */
  readonly capacity: boolean;
  /** The first day of the week (`weekStartsOn`, else the locale's). */
  readonly weekStart: Weekday;
  /** Today in the invitee's zone. */
  readonly today: string;
  /** The page on screen: the 1st of the month, or the week's first day. */
  readonly page: string;
  /** The days of the page on screen. */
  readonly days: readonly string[];
  /** Shows the page holding a day; stops any page search. */
  readonly goToPage: (next: IsoDate) => void;
  /** Shows the previous page. */
  readonly prev: () => void;
  /** Shows the next page. */
  readonly next: () => void;
  /** Whether there is an earlier page to show (not before today's). */
  readonly canPrev: boolean;
  /** Whether there is a later page to show (not past the horizon). */
  readonly canNext: boolean;
  /** The last bookable day under the horizon, if there is one. */
  readonly horizonDate: string | undefined;
  /** Still choosing the page (the search) or waiting for its data. */
  readonly loading: boolean;
  /** Why the page on screen failed to load, or null; kept until `refresh()`. */
  readonly loadError: unknown;
  /** The page loaded and has no bookable day (and no search is running). */
  readonly empty: boolean;
  /** "Next available" looked as far as it may and found nothing. */
  readonly exhausted: boolean;
  /** Whether a day of the page on screen has a bookable slot. */
  readonly isAvailable: (d: IsoDate) => boolean;
  /** What a day looks like to a calendar: past, loading, available, none, or unknown (off the page). */
  readonly dayStatus: (iso: IsoDate) => SlotDayStatus;
  /** The bookable slots of a day on the page on screen. */
  readonly slotsOn: (d: IsoDate) => readonly Slot[];
  /** The picked day in the invitee's zone, or null. */
  readonly date: string | null;
  /** Picks a day (null clears it), clears the picked slot and shows the day's page. */
  readonly selectDate: (d: IsoDate | null) => void;
  /** Picks the next bookable day after the picked one (or from today): on this page, else by paging forward. */
  readonly nextAvailable: () => void;
  /** The bookable slots of the picked day. */
  readonly slots: readonly Slot[];
  /** The picked slot (with its seats left when on screen), or null. */
  readonly slot: Slot | null;
  /** The picked slot as `{ start, end }` UTC instants, or null. */
  readonly value: SlotValue | null;
  /** Picks a slot (null clears it) and reports it through `onChange`. */
  readonly selectSlot: (next: Slot | null) => void;
  /** Re-reads the clock and reloads every page. */
  readonly refresh: () => void;
  /** A slot time (epoch ms) as text in the invitee's zone, locale and clock. */
  readonly formatTime: (epoch: number) => string;
  /** The DOM id of a slot's button. */
  readonly slotDomId: (s: Slot) => string;
  /** Whether a slot is the roving tab stop among the slots shown. */
  readonly isTabStop: (s: Slot, shown: readonly Slot[]) => boolean;
  /** The slot buttons' keyboard map, over the columns drawn (one per day; the month list is one column). */
  readonly slotKeyDown: (event: KeyboardEvent<HTMLElement>, columns: readonly (readonly Slot[])[], s: Slot) => void;
  /** Makes a slot the roving tab stop (a button's own focus event). */
  readonly setFocusedSlot: (s: Slot) => void;
};
export type SlotPickerState = ReturnType<typeof useSlotPicker>;
//#endregion