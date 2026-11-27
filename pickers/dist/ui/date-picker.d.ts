import { IsoDate } from "../core/date.js";
import { RangeEnd, RangePreset } from "../core/range.js";
import { DateFieldError } from "../core/parse.js";
import { DateBlock } from "../core/rules.js";
import "../core/index.js";
import { TimePanelView } from "../react/use-time-panel.js";
import { DatePickerGranularity, DatePickerMode, DatePickerOptions, DatePickerState, DatePickerTimeGranularity, DatePickerValue, DateTimeMode, TimeEnd, TimeMode, TimeSelection } from "../react/use-date-picker.js";
import "../react/index.js";
import { PickersMessages } from "./messages.js";
import { CalendarClassNames } from "./calendar.js";
import { TimeZonePickerLabels } from "./timezone-picker.js";
import { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { Popover, PopoverAlign, PopoverSide } from "@kitora/overlay";
//#region src/ui/date-picker.d.ts
/** Props every date input shares. */
export interface DateInputProps {
  /** Controlled day (null = empty); leave undefined for an uncontrolled field. */
  readonly value?: IsoDate | null;
  /**
   * Initial day when uncontrolled (null = empty).
   * @default null
   */
  readonly defaultValue?: IsoDate | null;
  /** Called when the day changes, with it (null when the field is cleared). */
  readonly onChange?: (value: IsoDate | null) => void;
  /** Earliest valid day; an earlier value turns the field invalid. */
  readonly min?: IsoDate;
  /** Latest valid day; a later value turns the field invalid. */
  readonly max?: IsoDate;
  /** Returns true for a blocked day; the field turns invalid on one. */
  readonly isDateDisabled?: (iso: IsoDate) => boolean;
  /** BCP 47 locale for the segment order and names; default the host's. */
  readonly locale?: string;
  /** Whether the field is disabled. */
  readonly disabled?: boolean;
  /** Whether the field shows its value but cannot be edited. */
  readonly readOnly?: boolean;
  /** Force the invalid look (the field also turns invalid on its own when the value breaks min/max/disabled). */
  readonly invalid?: boolean;
  /** Accessible name for the field; default "Date". */
  readonly "aria-label"?: string;
  /** Id of the element that describes the field (a hint or an error). */
  readonly "aria-describedby"?: string;
  /** Id for the field, so a `<label for>` can point at it. */
  readonly id?: string;
  /** Posts the ISO value with a surrounding `<form>`. */
  readonly name?: string;
  /** Extra classes for the field. */
  readonly className?: string;
  /** "Today" for the T key and for + / − on an empty field; default the host clock. */
  readonly today?: IsoDate;
  /** Handles pasted text; return true when it did (default: one date in any accepted format). */
  readonly onPasteText?: (text: string) => boolean;
}
/** True when `value` breaks the bounds or lands on a blocked day. */
export declare function dateOutOfBounds(value: IsoDate | null, min?: IsoDate, max?: IsoDate, isDateDisabled?: (iso: IsoDate) => boolean): boolean;
/** A typed-segment date input: locale order, ↑/↓ to step, digits to type. No popover. */
export declare function DateInput({ value: controlled, defaultValue, onChange, min, max, isDateDisabled, locale, disabled, readOnly, invalid, name, className, id, end, today, onPasteText, ...aria }: DateInputProps & {
  /** Trailing controls inside the field, after the segments (a clear or calendar button). */
  readonly end?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** What the root shares with the field besides the picker state. */
export interface DatePickerFieldOptions {
  /** The control's name; the range fields are "<label> start" / "<label> end". */
  readonly "aria-label"?: string;
  /** Id of the element that describes the field (a hint or an error). */
  readonly "aria-describedby"?: string;
  /** Id for the field, so a `<label for>` can point at it. */
  readonly id?: string;
  /** Posts the value with a surrounding `<form>`: the ISO string, a list joined by commas, or a range as `start/end`. */
  readonly name?: string;
  /** Range modes: post the start and the end as two fields instead. */
  readonly startName?: string;
  /** Range modes: the form name the end posts under (with `startName`). */
  readonly endName?: string;
  /** A surrounding `<form>` refuses to submit until the value is whole (a range: both ends, unless `openEnded`); focus moves to the field. */
  readonly required?: boolean;
  /** The `form` the hidden inputs post into (a picker outside the `<form>` element). */
  readonly form?: string;
  /** Force the invalid look. */
  readonly invalid?: boolean;
  /** Shown in the read-only field and the button trigger while empty; default the catalog's "Pick a …". */
  readonly placeholder?: string;
  /** Where the surface opens; default bottom, start. */
  readonly side?: PopoverSide;
  /** How the surface lines up with the trigger along `side`; default start. */
  readonly align?: PopoverAlign;
  /** The surface the panel opens on; default `auto` (see the file header). */
  readonly surface?: DatePickerSurfaceOption;
  /** Months the sheet's vertical scroller shows first and adds each time it is scrolled to its end (day and week modes); default {@link SHEET_MONTHS}. */
  readonly sheetMonths?: number;
}
/** Where the picker's panel opens: `auto` picks `sheet` or `popover` by the viewport and the pointer. */
export declare const DATE_PICKER_SURFACES: readonly ["auto", "popover", "sheet", "inline"];
/** A surface the root's `surface` accepts: one of {@link DATE_PICKER_SURFACES}. */
export type DatePickerSurfaceOption = (typeof DATE_PICKER_SURFACES)[number];
/** The surface in use once `auto` is decided. */
export type DatePickerSurfaceKind = Exclude<DatePickerSurfaceOption, "auto">;
/** Months the sheet's vertical scroller shows first, and adds each time it is scrolled to its end: half a year per thumb flick. */
export declare const SHEET_MONTHS = 6;
/** The most months the scroller grows to (it keeps the page light; the arrow keys still page past it). */
export declare const SHEET_MAX_MONTHS = 36;
/** Root props for one mode and granularity (the value type flows into `value` and `onChange`). */
export type DatePickerRootProps<M extends DatePickerMode = "single", G extends DatePickerGranularity = "day"> = Omit<DatePickerOptions<M, G>, "mode"> & DatePickerFieldOptions & {
  /** Default `single`. */
  readonly mode?: M;
  /** The parts (`DatePicker.Field`, `DatePicker.Surface`…) that read the picker state. */
  readonly children?: ReactNode;
};
interface DatePickerContextValue {
  readonly picker: DatePickerState;
  /** The field options, plus the enclosing Field's label id (a button trigger is named by it and its value). */
  readonly field: DatePickerFieldOptions & {
    readonly labelId?: string;
    readonly instance?: string;
  };
  /** The surface in use (`auto` decided after hydration: the popover on the server). */
  readonly surface: DatePickerSurfaceKind;
  /** A coarse (touch) pointer: every target grows to 44 px. */
  readonly coarse: boolean;
  /** The field is read-only and opens the sheet on a tap (a sheet under a touch pointer). */
  readonly touchField: boolean;
  /** The sheet's scroller: adds months at its end (undefined when it is not a scroller or is full). */
  readonly moreMonths: (() => void) | undefined;
}
/** The nearest `DatePicker.Root`'s state; throws outside one so a misplaced part fails loudly. */
export declare function useDatePickerContext(): DatePickerContextValue;
/** Owns the picker state (see `useDatePicker`) and provides it to the parts. Renders no element of its own. */
declare function DatePickerRoot(props: DatePickerRootProps<"single">): ReactNode;
declare function DatePickerRoot<M extends DatePickerMode>(props: DatePickerRootProps<M> & {
  readonly mode: M;
}): ReactNode;
declare function DatePickerRoot<G extends DatePickerTimeGranularity, M extends DateTimeMode = "single">(props: DatePickerRootProps<M, G> & {
  readonly granularity: G;
}): ReactNode;
declare function DatePickerRoot<M extends TimeMode, G extends DatePickerGranularity>(props: DatePickerRootProps<M, G> & {
  readonly mode: M;
  readonly granularity?: G;
}): ReactNode;
/** What formatting a value needs from the picker (the time keys are optional, so a date-only caller passes none). */
type FormatPicker = Pick<DatePickerState, "mode" | "unit" | "locale" | "weekStart"> & Partial<Pick<DatePickerState, "precision" | "hourCycle" | "openEnded" | "calendarLocale">>;
/**
 * A value for display: a date, a list, a range, or a week, month, quarter or
 * year (and their ranges); with `time` (a date-time or time picker's time
 * half) the times too ("Nov 11, 2026, 2:30 PM", "9:00 AM – 5:00 PM").
 */
export declare function formatPickerValue(picker: FormatPicker, value: DatePickerState["value"], msg: Pick<PickersMessages, "quarterLong"> & Partial<Pick<PickersMessages, "openFrom" | "openUntil">>, time?: TimeSelection): string;
/** The hidden inputs that post the value with a form, and `required`'s validity stand-in (the primitives' `HiddenInputs` and `RequiredProxy`). */
declare function DatePickerHiddenInputs(): import("react/jsx-runtime").JSX.Element;
export interface DatePickerFieldProps {
  /** Extra classes for the field. */
  readonly className?: string;
  /** Trailing controls inside the field (`.Clear`, `.Surface` with its `.Trigger`). */
  readonly end?: ReactNode;
}
/**
 * The field. With `input="text"` it is the `.TextField`. Otherwise segments: a
 * day in one field, a day range in two (start and end, each bounding the
 * other), a week, month, quarter or year in one period field (`2026-W46`,
 * `11/2026`, `Q4 2026`, `2026`) and their ranges in two; a list of days
 * (`multiple`) shows its value read-only. Typed changes commit with source
 * `typed` (and `details.error` when they break a rule); a paste commits with
 * source `parsed`, and a range pasted into either field fills both ends.
 */
declare function DatePickerField({ className, end }: DatePickerFieldProps): import("react/jsx-runtime").JSX.Element;
export interface DatePickerTextFieldProps {
  /** On the wrapper around the field and its preview line. */
  readonly className?: string;
  /** Trailing controls inside the field (`.Clear`, `.Surface` with its `.Trigger`). */
  readonly end?: ReactNode;
  /** A range's start or end alone (`fields="split"`): the field reads one day or period and commits that end. */
  readonly part?: RangeEnd;
}
/**
 * Free typing (`input="text"`): the locale's formats, ISO strings and, unless
 * `naturalLanguage` is false, the grammar of `core/parse.ts` ("next fri", "in 2
 * weeks", "last 30 days", "q3"). The line under the field always shows what the
 * text means before Enter or leaving the field commits it (source `parsed`);
 * Escape restores the committed value. A text that is not a value for this
 * picker keeps the committed value and shows why (`invalid`, `incomplete`,
 * `wrong-kind`); one that breaks a rule commits and says which. While the text
 * is unedited, + / − (and ↑ / ↓) step a day or a period; T is typed, and a lone
 * "t" reads as today.
 */
declare function DatePickerTextField({ className, end, part }: DatePickerTextFieldProps): import("react/jsx-runtime").JSX.Element;
/** The catalog's message for a field error; `wrong-kind` names what this picker takes. */
export declare function fieldErrorMessage(code: DateFieldError, picker: Pick<DatePickerState, "mode" | "isRange" | "unit"> & Partial<Pick<DatePickerState, "timeErrorOnly" | "timeZone">>, msg: PickersMessages, block?: DateBlock | null): string;
export interface DatePickerTriggerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** `icon`: the calendar icon inside the field (default). `button`: a field-sized outline button showing the value, for pickers with no typed field. */
  readonly variant?: "icon" | "button";
  /** Replaces the trigger's content (the icon, or the button's icon, value and chevron). */
  readonly children?: ReactNode;
  /** Set by the surface it opens (the popover anchors to it). */
  readonly ref?: Ref<HTMLButtonElement>;
}
/** Opens the surface. Pass it as the `.Surface`'s `trigger` (the default). */
declare function DatePickerTrigger({ variant, className, children, "aria-label": ariaLabel, ...rest }: DatePickerTriggerProps): import("react/jsx-runtime").JSX.Element;
export interface DatePickerClearProps {
  /** `icon`: the × inside the field, shown only while there is a value (clears the value). `button`: a footer button (clears the draft with `confirm`, else the value). */
  readonly variant?: "icon" | "button";
  /** The icon button's name; default "Clear date" ("Clear time" in the time modes). */
  readonly "aria-label"?: string;
  /** Extra classes for the button. */
  readonly className?: string;
  /** Replaces the button's content (the × icon, or the "Clear" text). */
  readonly children?: ReactNode;
}
/** Clears the value or the draft (see `variant`). */
declare function DatePickerClear({ variant, className, children, "aria-label": ariaLabel }: DatePickerClearProps): import("react/jsx-runtime").JSX.Element | null;
export interface DatePickerSurfaceProps {
  /** The element that opens it; default `<DatePicker.Trigger />`. `null`: none (a sheet opened another way, as the touch field does; a popover still needs one and falls back to the default). */
  readonly trigger?: DatePickerTriggerElement | null;
  /** The surface's accessible name; default by mode ("Choose date", "Choose month", …). */
  readonly name?: string;
  /** The sheet's heading (also its accessible name), when it is more than text (a form field's label node); default `name`. */
  readonly title?: ReactNode;
  /** Which side of the trigger the popover opens on; default the root's `side`. */
  readonly side?: PopoverSide;
  /** How the popover lines up with the trigger along `side`; default the root's `align`. */
  readonly align?: PopoverAlign;
  /** On the popover's panel or the inline box (the sheet has its own layout). */
  readonly className?: string;
  /** Actions pinned under the sheet's scrolling body (Apply / Cancel); after the children in a popover or inline. */
  readonly footer?: ReactNode;
  /** The panel's content (`.Calendar`, `.Presets`, `.Footer`…). */
  readonly children?: ReactNode;
}
/** The element a surface opens from: a `.Trigger`, or any button that takes the popover's ref and props. */
type DatePickerTriggerElement = NonNullable<Parameters<typeof Popover>[0]["trigger"]>;
/**
 * The surface the panel opens in, by the root's `surface`: the overlay kit's
 * Popover anchored to the trigger; its `FieldSheet` (a bottom sheet titled by
 * `name`, with `footer` pinned under the scrolling body and its own Done
 * button only when there is no Apply / Cancel); or inline, a box in the page
 * with no trigger, always open.
 */
declare function DatePickerSurface({ trigger, name, title: heading, side, align, className, footer, children }: DatePickerSurfaceProps): import("react/jsx-runtime").JSX.Element;
export interface DatePickerCalendarProps {
  /** Extra classes for the calendar root. */
  readonly className?: string;
  /** One class per calendar part (merged after the part's own classes). */
  readonly classNames?: CalendarClassNames;
  /** Per-day decoration under the number. */
  readonly renderDay?: (iso: IsoDate) => ReactNode;
  /** Focus the selected (or today's) cell on mount; default true in a popover or sheet, false inline. */
  readonly autoFocus?: boolean;
}
/**
 * The calendar for the picker's mode (days, weeks, months, quarters or years),
 * editing the draft. In the sheet its months stack into a vertical scroller,
 * and in the sheet or under a coarse pointer every target is 44 px.
 */
declare function DatePickerCalendar({ className, classNames, renderDay, autoFocus }: DatePickerCalendarProps): import("react/jsx-runtime").JSX.Element;
export interface DatePickerTimePanelProps {
  /** `list` or `columns`; default the picker's `timePanel`. */
  readonly view?: TimePanelView;
  /** A range's start or end panel; default both side by side (one panel for a single value). */
  readonly end?: TimeEnd;
  /** Focus the panel's selected (or nearest) time on mount; default true in the time modes (no calendar takes focus). */
  readonly autoFocus?: boolean;
  /** Show the heading above the panel ("Time", "Start time", "End time"); default true. */
  readonly heading?: boolean;
  /** On the list or the columns. */
  readonly className?: string;
  /** The list's (or columns') name; default the catalog's ("Times", or "Start time" / "End time" for a range's end). */
  readonly "aria-label"?: string;
}
/**
 * The time panel(s) for the picker's time: a list or columns over the
 * headless `useTimePanel`, for the draft's day (its `minTime` / `maxTime` and
 * `isTimeDisabled`), with the picker's presets. A range has a start and an end
 * panel; the end's times before the start are disabled on the same day (and in
 * a `time-range` without `overnight`), as are times that break a time range's
 * `minLength` / `maxLength`. Renders nothing at day granularity.
 */
declare function DatePickerTimePanel({ view, end, autoFocus, heading, className, "aria-label": ariaLabel }: DatePickerTimePanelProps): import("react/jsx-runtime").JSX.Element | null;
export interface DatePickerZoneSelectProps {
  /** Extra classes for the zone row. */
  readonly className?: string;
  /** The zone picker's strings (its trigger name, search box, empty text); default English. */
  readonly labels?: Partial<TimeZonePickerLabels>;
  /** A fixed list of zones to offer; default the picker's `timeZones` (else every zone the engine knows). */
  readonly zones?: readonly string[];
}
/**
 * The zone row of the surface: with `zonePicker` the `TimeZonePicker` (its
 * own searchable list in a nested popover; Escape closes only it), which
 * switches the display zone and keeps the picked instant; with
 * `zonePicker="locked"` the zone shown with a lock and no switch. With
 * `secondaryTimeZone` it also says the draft's time in that zone ("9:00 AM New
 * York = 7:30 PM Kolkata"), politely announced. Nothing without a zone row to show.
 */
declare function DatePickerZoneSelect({ className, labels, zones }: DatePickerZoneSelectProps): import("react/jsx-runtime").JSX.Element | null;
/** How the presets are laid out: a column beside the calendar, or a row of chips that scrolls sideways (the sheet's). */
export declare const PRESET_LAYOUTS: readonly ["list", "chips"];
/** A presets layout: one of {@link PRESET_LAYOUTS}. */
export type PresetLayout = (typeof PRESET_LAYOUTS)[number];
export interface DatePickerPresetsProps {
  /** Extra classes for the preset list. */
  readonly className?: string;
  /** Default `chips` in the sheet, `list` elsewhere. */
  readonly layout?: PresetLayout;
}
/** Presets as a listbox beside the calendar (a row of chips in the sheet), in every date mode (nothing without presets or in the time modes). A click picks one by `presetBehavior`, a double click applies it and closes. */
declare function DatePickerPresets({ className, layout }: DatePickerPresetsProps): import("react/jsx-runtime").JSX.Element | null;
export interface DatePickerCompareProps {
  /** Extra classes for the compare row. */
  readonly className?: string;
}
/**
 * The compare row (with `compare`): a switch that turns the compare period on,
 * its kind (previous period or previous year) as a radio group, and the
 * compare range of the draft ("vs Oct 2 – 31, 2026"), politely announced. The
 * calendar draws the same range under its days. Nothing when the picker offers
 * no compare.
 */
declare function DatePickerCompare({ className }: DatePickerCompareProps): import("react/jsx-runtime").JSX.Element | null;
export interface DatePickerOpenEndsProps {
  /** Extra classes for the row of buttons. */
  readonly className?: string;
}
/** An open-ended range's buttons (`openEnded`): "No start" keeps only the end, "No end" only the start (of the draft with `confirm`). */
declare function DatePickerOpenEnds({ className }: DatePickerOpenEndsProps): import("react/jsx-runtime").JSX.Element | null;
export interface DatePickerFooterProps {
  /** Extra classes for the footer row. */
  readonly className?: string;
  /** Show the draft's summary (the range, its length, a length error) before the children; default true. */
  readonly summary?: boolean;
  /** The footer's actions (`.Clear variant="button"`, `.Cancel`, `.Apply`…), after the summary. */
  readonly children?: ReactNode;
}
/** The draft summary and actions under the calendar. */
declare function DatePickerFooter({ className, summary, children }: DatePickerFooterProps): import("react/jsx-runtime").JSX.Element;
/** Commits the draft and closes; disabled until the draft is complete and long enough. */
declare function DatePickerApply({ className, children }: {
  readonly className?: string;
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Drops the draft and closes. */
declare function DatePickerCancel({ className, children }: {
  readonly className?: string;
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** A polite live region that speaks each committed value ("Q4 2026 selected", plus the rule it breaks), silent until the first commit. */
declare function DatePickerAnnouncer(): import("react/jsx-runtime").JSX.Element;
/** Props of the ready-made `DatePicker` for one mode and granularity (the single-date picker's older props are a subset). */
export type DatePickerProps<M extends DatePickerMode = "single", G extends DatePickerGranularity = "day"> = DatePickerRootProps<M, G> & {
  /** Show a clear (×) button when there is a value; default true. */
  readonly clearable?: boolean;
  /** Extra content under the calendar (shortcuts like "Today"). Receives a function that sets the value and closes. */
  readonly footer?: (pick: (value: DatePickerValue<M, G>) => void) => ReactNode;
  /** Per-part classes for the calendar in the surface. */
  readonly calendarClassNames?: CalendarClassNames;
  /** Extra classes for the field (the inline panel when `surface` is `inline`). */
  readonly className?: string;
};
/** The ready-made picker, composed only from the parts (see file header). */
declare function DatePickerPreset(props: DatePickerProps<"single">): ReactNode;
declare function DatePickerPreset<M extends DatePickerMode>(props: DatePickerProps<M> & {
  readonly mode: M;
}): ReactNode;
declare function DatePickerPreset<G extends DatePickerTimeGranularity, M extends DateTimeMode = "single">(props: DatePickerProps<M, G> & {
  readonly granularity: G;
}): ReactNode;
declare function DatePickerPreset<M extends TimeMode, G extends DatePickerGranularity>(props: DatePickerProps<M, G> & {
  readonly mode: M;
  readonly granularity?: G;
}): ReactNode;
/** One date picker for every mode, plus its parts for composing your own (see file header). */
export declare const DatePicker: typeof DatePickerPreset & {
  Root: typeof DatePickerRoot;
  Field: typeof DatePickerField;
  TextField: typeof DatePickerTextField;
  Trigger: typeof DatePickerTrigger;
  Clear: typeof DatePickerClear;
  Surface: typeof DatePickerSurface;
  Presets: typeof DatePickerPresets;
  Compare: typeof DatePickerCompare;
  OpenEnds: typeof DatePickerOpenEnds;
  Calendar: typeof DatePickerCalendar;
  TimePanel: typeof DatePickerTimePanel;
  ZoneSelect: typeof DatePickerZoneSelect;
  Footer: typeof DatePickerFooter;
  Apply: typeof DatePickerApply;
  Cancel: typeof DatePickerCancel;
  Announcer: typeof DatePickerAnnouncer;
  /** The hidden inputs that post the value (and `required`'s stand-in), for a composition with no `.Field` (a button trigger only). */
  HiddenInputs: typeof DatePickerHiddenInputs;
};
/** A ready-made footer button for `DatePicker`: jumps to today. */
export declare function TodayButton({ pick, label: labelProp, today: todayProp }: {
  /** The `pick` function `DatePicker`'s `footer` receives; called with today's date. */
  pick: (value: IsoDate) => void;
  /** The button's text; default the catalog's "Today". */
  label?: string;
  /**
   * The day it picks, from the host clock (a HydrationDefaultsProvider's until hydration) unless given.
   * @default today in the time zone in effect
   */
  today?: IsoDate;
}): import("react/jsx-runtime").JSX.Element;
/** A preset's label: the catalog's text for a built-in preset that kept its English label, else the host's own label. */
export declare function presetLabel(preset: RangePreset, msg: PickersMessages): string;
//#endregion
export {};