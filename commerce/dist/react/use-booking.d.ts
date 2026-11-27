import { IsoDate as IsoDate$1 } from "../core/timezone.js";
import { BookingMonth, ConfirmedBooking, SlotRules } from "../core/booking.js";
import { BookingAdapter } from "../core/adapters.js";
import "../core/index.js";
import { Weekday } from "@kitora/pickers/core";
//#region src/react/use-booking.d.ts
/** Options for {@link useBooking}; the `Booking` widget takes the same props. */
export interface UseBookingOptions {
  /** Loads availability and books the chosen slot. */
  readonly adapter: BookingAdapter;
  /**
   * The meeting lengths, in minutes, the invitee can choose from.
   * @default [30]
   */
  readonly durations?: readonly number[];
  /** The chosen meeting length in minutes, controlled; pair it with `onDurationChange`. */
  readonly duration?: number;
  /** The meeting length to start with, uncontrolled. */
  readonly defaultDuration?: number;
  /** Called when the invitee picks a meeting length, with the minutes. */
  readonly onDurationChange?: (minutes: number) => void;
  /** The viewer's time zone, controlled; pair it with `onTimeZoneChange`. */
  readonly timeZone?: string;
  /** The time zone to start with, uncontrolled. */
  readonly defaultTimeZone?: string;
  /** Called when the viewer picks another time zone, with its IANA name. */
  readonly onTimeZoneChange?: (zone: string) => void;
  /** The chosen day, controlled; pair it with `onDateChange`. */
  readonly date?: IsoDate$1 | null;
  /** The day to start with, uncontrolled. */
  readonly defaultDate?: IsoDate$1 | null;
  /** Called when the chosen day changes, with the date or null when cleared. */
  readonly onDateChange?: (date: IsoDate$1 | null) => void;
  /**
   * The month on screen, controlled; pair it with `onMonthChange`. With no `month`, `defaultMonth`,
   * `date` or `defaultDate`, the calendar opens on the first month that still has a bookable day
   * (31 October with no slots left opens on November), looking up to `MAX_AUTO_MONTHS` (12) ahead
   * and no further than `rules.horizonDays`. A named month, or a date's month, always wins.
   */
  readonly month?: BookingMonth;
  /** The month to open on, uncontrolled; turns the first-bookable-month search off. */
  readonly defaultMonth?: BookingMonth;
  /** Called when the month on screen changes, with the new month. */
  readonly onMonthChange?: (month: BookingMonth) => void;
  /** Slot rules besides the duration (step, buffer, notice, horizon). */
  readonly rules?: Omit<SlotRules, "duration">;
  /**
   * The first day of the week in the month grid, 0 = Sunday.
   * @default 0
   */
  readonly weekStartsOn?: number;
  /** Called when a booking is confirmed, with the confirmed booking. */
  readonly onBooked?: (booking: ConfirmedBooking) => void;
}
/** The booking widget's state: month, days, slots, the chosen slot and zone, and `book()` with its pending, error and confirmation states. */
export declare function useBooking(options: UseBookingOptions): {
  /** The slot picker underneath, for `SlotPicker` parts (`Booking.Calendar`, `.Slots`, `.TimeZone`, `.Durations` draw it). */
  readonly picker: {
    readonly layout: "month" | "week";
    readonly locale: string;
    readonly disabled: boolean;
    readonly durations: readonly number[];
    readonly duration: number;
    readonly setDuration: (minutes: number) => void;
    readonly rules: SlotRules;
    readonly timeZone: string;
    readonly setTimeZone: (zone: string) => void;
    readonly zonePicker: import("@kitora/pickers/react").SlotZonePickerMode;
    readonly timeZones: readonly string[] | undefined;
    readonly hourCycle: import("@kitora/pickers/core").HourCycle | undefined;
    readonly hourCycleToggle: boolean;
    readonly setHourCycle: (next: import("@kitora/pickers/core").HourCycle) => void;
    readonly groupByDayPart: boolean;
    readonly capacity: boolean;
    readonly weekStart: Weekday;
    readonly today: string;
    readonly page: string;
    readonly days: readonly string[];
    readonly goToPage: (next: import("@kitora/pickers/core").IsoDate) => void;
    readonly prev: () => void;
    readonly next: () => void;
    readonly canPrev: boolean;
    readonly canNext: boolean;
    readonly horizonDate: string | undefined;
    readonly loading: boolean;
    readonly loadError: unknown;
    readonly empty: boolean;
    readonly exhausted: boolean;
    readonly isAvailable: (d: import("@kitora/pickers/core").IsoDate) => boolean;
    readonly dayStatus: (iso: import("@kitora/pickers/core").IsoDate) => import("@kitora/pickers/react").SlotDayStatus;
    readonly slotsOn: (d: import("@kitora/pickers/core").IsoDate) => readonly import("@kitora/pickers/core").Slot[];
    readonly date: string | null;
    readonly selectDate: (d: import("@kitora/pickers/core").IsoDate | null) => void;
    readonly nextAvailable: () => void;
    readonly slots: readonly import("@kitora/pickers/core").Slot[];
    readonly slot: import("@kitora/pickers/core").Slot | null;
    readonly value: import("@kitora/pickers/core").SlotValue | null;
    readonly selectSlot: (next: import("@kitora/pickers/core").Slot | null) => void;
    readonly refresh: () => void;
    readonly formatTime: (epoch: number) => string;
    readonly slotDomId: (s: import("@kitora/pickers/core").Slot) => string;
    readonly isTabStop: (s: import("@kitora/pickers/core").Slot, shown: readonly import("@kitora/pickers/core").Slot[]) => boolean;
    readonly slotKeyDown: (event: import("react").KeyboardEvent<HTMLElement>, columns: readonly (readonly import("@kitora/pickers/core").Slot[])[], s: import("@kitora/pickers/core").Slot) => void;
    readonly setFocusedSlot: (s: import("@kitora/pickers/core").Slot) => void;
  };
  readonly durations: readonly number[];
  readonly duration: number;
  readonly setDuration: (minutes: number) => void;
  readonly timeZone: string;
  readonly setTimeZone: (zone: string) => void;
  readonly today: string;
  readonly weekStartsOn: number;
  readonly month: BookingMonth;
  readonly grid: readonly (string | null)[];
  readonly prevMonth: () => void;
  readonly nextMonth: () => void;
  readonly canGoBack: boolean;
  readonly isAvailable: (d: import("@kitora/pickers/core").IsoDate) => boolean;
  readonly loading: boolean;
  readonly loadError: string | null;
  readonly date: string | null;
  readonly selectDate: (d: import("@kitora/pickers/core").IsoDate | null) => void;
  readonly slots: readonly import("@kitora/pickers/core").Slot[];
  readonly slot: import("@kitora/pickers/core").Slot | null;
  readonly selectSlot: (next: import("@kitora/pickers/core").Slot | null) => void;
  readonly book: (invitee: {
    readonly name: string;
    readonly email: string;
    readonly notes?: string;
  }) => Promise<ConfirmedBooking | null>;
  readonly pending: boolean;
  readonly bookError: string | null;
  readonly booking: ConfirmedBooking | null;
  readonly reset: () => void;
};
/** What {@link useBooking} returns. */
export type BookingApi = ReturnType<typeof useBooking>;
//#endregion