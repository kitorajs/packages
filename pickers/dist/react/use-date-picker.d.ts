import { IsoDate, Weekday } from "../core/date.js";
import { HourCycle, IsoDateTime, IsoTime, TimeGranularity, TimePreset, TimeUnit } from "../core/time.js";
import { CompareKind, DateRange, LengthUnit, RangeEnd, RangePreset } from "../core/range.js";
import { IsoMonth, IsoQuarter, IsoWeekId, IsoYear, PeriodRange, PeriodUnit, WeekNumbering } from "../core/period.js";
import { CalendarId, CalendarSystem } from "../core/calendars.js";
import { DateRuleError, ParseOutcome, ParseTarget, ParseWords } from "../core/parse.js";
import { DateBlock, DateDisabledFn, DateRule, DayDataLoader } from "../core/rules.js";
import { Disambiguation, WallTimeOccurrence, ZoneDisambiguationCode } from "../core/zone.js";
import { CalendarFormatter } from "../core/adapters.js";
import "../core/index.js";
import { DayDataState } from "./use-day-data.js";
import { CalendarMode, CalendarOptions, CalendarValue, OutsideDays, PageBehavior } from "./use-calendar.js";
import { TimePanelChangeDetails, TimePanelView } from "./use-time-panel.js";
//#region src/react/use-date-picker.d.ts
/** Each mode and the value it holds. */
export interface DatePickerValueMap {
  readonly single: IsoDate | null;
  readonly multiple: readonly IsoDate[];
  readonly range: DateRange;
  /** The locale's week as a day range (Sunday–Saturday in the US); the ISO week id is in the change details. */
  readonly week: DateRange;
  /** From the first week's first day to the last week's last day. */
  readonly "week-range": DateRange;
  readonly month: IsoMonth | null;
  readonly "month-range": PeriodRange<IsoMonth>;
  readonly quarter: IsoQuarter | null;
  readonly "quarter-range": PeriodRange<IsoQuarter>;
  readonly year: IsoYear | null;
  readonly "year-range": PeriodRange<IsoYear>;
  /** A time of day alone (`14:30`, `14:30:15` at `second` granularity). */
  readonly time: IsoTime | null;
  /** Two times of day; with `overnight` the end may be earlier (it is the next day). */
  readonly "time-range": PeriodRange<IsoTime>;
}
/** The modes whose value gains a time with a time `granularity`, and that value. */
export interface DateTimeValueMap {
  readonly single: IsoDateTime | null;
  readonly range: PeriodRange<IsoDateTime>;
}
/** Every picker mode: the date modes (`single`, `multiple`, `range`, the period modes) and the time modes. */
export type DatePickerMode = keyof DatePickerValueMap;
/** The modes that pick a date and a time with a time granularity. */
export type DateTimeMode = keyof DateTimeValueMap;
/** The modes with no date: a time or a time range. */
export declare const TIME_MODES: readonly ["time", "time-range"];
/** A mode with no date: `time` or `time-range`. */
export type TimeMode = (typeof TIME_MODES)[number];
/** How fine the value is: `day` (a date) or a time precision (`hour`, `minute`, `second`). */
export type DatePickerGranularity = TimeGranularity;
/** A mode's value at a granularity: `single` and `range` become date-times with a time granularity. */
export type DatePickerValue<M extends DatePickerMode, G extends DatePickerGranularity = "day"> = G extends "day" ? DatePickerValueMap[M] : M extends DateTimeMode ? DateTimeValueMap[M] : DatePickerValueMap[M];
/** Any mode's value (what the mode-erased parts and hidden inputs read). */
export type DatePickerAnyValue = DatePickerValueMap[DatePickerMode] | DateTimeValueMap[DateTimeMode];
/** Every date mode, in the order the gallery's mode switcher lists them (the time modes are `TIME_MODES`). */
export declare const DATE_PICKER_MODES: readonly ["single", "multiple", "range", "week", "week-range", "month", "month-range", "quarter", "quarter-range", "year", "year-range"];
/** True for `time` and `time-range`. */
export declare const isTimeMode: (mode: DatePickerMode) => mode is TimeMode;
/** Where a change came from: the segments (`typed`), the calendar, the time panel (`time`), a preset, the text field or a paste (`parsed`), a clear, a display-zone switch re-emitting a `zoned` value (`zone`), or the compare switch re-emitting the value with its new compare range (`compare`). */
export type DatePickerChangeSource = "typed" | "calendar" | "time" | "preset" | "parsed" | "clear" | "zone" | "compare";
/** Where today sits among several visible months (see `DatePickerBaseOptions.anchorMonth`). */
export declare const ANCHOR_MONTHS: readonly ["first", "last"];
/** Which visible month opens on today: `first` or `last`. */
export type AnchorMonth = (typeof ANCHOR_MONTHS)[number];
/** What a preset pick does: `accept` commits and closes; `stay` loads it (commits without `confirm`) and keeps the surface open. */
export declare const PRESET_BEHAVIORS: readonly ["accept", "stay"];
/** What a preset pick does: `accept` or `stay` (see `PRESET_BEHAVIORS`). */
export type PresetBehavior = (typeof PRESET_BEHAVIORS)[number];
/** A range's fields: `split` (a start and an end field) or `one` (both ends in one field). */
export declare const DATE_PICKER_FIELDS: readonly ["one", "split"];
/** A range's fields: `one` or `split`. */
export type DatePickerFields = (typeof DATE_PICKER_FIELDS)[number];
/** What a date-time value is (see the file header): a zone-free wall time, a UTC instant, or an RFC 9557 zoned string. */
export declare const DATE_PICKER_VALUE_KINDS: readonly ["floating", "instant", "zoned"];
/** What a date-time value is: `floating`, `instant` or `zoned`. */
export type DatePickerValueKind = (typeof DATE_PICKER_VALUE_KINDS)[number];
/** The zone switch in the surface: none (`false`), a switch (`true`), or the zone shown and fixed (`"locked"`). */
export type ZonePickerMode = boolean | "locked";
/** How the field shows the display zone beside a time: its short name ("EST", "GMT+5:30"), its offset ("UTC-05:00"), or not at all. */
export declare const ZONE_DISPLAYS: readonly ["short", "offset", "none"];
/** How the field shows the display zone: `short`, `offset` or `none`. */
export type ZoneDisplay = (typeof ZONE_DISPLAYS)[number];
/** Which pass of a wall time a fall-back night repeats (a time that happens once has none). */
export type WallTimePass = Exclude<WallTimeOccurrence, "only">;
/** The pass each end's time is, when its wall time is repeated (a single value uses `start`). */
export interface OccurrenceSelection {
  readonly start?: WallTimePass;
  readonly end?: WallTimePass;
}
/** The frame a date-time value is read and written in: its kind, the display zone (undefined without one) and the DST rule. */
export interface ValueFrame {
  readonly kind: DatePickerValueKind;
  readonly zone: string | undefined;
  readonly disambiguation: Disambiguation;
}
/** No zone: floating wall times (the default). */
export declare const FLOATING_FRAME: ValueFrame;
/** The field kinds: locale-ordered segments (default) or free text with a parsed preview. */
export declare const DATE_PICKER_INPUTS: readonly ["segments", "text"];
/** The field kind: `segments` or `text`. */
export type DatePickerInput = (typeof DATE_PICKER_INPUTS)[number];
/** The second argument of `onChange`. */
export interface DatePickerChangeDetails {
  readonly source: DatePickerChangeSource;
  /** The preset's id when `source` is `preset` (a range preset's, or a time preset's: `now`, `noon`, `end-of-day`). */
  readonly preset?: string;
  /** Week modes: the ISO 8601 id of the picked week (`2026-W46`), or of a week range as an interval (`2026-W46/2026-W48`). */
  readonly isoWeek?: IsoWeekId;
  /** The rule a typed or parsed value breaks (`out-of-range`, `disabled`); the value is still committed and the field marked invalid. */
  readonly error?: DateRuleError;
  /** With `compare` on: the compare period of the value, in the value's own form (`{ start: "2026-06", end: "2026-08" }` beside a month range). */
  readonly compare?: DatePickerAnyValue;
}
/** Everything a picker takes besides its value; shared by `useDatePicker` and the styled `DatePicker`. */
export interface DatePickerBaseOptions {
  /** Controlled open state; leave undefined to let the picker open and close itself. */
  readonly open?: boolean;
  /**
   * Whether the picker starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the picker opens or closes, with the new open state. */
  readonly onOpenChange?: (open: boolean) => void;
  /**
   * Edit a draft and commit it with Apply (Cancel drops it); when false a pick commits.
   * @default false
   */
  readonly confirm?: boolean;
  /** Close when a pick completes the value; default true (multiple mode never closes on its own). */
  readonly closeOnSelect?: boolean;
  /** Earliest selectable day, inclusive. */
  readonly min?: IsoDate;
  /** Latest selectable day, inclusive. */
  readonly max?: IsoDate;
  /** Extra blocked days: `true` blocks, `{ reason }` blocks and says why (shown on the day, spoken, and in the field's error). */
  readonly isDateDisabled?: DateDisabledFn;
  /** Blocked days as data with reasons (`{ weekdays: [0, 6], reason: "Closed on weekends" }`, `{ dates }`, `{ ranges }`, `{ before }`, `{ after }`). */
  readonly rules?: readonly DateRule[];
  /** Block every day before today (the display zone's today). */
  readonly disablePast?: boolean;
  /** Block every day after today. */
  readonly disableFuture?: boolean;
  /** Async day data per visible month: labels under the days (prices), tones, blocked days with reasons. */
  readonly dayData?: DayDataLoader;
  /** Changing it drops the day data cache and ignores responses still in flight. */
  readonly dayDataKey?: string;
  /** BCP 47 tag; default the browser's. Drives labels, the field order and the week start. */
  readonly locale?: string;
  /** Override the locale's first day of the week. */
  readonly weekStartsOn?: Weekday;
  /**
   * The calendar the day and week modes are drawn in:
   * `persian`, `islamic-umalqura`, `buddhist`, `japanese`, `hebrew` or
   * `gregory`; default the locale's `-u-ca-` extension, else Gregorian. The
   * value stays an ISO Gregorian date; the grid, its labels and the displayed
   * value are in the calendar, and the typed field keeps Gregorian numbers.
   */
  readonly calendar?: CalendarId;
  /** A week-number column in the day calendar: `true` / `"iso"` (ISO 8601 weeks) or `"locale"` (the locale's week-of-year). */
  readonly weekNumbers?: boolean | WeekNumbering;
  /** Show no month wholly past `max` (the sheet's month scroller sets it, so it never runs past the last allowed month). */
  readonly trimMonthsToMax?: boolean;
  /** "Today" for highlighting, presets and the default month; default the host clock. */
  readonly today?: IsoDate;
  /**
   * Months shown side by side in the day calendar.
   * @default 1
   */
  readonly numberOfMonths?: number;
  /**
   * With several months, which one opens on today (or on a preset that fits one
   * month) when nothing is picked: `last` (default) puts the past before it, as
   * an analytics range wants; `first` puts the future after it, as the bottom
   * sheet's vertical month scroller does.
   */
  readonly anchorMonth?: AnchorMonth;
  /** Page the day calendar by one month (`single`) or by every visible month (`page`). */
  readonly pageBehavior?: PageBehavior;
  /** The neighbouring months' days in the day calendar: `selectable`, `visible` (drawn, not pickable) or `hidden`. */
  readonly outsideDays?: OutsideDays;
  /** Always draw six week rows so the surface never changes height; `false` drops rows outside the month. */
  readonly fixedWeeks?: boolean;
  /** Range mode: the shortest allowed range, in `lengthUnit` (days count both ends); `time-range`: minutes. */
  readonly minLength?: number;
  /** Range mode: the longest allowed range, in `lengthUnit`; `time-range`: minutes. */
  readonly maxLength?: number;
  /**
   * Range mode: count the range in `days` or `nights` (a 3-night stay spans 4 days; at least one night).
   * @default "days"
   */
  readonly lengthUnit?: LengthUnit;
  /** Range modes: a value may keep one end (`{ start, end: null }`, "from 1 Jan"); default false. */
  readonly openEnded?: boolean;
  /** Range mode: a range may run across disabled days (both ends must be open); default false. */
  readonly allowsNonContiguousRanges?: boolean;
  /** Range modes: `split` (two fields, default for segments) or `one` (one field, default for `input="text"`). */
  readonly fields?: DatePickerFields;
  /** Multiple mode: the most days that may be picked. */
  readonly maxSelected?: number;
  /** Named ranges offered beside the calendar, in every date mode (`presetsForMode(mode)` gives the defaults); see the file header. */
  readonly presets?: readonly RangePreset[];
  /** What a preset pick does; default `accept` (pick and close), `stay` with `confirm`. */
  readonly presetBehavior?: PresetBehavior;
  /**
   * `{ start, end }` modes: report a preset pick as `{ preset, start, end }` and re-resolve such a value against today.
   * @default false
   */
  readonly rollingPresets?: boolean;
  /** Offer a compare period of this kind (`DatePicker.Compare`); the user can switch it off or to the other kind. */
  readonly compare?: CompareKind;
  /** Whether the compare period is on (controlled). */
  readonly compareEnabled?: boolean;
  /** Whether the compare period starts on; default false. */
  readonly defaultCompareEnabled?: boolean;
  /** Called when the compare period is switched on or off or to the other kind, with whether it is on and its kind. */
  readonly onCompareChange?: (enabled: boolean, kind: CompareKind) => void;
  /** Every calendar label and announcement; default the Intl formatter. */
  readonly formatter?: CalendarFormatter;
  /**
   * Whether the picker is disabled.
   * @default false
   */
  readonly disabled?: boolean;
  /**
   * Whether the value is shown but cannot be changed.
   * @default false
   */
  readonly readOnly?: boolean;
  /**
   * The field: `segments` (default) or `text` (formats plus natural language, previewed before Enter or blur commits).
   * `text` works for a single date-time too ("15 dec 3:30 pm", "tomorrow at 9", the locale's own 12- or 24-hour time);
   * a range or the time modes with a time keep the segments.
   */
  readonly input?: DatePickerInput;
  /**
   * With `input="text"`, read natural language ("next fri", "last 30 days") as well as formats. The segment field's paste never does.
   * @default true
   */
  readonly naturalLanguage?: boolean;
  /** The grammar's words; the styled picker passes the `pickers` catalog's (English `PARSE_WORDS` otherwise). */
  readonly words?: ParseWords;
  /** The quarter template for the text field (`Q{quarter} {year}`); the styled picker passes the catalog's. */
  readonly quarterLabel?: string;
  /** `day` (default) or a time precision: `single` and `range` then pick a date-time; the time modes default to `minute`. */
  readonly granularity?: DatePickerGranularity;
  /** Force a 12- or 24-hour clock; default the locale's. */
  readonly hourCycle?: HourCycle;
  /** Minutes between times: the list's interval (default 30) and the minute column's step (default 1). */
  readonly minuteStep?: number;
  /** Seconds between second-column values at `second` granularity; default 1. */
  readonly secondStep?: number;
  /** How the surface offers times: a `list` (default) or `columns` (default at `second` granularity). */
  readonly timePanel?: TimePanelView;
  /** The earliest time that may be picked: one time for every date, or per date (null while no date is picked). */
  readonly minTime?: TimeBound;
  /** The latest time that may be picked (see `minTime`). */
  readonly maxTime?: TimeBound;
  /** Times that are taken or closed on a date (null in the time modes or before a date is picked). */
  readonly isTimeDisabled?: (time: IsoTime, date: IsoDate | null) => boolean;
  /** Named times in the panel (`DEFAULT_TIME_PRESETS`: Now, Noon, End of day). */
  readonly timePresets?: readonly TimePreset[];
  /** The current wall time for "Now"; default the host clock. */
  readonly now?: IsoTime;
  /**
   * `time-range` mode: an end before the start runs past midnight (a 22:00–06:00 shift); when false the end may not come first.
   * @default false
   */
  readonly overnight?: boolean;
  /** The display zone (IANA id or fixed offset like `UTC+05:30`), controlled; see the file header. Setting any zone option makes `valueKind` default to `instant`. */
  readonly timeZone?: string;
  /** The display zone when uncontrolled; default the host's zone (when another zone option asks for one). */
  readonly defaultTimeZone?: string;
  /** Called when the display zone is switched, with the new zone. */
  readonly onTimeZoneChange?: (zone: string) => void;
  /** A zone switch in the surface (`DatePicker.ZoneSelect`): `true` to switch, `"locked"` to show the zone fixed; default false. */
  readonly zonePicker?: ZonePickerMode;
  /** What a date-time value is: `floating`, `instant` (default with a zone) or `zoned` (RFC 9557). */
  readonly valueKind?: DatePickerValueKind;
  /** How a wall time a DST change skips or repeats becomes an instant (Temporal's; default `compatible`). `reject` commits the typed time with `details.error` and a null value. */
  readonly disambiguation?: Disambiguation;
  /** A second zone to show the picked time in ("9:00 AM New York = 7:30 PM Kolkata"). */
  readonly secondaryTimeZone?: string;
  /** How the field shows the zone beside a date-time or time: `short` (default), `offset` or `none`. */
  readonly zoneDisplay?: ZoneDisplay;
  /** The zones the zone switch offers (IANA ids or fixed offsets); default every zone the engine knows. */
  readonly timeZones?: readonly string[];
}
/** A time rule's value: one time for every date, or a function of the date (null when there is none yet). */
export type TimeBound = IsoTime | ((date: IsoDate | null) => IsoTime | undefined);
/** A picker's options: its mode, its granularity, its typed value and `onChange`, and the shared options. */
export interface DatePickerOptions<M extends DatePickerMode, G extends DatePickerGranularity = "day"> extends DatePickerBaseOptions {
  readonly mode: M;
  readonly granularity?: G;
  /** Controlled value; `null` (or an empty range or list) is "nothing picked". Leave undefined for an uncontrolled picker. */
  readonly value?: DatePickerValue<M, G>;
  /** The value at first when uncontrolled. */
  readonly defaultValue?: DatePickerValue<M, G>;
  /** Called on every committed change, with the new value and where it came from. */
  readonly onChange?: (value: DatePickerValue<M, G>, details: DatePickerChangeDetails) => void;
}
/** A time granularity (anything finer than a day). */
export type DatePickerTimeGranularity = Exclude<DatePickerGranularity, "day">;
/** One variant of `AnyDatePickerOptions`; `single` may leave `mode` out. */
type ModeVariant<M extends DatePickerMode, G extends DatePickerGranularity> = Omit<DatePickerOptions<M, G>, "mode"> & (M extends "single" ? {
  readonly mode?: M;
} : {
  readonly mode: M;
});
/** Options for any mode and granularity, discriminated by `mode` and `granularity` (what the styled root and `useDatePicker` take). */
export type AnyDatePickerOptions = { readonly [M in Exclude<DatePickerMode, TimeMode>]: ModeVariant<M, "day">; }[Exclude<DatePickerMode, TimeMode>] | (ModeVariant<"single", DatePickerTimeGranularity> & {
  readonly granularity: DatePickerTimeGranularity;
}) | (ModeVariant<"range", DatePickerTimeGranularity> & {
  readonly granularity: DatePickerTimeGranularity;
}) | { readonly [M in TimeMode]: ModeVariant<M, DatePickerGranularity>; }[TimeMode];
/** A time value, or a range of them, as the picker holds it beside the date. */
export type TimeSelection = IsoTime | null | PeriodRange<IsoTime>;
/** A value held as its two halves: the calendar's date value and the time (null in the date-only modes), wall times in the display zone. */
export interface PickerParts {
  readonly date: CalendarValue;
  readonly time: TimeSelection;
  /** With a zone: the pass of each end's time when a fall-back night repeats it (picked from a time list, or read from an instant). */
  readonly occurrence?: OccurrenceSelection;
  /** A rolling value's preset id (`rollingPresets`): the date half is re-resolved from it against today. */
  readonly preset?: string;
}
/** A time selection as one time (null for a range). */
export declare const asTime: (t: TimeSelection) => IsoTime | null;
/** A time selection as a range (empty for one time). */
export declare const asTimeRange: (t: TimeSelection) => PeriodRange<IsoTime>;
/** A wall date and time in a zone, and the pass of a repeated time. */
interface ZonedWall {
  readonly date: IsoDate | null;
  readonly time: IsoTime | null;
  readonly pass?: WallTimePass;
}
/** An instant as the wall date and time in `zone` (seconds only at `second` precision), with its pass when the wall time repeats. */
export declare function wallPartsAt(epochMs: number, zone: string, withSeconds: boolean): ZonedWall;
/**
 * A wall date and time in `zone` as epoch milliseconds through the one
 * conversion (`core/zone.ts`): the time list's `pass` wins, else
 * `disambiguation`. Under `reject` a skipped or repeated time gives its code
 * instead; null while either half is missing.
 */
export declare function wallToEpoch(date: IsoDate | null, time: IsoTime | null, zone: string, disambiguation: Disambiguation, pass?: WallTimePass): number | ZoneDisambiguationCode | null;
/**
 * A picker's typed value props seen in the calendar's terms: the one place the
 * mode's value type is known. Everything past it is written once for every mode.
 */
export interface DatePickerBinding {
  readonly mode: DatePickerMode;
  /** True when the value carries a time (a time granularity on `single` / `range`, or a time mode). */
  readonly timed: boolean;
  /** The controlled value as parts; undefined when uncontrolled. */
  readonly controlled: PickerParts | undefined;
  readonly initial: PickerParts;
  readonly empty: PickerParts;
  /** Reports committed parts through the typed `onChange`. */
  readonly emit: (next: PickerParts, details: DatePickerChangeDetails) => void;
  /** The public value of some parts (hidden inputs, display). */
  readonly publicValue: (parts: PickerParts) => DatePickerAnyValue;
  /** Converts a public value given to a typed callback (a footer's `pick`) into parts. */
  readonly fromPublic: (value: DatePickerAnyValue) => PickerParts;
  /** The frame date-time values are read and written in (`FLOATING_FRAME` unless a zone is set). */
  readonly frame: ValueFrame;
  /** Reports parts as they read in another display zone (a `zoned` value re-emitted after a zone switch). */
  readonly emitIn: (zone: string, next: PickerParts, details: DatePickerChangeDetails) => void;
}
/** Binds a mode's typed props at day granularity (and the time modes) (see {@link DatePickerBinding}). */
export declare function bindDatePicker<M extends DatePickerMode>(mode: M, props: Pick<DatePickerOptions<M>, "value" | "defaultValue" | "onChange">): DatePickerBinding;
/** Binds `single` or `range` at a time granularity: the value is a date-time (floating, instant or zoned per `frame`), or a range of them. */
export declare function bindDateTimePicker<M extends DateTimeMode>(mode: M, props: {
  readonly value?: DateTimeValueMap[M];
  readonly defaultValue?: DateTimeValueMap[M];
  readonly onChange?: (value: DateTimeValueMap[M], details: DatePickerChangeDetails) => void;
}, frame?: ValueFrame, withSeconds?: boolean): DatePickerBinding;
/** Binds whichever mode and granularity the options are (the switch narrows each case to its own value type); `frame` is the value frame of a date-time (see `useDisplayZone`). */
export declare function bindAnyDatePicker(props: AnyDatePickerOptions, frame?: ValueFrame): DatePickerBinding;
/** The calendar mode behind a picker mode (the time modes have no calendar; their shapes are single and range). */
export declare const calendarModeOf: (mode: DatePickerMode) => CalendarMode;
/** True when a value may be committed: a day, a complete range, or any list. */
export declare function isCompleteValue(value: CalendarValue): boolean;
/** The ISO week id of a week mode's value, or the interval of a week range's first and last weeks. */
export declare function weekIdOf(value: CalendarValue, weekStart: Weekday): IsoWeekId | undefined;
/** Which end of a range a time panel edits; undefined for a single value. */
export type TimeEnd = "start" | "end";
/** What one time panel needs: its value, the date it is for, its rules and where its picks go. */
export interface TimePanelBinding {
  readonly value: IsoTime | null;
  /** The day the panel is for (null in the time modes or before a day is picked). */
  readonly date: IsoDate | null;
  readonly min: IsoTime | undefined;
  readonly max: IsoTime | undefined;
  readonly isTimeDisabled: ((time: IsoTime) => boolean) | undefined;
  readonly onChange: (time: IsoTime, details: TimePanelChangeDetails) => void;
  /** The zone whose real wall times the panel lists on its date (an `instant` or `zoned` value's display zone); undefined for floating times. */
  readonly timeZone: string | undefined;
  /** Which pass of a repeated wall time the panel's value is. */
  readonly occurrence: WallTimePass | undefined;
}
/** What `useDatePicker` returns: the picker's state and the handlers its parts call. */
export interface DatePickerState {
  /** The picker's mode. */
  readonly mode: DatePickerMode;
  /** What one pick stands for: day, week, month, quarter or year (`day` in the time modes). */
  readonly unit: PeriodUnit;
  /** True for `range`, every `-range` mode and `time-range`. */
  readonly isRange: boolean;
  /** The time precision when the value carries a time (`hour`, `minute`, `second`), else null. */
  readonly precision: TimeUnit | null;
  /** False in the time modes (no calendar, no date field). */
  readonly hasDate: boolean;
  /** The committed value's date half in calendar terms (see the file header). */
  readonly value: CalendarValue;
  /** The committed value's time half (null in the date-only modes). */
  readonly time: TimeSelection;
  /** The committed value as the mode's public value. */
  readonly publicValue: DatePickerAnyValue;
  /** What the calendar shows while open: the value, or the uncommitted draft with `confirm` (or a half-made value). */
  readonly draft: CalendarValue;
  /** The draft's time half. */
  readonly draftTime: TimeSelection;
  /** Whether the surface is open. */
  readonly open: boolean;
  /** Opens or closes the surface (reported through `onOpenChange`). */
  readonly setOpen: (open: boolean) => void;
  /** Whether picks edit a draft that Apply commits. */
  readonly confirm: boolean;
  /** The first day of the week (`weekStartsOn`, else the locale's). */
  readonly weekStart: Weekday;
  /** The day treated as today. */
  readonly today: IsoDate;
  /** Commits a date value (calendar terms), keeping the draft's time, and reports it with `details`. */
  readonly commit: (next: CalendarValue, details: DatePickerChangeDetails) => void;
  /** Commits both halves and reports them with `details`. */
  readonly commitParts: (next: PickerParts, details: DatePickerChangeDetails) => void;
  /** Commits a public value from a typed callback (a footer's `pick`) and closes. */
  readonly pick: (value: DatePickerAnyValue) => void;
  /** Clears the committed value (source `clear`). */
  readonly clear: () => void;
  /** Clears the draft (with `confirm`), else the value. */
  readonly clearDraft: () => void;
  /** True when the draft is complete and inside the length bounds. */
  readonly canApply: boolean;
  /** Commits the draft and closes. */
  readonly apply: () => void;
  /** Drops the draft and closes. */
  readonly cancel: () => void;
  /** The draft range is shorter than `minLength` (in `lengthUnit`). */
  readonly tooShort: boolean;
  /** The shortest range in `lengthUnit` (a nights picker needs at least one night). */
  readonly minLength: number | undefined;
  /** What range lengths count: `days` or `nights`. */
  readonly lengthUnit: LengthUnit;
  /** True when a range may keep one end (`openEnded` on a date range mode). */
  readonly openEnded: boolean;
  /** Opens one end of the draft (with `confirm`) or the value: "No start" keeps only the end, "No end" only the start. */
  readonly openRangeEnd: (end: RangeEnd) => void;
  /** The range fields: one or a start and an end. */
  readonly fields: DatePickerFields;
  /** The first visible month of the calendar. */
  readonly month: IsoDate;
  /** Shows the month holding `month` first in the calendar. */
  readonly setMonth: (month: IsoDate) => void;
  /** The presets (none in the time modes) and the one the draft matches (or names, when rolling). */
  readonly presets: readonly RangePreset[];
  /** The preset the draft matches (or names, when rolling), or null. */
  readonly activePreset: RangePreset | null;
  /** Picks a preset by `presetBehavior`: `accept` commits and closes; `stay` loads it into the draft (commits it without `confirm`). */
  readonly pickPreset: (preset: RangePreset) => void;
  /** What a preset pick does: `accept` or `stay`. */
  readonly presetBehavior: PresetBehavior;
  /** The compare period (`compare`): whether it is offered and on, its kind, and its days for the value and the draft. */
  readonly compare: CompareState;
  /** Commits a preset and closes. */
  readonly applyPreset: (preset: RangePreset) => void;
  /** Commits so far; an announcer speaks after the first. */
  readonly commits: number;
  /** The calendar's options, for `useCalendar` / `Calendar.Root` in the surface. */
  readonly calendar: CalendarOptions;
  /** The caller's BCP 47 locale (undefined: the browser's); the typed field formats with it. */
  readonly locale: string | undefined;
  /** The calendar system the day calendar is drawn in (Gregorian in the month, quarter, year and time modes). */
  readonly calendarSystem: CalendarSystem;
  /** `locale` with that calendar pinned: what the displayed value is formatted with (the typed field keeps `locale`). */
  readonly calendarLocale: string | undefined;
  /** Earliest selectable day, inclusive. */
  readonly min: IsoDate | undefined;
  /** Latest selectable day, inclusive. */
  readonly max: IsoDate | undefined;
  /** Every rule but `min` / `max` as one boolean check (undefined when there are none), for a field's invalid state. */
  readonly isDateDisabled: ((iso: IsoDate) => boolean) | undefined;
  /** A day's first block under every rule (core/rules.ts), or null. */
  readonly blockOf: (iso: IsoDate) => DateBlock | null;
  /** The first blocked day of a value (a day, each listed day, a range's ends) and why, or null. */
  readonly selectionBlock: (value: CalendarValue) => DateBlock | null;
  /** Why the committed value is `disabled` (its first blocked day's block), or null. */
  readonly valueBlock: DateBlock | null;
  /** The day data, loaded per visible month (off without `dayData`). */
  readonly dayData: DayDataState;
  /** Whether the picker is disabled. */
  readonly disabled: boolean;
  /** Whether the value is shown but cannot be changed. */
  readonly readOnly: boolean;
  /** The field kind (see `DatePickerBaseOptions.input`); `segments` for a range or the time modes when the value carries a time. */
  readonly input: DatePickerInput;
  /** Whether the text field reads natural language as well as formats. */
  readonly naturalLanguage: boolean;
  /** What the text field fits a parse to: one, many or a range, of days or periods. */
  readonly target: ParseTarget;
  /** The rule the committed value breaks, if any (the field turns invalid). */
  readonly valueError: DateRuleError | undefined;
  /** True when `valueError` comes from the time half (the message names times). */
  readonly timeErrorOnly: boolean;
  /** The committed value as text the parser reads back (the text field shows it). */
  readonly text: string;
  /** A value (calendar terms) as that text. */
  readonly formatText: (value: CalendarValue) => string;
  /** Reads `text` for this picker (natural language per `naturalLanguage`, or as given). Pure; commits nothing. */
  readonly parse: (text: string, options?: {
    readonly naturalLanguage?: boolean;
  }) => ParseOutcome;
  /** Commits a successful parse with source `parsed` (and its rule error, if any). */
  readonly commitParsed: (outcome: Extract<ParseOutcome, {
    ok: true;
  }>) => void;
  /** Commits a value from the segments with source `typed` (and its rule error, if any). */
  readonly commitTyped: (next: CalendarValue) => void;
  /** Commits both halves from date-time or time segments with source `typed` (and its rule error, if any). */
  readonly commitTypedParts: (next: PickerParts) => void;
  /** A split text field's end (`fields="split"` with `input="text"`): its committed text. */
  readonly endText: (end: RangeEnd) => string;
  /** Reads one end's text: a single day, or one period. */
  readonly parseEnd: (text: string) => ParseOutcome;
  /** Commits one end from its text field (null clears it) with source `parsed`; a start after the end drops the end. */
  readonly commitParsedEnd: (end: RangeEnd, outcome: Extract<ParseOutcome, {
    ok: true;
  }> | null) => void;
  /** Reads pasted text (formats only) and commits it with source `parsed`; false when it is not a value for this picker. */
  readonly pasteText: (text: string) => boolean;
  /** The + and − keys: moves the value one day or one period (both ends of a range), from today when empty. */
  readonly step: (delta: number) => void;
  /** The T key: today, or today's week, month, quarter or year. */
  readonly selectToday: () => void;
  /** The time panel's look: a list or columns. */
  readonly timePanel: TimePanelView;
  /** The forced 12- or 24-hour clock, or undefined for the locale's. */
  readonly hourCycle: HourCycle | undefined;
  /** Minutes between times, or undefined for the panel's defaults. */
  readonly minuteStep: number | undefined;
  /** Seconds between second-column values, or undefined for the panel's default. */
  readonly secondStep: number | undefined;
  /** The named times the time panel offers. */
  readonly timePresets: readonly TimePreset[];
  /** The current wall time for "Now", or undefined for the host clock. */
  readonly now: IsoTime | undefined;
  /** One time panel's value, date, rules and pick handler (`end` for a range's start or end). */
  readonly timePanelFor: (end?: TimeEnd) => TimePanelBinding;
  /** Picks a time from a panel: a list pick or a preset completes a value and closes (a column pick never closes: more columns may follow). */
  readonly pickTime: (end: TimeEnd | undefined, time: IsoTime, details: TimePanelChangeDetails) => void;
  /** The display zone (normalized: a fixed offset is `+05:30`); undefined without a zone. */
  readonly timeZone: string | undefined;
  /** Switches the display zone: an `instant` / `zoned` value keeps its instant, a `floating` one its wall time (see the file header). */
  readonly setTimeZone: (zone: string) => void;
  /** The zone switch in the surface: none (`false`), a switch (`true`) or the zone shown fixed (`"locked"`). */
  readonly zonePicker: ZonePickerMode;
  /** What the date-time value is (`floating` in the date-only and time modes). */
  readonly valueKind: DatePickerValueKind;
  /** A second zone the picked time is also shown in, if any. */
  readonly secondaryTimeZone: string | undefined;
  /** How the field shows the zone beside a time: `short`, `offset` or `none`. */
  readonly zoneDisplay: ZoneDisplay;
  /** The zones the switch offers (undefined: all). */
  readonly timeZones: readonly string[] | undefined;
  /** The instants of the committed value's ends in the display zone (a single value uses `start`); null where an end is missing or there is no zone. */
  readonly instants: {
    readonly start: number | null;
    readonly end: number | null;
  };
  /** The same for the draft (the surface's second-zone hint). */
  readonly draftInstants: {
    readonly start: number | null;
    readonly end: number | null;
  };
}
/** The compare period's state (see `DatePickerState.compare`). */
export interface CompareState {
  /** A `compare` kind was given and the mode has a span to compare (not `multiple`, not with a time). */
  readonly available: boolean;
  /** Whether the compare period is on. */
  readonly enabled: boolean;
  /** The kind of compare period (the previous period, or the same period a year earlier). */
  readonly kind: CompareKind;
  /** Switches the compare period on or off (reported through `onCompareChange`). */
  readonly setEnabled: (enabled: boolean) => void;
  /** Switches the compare period's kind (reported through `onCompareChange`). */
  readonly setKind: (kind: CompareKind) => void;
  /** The compare days of the committed value (null when off or incomplete). */
  readonly range: DateRange | null;
  /** The compare days of the draft (what the surface shows). */
  readonly draftRange: DateRange | null;
}
/** The display zone's state: controlled `timeZone` or its own, and whether any zone option asked for one. */
export interface DisplayZoneState {
  /** The display zone, or undefined when no zone option asked for one. */
  readonly zone: string | undefined;
  /** Switches the display zone (reported through `onTimeZoneChange`). */
  readonly setZone: (zone: string) => void;
  /** The frame values are read and written in: their kind, the display zone and the DST rule. */
  readonly frame: ValueFrame;
}
/**
 * The display zone and value frame from a picker's zone options: a zone is
 * set by `timeZone`, `defaultTimeZone`, a `zonePicker`, or a zone-bound
 * `valueKind` (then the host's zone); `valueKind` defaults to `instant` with a
 * zone and `floating` without. Zones are normalized (`UTC+05:30` → `+05:30`).
 */
export declare function useDisplayZone(options: Pick<DatePickerBaseOptions, "timeZone" | "defaultTimeZone" | "onTimeZoneChange" | "zonePicker" | "valueKind" | "disambiguation">): DisplayZoneState;
/** The headless picker for a binding (the mode-erased core both `useDatePicker` and the styled root call). */
export declare function useDatePickerBinding(binding: DatePickerBinding, options: DatePickerBaseOptions): DatePickerState;
/**
 * Parts holding wall times in `from` moved to `to`, keeping each complete
 * end's instant (an end missing its day or time stays as it is: it has no
 * instant yet). The one rule a display-zone switch follows.
 */
export declare function rezoneParts(parts: PickerParts, from: string, to: string, frame: ValueFrame, withSeconds: boolean): PickerParts;
/** The headless date picker for one mode and granularity (see file header). */
export declare function useDatePicker<M extends DatePickerMode>(options: DatePickerOptions<M>): DatePickerState;
export declare function useDatePicker<M extends DateTimeMode, G extends DatePickerTimeGranularity>(options: DatePickerOptions<M, G> & {
  readonly granularity: G;
}): DatePickerState;
/** The display zone, the binding and the picker in one call (what `useDatePicker` and the styled root run). */
export declare function useAnyDatePicker(options: AnyDatePickerOptions): DatePickerState;
//#endregion
export {};