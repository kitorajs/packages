import { IsoDate, Weekday } from "../core/date.js";
import { DateRange } from "../core/range.js";
import { IsoQuarter, IsoWeekId, WeekNumbering } from "../core/period.js";
import "../core/index.js";
import { PopoverAlign } from "@kitora/overlay";
//#region src/ui/period-picker.d.ts
/** What every period preset shares with `MonthPicker`: popover state, bounds, the form binding and the trigger. */
interface PeriodPickerBaseProps {
  /** Controlled popover state. */
  readonly open?: boolean;
  /**
   * Whether the popover starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the popover opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
  /** BCP 47 locale for the names (and, for weeks, the first day of the week); default the host's. */
  readonly locale?: string;
  /** Shown in the trigger while empty; default the catalog's "Pick a week" / "Pick a quarter". */
  readonly placeholder?: string;
  /** Whether the picker is disabled. */
  readonly disabled?: boolean;
  /** The `form` the value posts into (a picker outside the `<form>` element). */
  readonly form?: string;
  /** A surrounding `<form>` refuses to submit while nothing is chosen; focus moves to the picker. */
  readonly required?: boolean;
  /** Force the invalid look (a Field's error sets it too). */
  readonly invalid?: boolean;
  /** The trigger's id (a `<label htmlFor>` names it; inside a `Field` the Field's label does). */
  readonly id?: string;
  /**
   * How the popover lines up with the trigger.
   * @default "start"
   */
  readonly align?: PopoverAlign;
  /** Accessible name for the picker, also the popover's name. */
  readonly "aria-label"?: string;
  /** Extra classes for the trigger button. */
  readonly className?: string;
}
export interface WeekPickerProps extends PeriodPickerBaseProps {
  /** Controlled week, as its days `{ start, end }` (null = none); leave undefined for uncontrolled. */
  readonly value?: DateRange | null;
  /**
   * Initial week when uncontrolled (null = none).
   * @default null
   */
  readonly defaultValue?: DateRange | null;
  /** Called when a week is picked, with its days and its ISO 8601 week id (`2026-W46`). */
  readonly onChange?: (week: DateRange, details: {
    readonly isoWeek: IsoWeekId;
  }) => void;
  /** Earliest selectable day. */
  readonly min?: IsoDate;
  /** Latest selectable day. */
  readonly max?: IsoDate;
  /** First day of the week (0 = Sunday); default the locale's. */
  readonly weekStartsOn?: Weekday;
  /**
   * Draw the week-number column (`true` numbers ISO weeks; `"locale"` the locale's week-of-year).
   * @default true
   */
  readonly weekNumbers?: boolean | WeekNumbering;
  /** Posts the week with a surrounding `<form>` as `start/end`; inside a `Field` the Field's `name` wins. */
  readonly name?: string;
  /** Posts the week's first day as its own field (with `endName`, instead of `name`). */
  readonly startName?: string;
  /** Posts the week's last day as its own field (with `startName`). */
  readonly endName?: string;
}
/** Choose a week from a popover calendar with week numbers: a click (or Enter) on any day picks its whole week. */
export declare function WeekPicker({ value, defaultValue, onChange, open, defaultOpen, onOpenChange, min, max, locale, weekStartsOn, weekNumbers, placeholder: placeholderProp, disabled, name, startName, endName, form, required, invalid, id, align, className, ...aria }: WeekPickerProps): import("react/jsx-runtime").JSX.Element;
export interface QuarterPickerProps extends PeriodPickerBaseProps {
  /** Controlled quarter, `YYYY-Qn` (null = none); leave undefined for uncontrolled. */
  readonly value?: IsoQuarter | null;
  /**
   * Initial quarter, `YYYY-Qn`, when uncontrolled (null = none).
   * @default null
   */
  readonly defaultValue?: IsoQuarter | null;
  /** Called when a quarter is picked, with it as `YYYY-Qn`. */
  readonly onChange?: (quarter: IsoQuarter) => void;
  /** Earliest quarter (any day in it). */
  readonly min?: IsoDate;
  /** Latest quarter (any day in it). */
  readonly max?: IsoDate;
  /** Posts the quarter with a surrounding `<form>` (`2026-Q4`); inside a `Field` the Field's `name` wins. */
  readonly name?: string;
}
/** Choose a quarter (`YYYY-Qn`) from a popover grid of four quarters with year paging. */
export declare function QuarterPicker({ value, defaultValue, onChange, open, defaultOpen, onOpenChange, min, max, locale, placeholder: placeholderProp, disabled, name, form, required, invalid, id, align, className, ...aria }: QuarterPickerProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};