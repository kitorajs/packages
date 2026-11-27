import { IsoDate, Weekday } from "../core/date.js";
import { IsoDateTime, IsoTime } from "../core/time.js";
import "../core/index.js";
import { ReactNode } from "react";
import { PopoverAlign } from "@kitora/overlay";
//#region src/ui/time-picker.d.ts
export interface TimeInputProps {
  /** Controlled time (null = empty); leave undefined for an uncontrolled field. */
  readonly value?: IsoTime | null;
  /**
   * Initial time when uncontrolled (null = empty).
   * @default null
   */
  readonly defaultValue?: IsoTime | null;
  /** Called when the time changes, with it as 24-hour ISO (null when the field is cleared). */
  readonly onChange?: (value: IsoTime | null) => void;
  /** Show a seconds segment (the value then carries `:ss`). */
  readonly seconds?: boolean;
  /** Force a 12- or 24-hour clock; default the locale's. */
  readonly hour12?: boolean;
  /** Earliest allowed time; earlier values mark the field invalid. */
  readonly min?: IsoTime;
  /** Latest allowed time; later values mark the field invalid. */
  readonly max?: IsoTime;
  /** BCP 47 locale for the segment order and the clock; default the host's. */
  readonly locale?: string;
  /** Whether the field is disabled. */
  readonly disabled?: boolean;
  /** Whether the field shows its value but cannot be edited. */
  readonly readOnly?: boolean;
  /** Force the invalid look (the field also turns invalid on its own outside `min` / `max`). */
  readonly invalid?: boolean;
  /** Accessible name for the field; default the catalog's "Time". */
  readonly "aria-label"?: string;
  /** Id for the field, so a `<label for>` can point at it. */
  readonly id?: string;
  /** Posts the ISO value with a surrounding `<form>`. */
  readonly name?: string;
  /** Extra classes for the field. */
  readonly className?: string;
}
/** A typed-segment time input (see file header). */
export declare function TimeInput({ value: controlled, defaultValue, onChange, seconds, hour12, min, max, locale, disabled, readOnly, invalid, name, className, id, end, ...aria }: TimeInputProps & {
  /** Trailing controls inside the field, after the segments (a clear or list button). */
  readonly end?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export interface TimePickerProps extends TimeInputProps {
  /**
   * Minutes between the times in the list.
   * @default 30
   */
  readonly step?: number;
  /** Returns true for a time that cannot be picked (it shows disabled in the list). */
  readonly isTimeDisabled?: (time: IsoTime) => boolean;
  /**
   * Whether to show a clear (×) button while there is a value.
   * @default true
   */
  readonly clearable?: boolean;
  /**
   * How the popover lines up with the field.
   * @default "start"
   */
  readonly align?: PopoverAlign;
  /** Controlled popover state. */
  readonly open?: boolean;
  /**
   * Whether the popover starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the popover opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
}
/**
 * A time field with a list of times in a popover (see file header): a preset
 * of `DatePicker` in `time` mode, built only from its parts and holding no
 * state of its own.
 */
export declare function TimePicker({ step, isTimeDisabled, clearable, align, open, defaultOpen, onOpenChange, value, defaultValue, onChange, seconds, hour12, min, max, locale, disabled, readOnly, invalid, name, className, id, ...aria }: TimePickerProps): import("react/jsx-runtime").JSX.Element;
export interface DateTimePickerProps {
  /** Controlled `YYYY-MM-DDTHH:mm` (null = empty); leave undefined for an uncontrolled picker. */
  readonly value?: IsoDateTime | null;
  /**
   * Initial date and time when uncontrolled (null = empty).
   * @default null
   */
  readonly defaultValue?: IsoDateTime | null;
  /** Called when the value changes, with it as `YYYY-MM-DDTHH:mm` (null when cleared). */
  readonly onChange?: (value: IsoDateTime | null) => void;
  /** Controlled popover state. */
  readonly open?: boolean;
  /**
   * Whether the popover starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the popover opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Earliest selectable day. */
  readonly min?: IsoDate;
  /** Latest selectable day. */
  readonly max?: IsoDate;
  /** Returns true for a day that cannot be picked. */
  readonly isDateDisabled?: (iso: IsoDate) => boolean;
  /** Returns true for a time that cannot be picked on `date` (null before a day is chosen). */
  readonly isTimeDisabled?: (time: IsoTime, date: IsoDate | null) => boolean;
  /**
   * Minutes between slots in the list.
   * @default 30
   */
  readonly step?: number;
  /** Force a 12- or 24-hour clock; default the locale's. */
  readonly hour12?: boolean;
  /** BCP 47 locale for the segments, the calendar and the clock; default the host's. */
  readonly locale?: string;
  /** First day of the week in the calendar; default the locale's. */
  readonly weekStartsOn?: Weekday;
  /** Whether the picker is disabled. */
  readonly disabled?: boolean;
  /**
   * Whether to show a clear (×) button while there is a value.
   * @default true
   */
  readonly clearable?: boolean;
  /** Accessible name for the field; default the catalog's "Date and time". */
  readonly "aria-label"?: string;
  /** Posts the ISO value with a surrounding `<form>`. */
  readonly name?: string;
  /** Extra classes for the field. */
  readonly className?: string;
}
/**
 * One field with date and time segments, plus a calendar and a time list in
 * one popover: a preset of `DatePicker` at `minute` granularity, built only
 * from its parts and holding no state of its own. A day picked before its
 * time waits in the popover; a time completes the value and closes it.
 */
export declare function DateTimePicker({ value, defaultValue, onChange, open, defaultOpen, onOpenChange, min, max, isDateDisabled, isTimeDisabled, step, hour12, locale, weekStartsOn, disabled, clearable, name, className, ...aria }: DateTimePickerProps): import("react/jsx-runtime").JSX.Element;
//#endregion