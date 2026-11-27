import { Slot } from "../core/slots.js";
import "../core/index.js";
import { SlotPickerOptions, SlotPickerState } from "../react/use-slot-picker.js";
import "../react/index.js";
import { PickersMessages } from "./messages.js";
import { CalendarClassNames } from "./calendar.js";
import { TimeZonePickerLabels } from "./timezone-picker.js";
import { ReactNode } from "react";
//#region src/ui/slot-picker.d.ts
/** The slot picker state from the nearest `SlotPicker.Root` or `.Provider`; throws outside one so a misplaced part fails loudly. */
export declare function useSlotPickerContext(): SlotPickerState;
/** "30 min", "1 h", "1 h 30 min" from the catalog. */
export declare function formatSlotDuration(minutes: number, msg: PickersMessages): string;
export interface SlotPickerProviderProps {
  /** The `useSlotPicker` state the parts read. */
  readonly state: SlotPickerState;
  /** The parts, inside the host's own frame. */
  readonly children: ReactNode;
}
/** Shares a `useSlotPicker` state with the parts, drawing nothing of its own. */
declare function SlotPickerProvider({ state, children }: SlotPickerProviderProps): import("react/jsx-runtime").JSX.Element;
interface SlotPickerFrameProps {
  /** The parts (`SlotPicker.Calendar`, `SlotPicker.Slots`…) that read the state. */
  readonly children: ReactNode;
  /** Extra classes for the group element. */
  readonly className?: string;
  /** The group's name; default "Pick a time". */
  readonly "aria-label"?: string;
}
export type SlotPickerRootProps = ({
  /** A `useSlotPicker` state to share; without it the root owns one, made from the hook's options. */
  readonly state: SlotPickerState;
} | (SlotPickerOptions & {
  /** Left out when the root owns the state (pass the hook's options instead). */
  readonly state?: undefined;
})) & SlotPickerFrameProps;
/** Owns the state (the hook's options) or shares one (`state`), and draws the group the parts sit in. */
declare function SlotPickerRoot(props: SlotPickerRootProps): import("react/jsx-runtime").JSX.Element;
/** The meeting lengths as a radio group; nothing with a single length. */
declare function SlotPickerDurations({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The 12 h / 24 h switch; nothing unless `hourCycle="toggle"`. */
declare function SlotPickerHourCycle({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
export interface SlotPickerZoneSelectProps {
  /** Extra classes for the zone picker or the locked zone line. */
  readonly className?: string;
  /** A fixed list of zones to offer; default the picker's `timeZones` (else every zone the engine knows). */
  readonly zones?: readonly string[];
  /** The zone picker's strings (its trigger name, search box, empty text); default the catalog's. */
  readonly labels?: Partial<TimeZonePickerLabels>;
}
/** The invitee's zone: a `TimeZonePicker`, or the zone shown fixed with a lock; nothing with `zonePicker={false}`. */
declare function SlotPickerZoneSelect({ className, zones, labels }: SlotPickerZoneSelectProps): import("react/jsx-runtime").JSX.Element | null;
export interface SlotPickerCalendarProps {
  /** Extra classes for the calendar root. */
  readonly className?: string;
  /** One class per calendar part (merged after the part's own classes). */
  readonly classNames?: CalendarClassNames;
  /** The grid's group name; default "Choose date". */
  readonly "aria-label"?: string;
}
/** The month (the pickers `Calendar`): days with slots marked, the others blocked with a reason; a pick shows that day's slots. */
declare function SlotPickerCalendar({ className, classNames, "aria-label": ariaLabel }: SlotPickerCalendarProps): import("react/jsx-runtime").JSX.Element;
type SlotsPart = "root" | "heading" | "group" | "slot";
export interface SlotPickerSlotsProps {
  /** Extra classes for the slot list (or the line shown before a day is picked). */
  readonly className?: string;
  /** One class per part: the list root, the day heading, each day-part group, and each slot button. */
  readonly classNames?: Partial<Readonly<Record<SlotsPart, string>>>;
  /** Group by morning / afternoon / evening; default the picker's `groupByDayPart`. */
  readonly grouped?: boolean;
  /** Draw each slot yourself (the list, the groups and the keys stay). */
  readonly renderSlot?: (slot: Slot, selected: boolean) => ReactNode;
  /** Shown before a day is picked; default "Pick a day to see times.". */
  readonly empty?: ReactNode;
}
/** The picked day's start times, as a list or in day-part groups. */
declare function SlotPickerSlots({ className, classNames, grouped, renderSlot, empty }: SlotPickerSlotsProps): import("react/jsx-runtime").JSX.Element;
/** The week layout: week paging and seven day columns of slots (the arrows move within and across days). */
declare function SlotPickerWeek({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Jumps to the first day with slots after the picked one (paging forward as far as the horizon allows). */
declare function SlotPickerNextAvailable({ className, children }: {
  readonly className?: string;
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export interface SlotPickerStatusProps {
  /** Extra classes for the status line. */
  readonly className?: string;
  /** Show a failed load here with Retry; default in the week layout (the month's calendar shows it under its grid). */
  readonly errors?: boolean;
}
/** The line under the picker: loading, a page with no times (with Next available), nothing within reach, or a failed load. */
declare function SlotPickerStatus({ className, errors }: SlotPickerStatusProps): import("react/jsx-runtime").JSX.Element | null;
export type SlotPickerProps = SlotPickerOptions & {
  /** Extra classes for the group element. */
  readonly className?: string;
  /** The group's name; default the catalog's "Pick a time". */
  readonly "aria-label"?: string;
  /** Zones the switch offers (a short list); default every zone the engine knows. */
  readonly zones?: readonly string[];
};
/** The preset: durations, clock and zone in a toolbar, then the calendar beside the day's slots, or the week's columns. */
declare function SlotPickerPreset({ className, zones, "aria-label": ariaLabel, ...options }: SlotPickerProps): import("react/jsx-runtime").JSX.Element;
/** The slot picker: the preset, and its parts for building your own. */
export declare const SlotPicker: typeof SlotPickerPreset & {
  Root: typeof SlotPickerRoot;
  Provider: typeof SlotPickerProvider;
  Durations: typeof SlotPickerDurations;
  HourCycle: typeof SlotPickerHourCycle;
  ZoneSelect: typeof SlotPickerZoneSelect;
  Calendar: typeof SlotPickerCalendar;
  Slots: typeof SlotPickerSlots;
  Week: typeof SlotPickerWeek;
  NextAvailable: typeof SlotPickerNextAvailable;
  Status: typeof SlotPickerStatus;
};
//#endregion
export {};