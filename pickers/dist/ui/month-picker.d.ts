import { IsoDate } from "../core/date.js";
import "../core/index.js";
import { PopoverAlign } from "@kitora/overlay";
//#region src/ui/month-picker.d.ts
export interface MonthPickerProps {
  /** Controlled month, `YYYY-MM` (null = none); leave undefined for uncontrolled. */
  readonly value?: string | null;
  /**
   * Initial month, `YYYY-MM`, when uncontrolled (null = none).
   * @default null
   */
  readonly defaultValue?: string | null;
  /** Called when a month is picked, with it as `YYYY-MM`. */
  readonly onChange?: (value: string) => void;
  /** Controlled popover state. */
  readonly open?: boolean;
  /**
   * Whether the popover starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the popover opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Earliest month (any day in it, or `YYYY-MM`). */
  readonly min?: IsoDate;
  /** Latest month (any day in it, or `YYYY-MM`). */
  readonly max?: IsoDate;
  /** BCP 47 locale for the month names; default the host's. */
  readonly locale?: string;
  /** Shown in the trigger while empty; default the catalog's "Pick a month". */
  readonly placeholder?: string;
  /** Whether the picker is disabled. */
  readonly disabled?: boolean;
  /** Posts the value with a surrounding `<form>` (`YYYY-MM`); inside a `Field` the Field's `name` wins. */
  readonly name?: string;
  /** The `form` the value posts into (a picker outside the `<form>` element). */
  readonly form?: string;
  /** A surrounding `<form>` refuses to submit while no month is chosen; focus moves to the picker. */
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
/** Choose a month (`YYYY-MM`) from a popover month grid with year paging. */
export declare function MonthPicker({ value, defaultValue, onChange, open, defaultOpen, onOpenChange, min, max, locale, placeholder: placeholderProp, disabled, name, form, required, invalid, id, align, className, ...aria }: MonthPickerProps): import("react/jsx-runtime").JSX.Element;
export interface YearPickerProps {
  /** Controlled year (null = none); leave undefined for uncontrolled. */
  readonly value?: number | null;
  /**
   * Initial year when uncontrolled (null = none).
   * @default null
   */
  readonly defaultValue?: number | null;
  /** Called when a year is picked, with it. */
  readonly onChange?: (value: number) => void;
  /** Controlled popover state. */
  readonly open?: boolean;
  /**
   * Whether the popover starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the popover opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Earliest selectable year. */
  readonly min?: number;
  /** Latest selectable year. */
  readonly max?: number;
  /** BCP 47 locale for the year names; default the host's. */
  readonly locale?: string;
  /** Shown in the trigger while empty; default the catalog's "Pick a year". */
  readonly placeholder?: string;
  /** Whether the picker is disabled. */
  readonly disabled?: boolean;
  /** Posts the value with a surrounding `<form>` (`YYYY`); inside a `Field` the Field's `name` wins. */
  readonly name?: string;
  /** The `form` the value posts into (a picker outside the `<form>` element). */
  readonly form?: string;
  /** A surrounding `<form>` refuses to submit while no year is chosen; focus moves to the picker. */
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
/** Choose a year from a popover page of twelve, PageUp/PageDown for the next page. */
export declare function YearPicker({ value, defaultValue, onChange, open, defaultOpen, onOpenChange, min, max, locale, placeholder: placeholderProp, disabled, name, form, required, invalid, id, align, className, ...aria }: YearPickerProps): import("react/jsx-runtime").JSX.Element;
//#endregion