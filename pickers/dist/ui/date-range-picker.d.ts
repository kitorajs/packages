import { IsoDate, Weekday } from "../core/date.js";
import { DateRange, RangePreset } from "../core/range.js";
import { CalendarFormatter } from "../core/adapters.js";
import "../core/index.js";
import { CalendarClassNames } from "./calendar.js";
import { PopoverAlign } from "@kitora/overlay";
//#region src/ui/date-range-picker.d.ts
export interface DateRangePickerProps {
  /** Controlled range; leave undefined for an uncontrolled picker. */
  readonly value?: DateRange;
  /**
   * Initial range when uncontrolled: both ends empty unless given.
   * @default `EMPTY_RANGE`
   */
  readonly defaultValue?: DateRange;
  /** Called when a range is applied, with it. */
  readonly onChange?: (value: DateRange) => void;
  /** Controlled popover state. */
  readonly open?: boolean;
  /**
   * Whether the popover starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the popover opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Labels for the calendar; default Intl. */
  readonly formatter?: CalendarFormatter;
  /**
   * Per-part classes: the field row, the presets column, the footer, and the calendar's own parts.
   * @default {}
   */
  readonly classNames?: {
    readonly root?: string;
    readonly presets?: string;
    readonly footer?: string;
    readonly calendar?: CalendarClassNames;
  };
  /**
   * Shortcut list, {@link DEFAULT_RANGE_PRESETS} unless given. Pass `[]` to hide the column.
   * @default [{ id: "today", label: "Today", resolve: ({ today }) => ({ start: today, end: today }) }, { id: "yesterday", label: "Yesterday", resolve: ({ today }) => ({ start: addDays(today, -1), end: addDays(today, -1) }) }, { id: "last-7", label: "Last 7 days", resolve: ({ today }) => ({ start: addDays(today, -6), end: today }) }, { id: "last-30", label: "Last 30 days", resolve: ({ today }) => ({ start: addDays(today, -29), end: today }) }, { id: "this-week", label: "This week", resolve: ({ today, weekStart }) => ({ start: startOfWeek(today, weekStart), end: addDays(startOfWeek(today, weekStart), 6) }) }, { id: "this-month", label: "This month", resolve: ({ today }) => ({ start: startOfMonth(today), end: endOfMonth(today) }) }, { id: "last-month", label: "Last month", resolve: ({ today }) => ({ start: startOfMonth(addMonths(today, -1)), end: endOfMonth(addMonths(today, -1)) }) }, { id: "this-quarter", label: "This quarter", resolve: ({ today }) => ({ start: startOfQuarter(today), end: addDays(startOfQuarter(addMonths(startOfQuarter(today), 3)), -1) }) }, { id: "year-to-date", label: "Year to date", resolve: ({ today }) => ({ start: startOfYear(today), end: today }) }, { id: "last-year", label: "Last year", resolve: ({ today }) => ({ start: startOfYear(addMonths(today, -12)), end: endOfYear(addMonths(today, -12)) }) }]
   */
  readonly presets?: readonly RangePreset[];
  /** Earliest selectable day. */
  readonly min?: IsoDate;
  /** Latest selectable day. */
  readonly max?: IsoDate;
  /** Returns true for a day that cannot be picked. */
  readonly isDateDisabled?: (iso: IsoDate) => boolean;
  /** Shortest allowed range in days (inclusive count). */
  readonly minDays?: number;
  /** Longest allowed range in days (inclusive count). */
  readonly maxDays?: number;
  /** BCP 47 locale for the fields and the calendar; default the host's. */
  readonly locale?: string;
  /** First day of the week in the calendar; default the locale's. */
  readonly weekStartsOn?: Weekday;
  /**
   * Months the popover's calendar shows side by side.
   * @default 2
   */
  readonly numberOfMonths?: number;
  /** "Today" for highlighting and the presets; default the host clock. */
  readonly today?: IsoDate;
  /**
   * How the popover lines up with the field.
   * @default "start"
   */
  readonly align?: PopoverAlign;
  /** Whether the picker is disabled. */
  readonly disabled?: boolean;
  /** Posts the range with a surrounding `<form>` as one `start/end` entry; inside a `Field` the Field's `name` wins. */
  readonly name?: string;
  /** Post the start and the end as two entries instead. */
  readonly startName?: string;
  /** The form name the end posts under (with `startName`). */
  readonly endName?: string;
  /** The `form` the value posts into (a picker outside the `<form>` element). */
  readonly form?: string;
  /** A surrounding `<form>` refuses to submit until both ends are chosen; focus moves to the field. */
  readonly required?: boolean;
  /** Force the invalid look (a Field's error sets it too). */
  readonly invalid?: boolean;
  /** Id for the start field, so a `<label for>` can point at it. */
  readonly id?: string;
  /** Label for the whole control; the fields are named "<label> start" / "<label> end". */
  readonly "aria-label"?: string;
  /** Extra classes for the field row. */
  readonly className?: string;
}
/** A start/end date pair with presets and a two-month calendar (see file header). */
export declare function DateRangePicker({ value, defaultValue, onChange, open, defaultOpen, onOpenChange, formatter, classNames, presets, min, max, isDateDisabled, minDays, maxDays, locale, weekStartsOn, numberOfMonths, today, align, disabled, name, startName, endName, form, required, invalid, id, className, ...aria }: DateRangePickerProps): import("react/jsx-runtime").JSX.Element;
//#endregion