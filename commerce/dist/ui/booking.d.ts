import { Slot } from "../core/booking.js";
import "../core/index.js";
import { BookingApi, UseBookingOptions } from "../react/use-booking.js";
import "../react/index.js";
import { PartClassNames } from "./shared.js";
import { ReactNode } from "react";
//#region src/ui/booking.d.ts
/** The `BookingApi` shared by the nearest `Booking.Root`; throws outside one. Use it in your own booking parts. */
export declare function useBookingContext(): BookingApi;
/**
 * `Booking.Root` props. Controlled: pass `booking` (a `BookingApi` from `useBooking`) to read the
 * stage or drive it from outside. Uncontrolled: pass the `useBooking` options (`adapter`,
 * `durations`, `defaultTimeZone`, …) and the root owns the state.
 */
export type BookingRootProps = ({
  /** The booking state to share, from `useBooking`; leave it out to pass the `useBooking` options instead. */
  readonly booking: BookingApi;
} | (UseBookingOptions & {
  readonly booking?: undefined;
})) & {
  /** The booking parts. */
  readonly children: ReactNode;
  /** Extra classes on the root element. */
  readonly className?: string;
};
/** The booking root: shares a `BookingApi` with the parts inside, from the `booking` you pass or from its own `useBooking`. */
declare function Root(props: BookingRootProps): import("react/jsx-runtime").JSX.Element;
/** "30 min", "1 h", "1 h 30". */
export declare function formatDuration(minutes: number): string;
/** The meeting-length picker of a booking, shown when there is more than one duration. */
declare function Durations({ className }: {
  /** Extra classes on the duration picker. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
type CalendarPart = "root" | "header" | "grid" | "day";
/** The month: the pickers calendar on the booking's slot picker, with the loading line under it. */
declare function Calendar({ className, classNames }: {
  /** Extra classes on the wrapper around the calendar and its status line. */
  readonly className?: string;
  /** Extra classes per part: `root`, `header`, `grid` and `day`. */
  readonly classNames?: PartClassNames<CalendarPart>;
}): import("react/jsx-runtime").JSX.Element;
/** A city label for a zone: "America/New_York" → "New York". */
export declare function zoneCity(zone: string): string;
/** The viewer's zone: the pickers `TimeZonePicker`, offering `zones` (a short common list by default). */
declare function TimeZone({ zones, className }: {
  /**
   * The IANA zones offered in the picker.
   * @default ["America/Los_Angeles", "America/Denver", "America/Chicago", "America/New_York", "America/Sao_Paulo", "Europe/London", "Europe/Berlin", "Europe/Helsinki", "Africa/Nairobi", "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney", "Pacific/Auckland", "UTC"]
   */
  readonly zones?: readonly string[];
  /** Extra classes on the zone picker's trigger. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
type SlotsPart = "root" | "heading" | "group" | "slot";
/** The chosen day's free start times of a booking; picking one moves on to the form. */
declare function Slots({ className, classNames, grouped, renderSlot, empty }: {
  /** Extra classes on the slot list. */
  readonly className?: string;
  /** Extra classes per part: `root`, `heading`, `group` and `slot`. */
  readonly classNames?: PartClassNames<SlotsPart>;
  /**
   * Whether to group the start times under morning, afternoon and evening headings.
   * @default false
   */
  readonly grouped?: boolean;
  /** Draws one start time yourself, given the slot and whether it is chosen. */
  readonly renderSlot?: (slot: Slot, selected: boolean) => ReactNode;
  /** What to show when the chosen day has no free times. */
  readonly empty?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The invitee's details form of a booking, shown once a slot is chosen; submitting books the slot. */
declare function Form({ className, submitLabel }: {
  /** Extra classes on the form. */
  readonly className?: string;
  /**
   * The submit button's text.
   * @default "Schedule event"
   */
  readonly submitLabel?: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** The confirmation of a booking, shown once it is booked, with the time, zone and location. */
declare function Confirmation({ className, title }: {
  /** Extra classes on the confirmation. */
  readonly className?: string;
  /**
   * The heading over the booking details.
   * @default "You are scheduled"
   */
  readonly title?: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** Booking parts, for building your own scheduler. */
export declare const Booking: {
  readonly Root: typeof Root;
  readonly Durations: typeof Durations;
  readonly Calendar: typeof Calendar;
  readonly TimeZone: typeof TimeZone;
  readonly Slots: typeof Slots;
  readonly Form: typeof Form;
  readonly Confirmation: typeof Confirmation;
};
/** The host shown on the booking widget's card. */
export interface BookingHost {
  /** The host's name. */
  readonly name: string;
  /** The event's title ("30 min intro call"). */
  readonly title: string;
  /** An avatar over the name. */
  readonly avatar?: ReactNode;
  /** A few lines about the meeting. */
  readonly description?: ReactNode;
  /** Where the meeting happens ("Google Meet"). */
  readonly location?: string;
}
/** The preset: host card | month + zone | slots (or the form), then the confirmation. */
export declare function BookingWidget({ host, className, zones, groupedSlots, ...options }: UseBookingOptions & {
  /** The host shown in the left column: name, event title, avatar, description and location. */
  readonly host: BookingHost;
  /** Extra classes on the widget's card. */
  readonly className?: string;
  /** The IANA zones offered in the zone picker; a short common list when omitted. */
  readonly zones?: readonly string[];
  /** Whether to group the start times under morning, afternoon and evening headings. */
  readonly groupedSlots?: boolean;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};