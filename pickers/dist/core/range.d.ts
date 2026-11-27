import { IsoDate, Weekday } from "./date.js";
//#region src/core/range.d.ts
/** An inclusive range; `end` is null while the user is between the two clicks. */
export interface DateRange {
  readonly start: IsoDate | null;
  readonly end: IsoDate | null;
}
/** A range with neither end picked, the value of an empty range picker. */
export declare const EMPTY_RANGE: DateRange;
/**
 * The range after clicking `iso`. First click (or a click after a complete
 * range) starts a new one; the second click ends it, swapping when it lands
 * before the start, so the user can pick the two days in either order.
 */
export declare function rangeClick(range: DateRange, iso: IsoDate): DateRange;
/** The range to draw while the pointer hovers `hover` between the two clicks. */
export declare function previewRange(range: DateRange, hover: IsoDate | null): DateRange;
/** True when `iso` lies within a complete range (ends included). */
export declare function inRange(range: DateRange, iso: IsoDate): boolean;
/** Days in a complete range, ends included; 0 when incomplete. */
export declare function rangeLength(range: DateRange): number;
/** True when any day of the range is disabled, so a range cannot span a blocked day. */
export declare function rangeCrossesDisabled(range: DateRange, isDisabled: (iso: IsoDate) => boolean): boolean;
/** What a preset computes from: today and the locale's week start. */
export interface PresetContext {
  readonly today: IsoDate;
  readonly weekStart: Weekday;
}
/** A named range a picker offers as a one-click shortcut. */
export interface RangePreset {
  readonly id: string;
  readonly label: string;
  readonly resolve: (ctx: PresetContext) => DateRange;
  /** `false` keeps this preset fixed even when the picker reports rolling values (`rollingPresets`): a named campaign, not a "last N days". */
  readonly rolling?: boolean;
}
/** The usual analytics presets. Pass your own list to the picker to change or translate them. */
export declare const DEFAULT_RANGE_PRESETS: readonly RangePreset[];
/** The preset whose range equals `range` today, so the list can mark it; null when none does. */
export declare function matchPreset(range: DateRange, presets: readonly RangePreset[], ctx: PresetContext): RangePreset | null;
/**
 * `Intl.DateTimeFormat#formatRange` with plain spaces: engines disagree on the spaces around the range dash (ICU 78 in
 * Node writes thin spaces, U+2009, where Chrome writes plain ones), so the same range would read differently on a server
 * and in a browser, and a server-rendered page would not hydrate. Thin and narrow no-break spaces become plain ones.
 */
export declare function formatDateRange(format: Intl.DateTimeFormat, start: Date | number, end: Date | number): string;
/** "15 – 21 Oct 2026" with Intl's range formatter (shares the common parts). */
export declare function formatRange(range: DateRange, locale?: string, options?: Intl.DateTimeFormatOptions): string;
/** Days the second click may not land on, given the first click and the length bounds. */
export declare function lengthBlocked(draft: DateRange, iso: IsoDate, minDays?: number, maxDays?: number): boolean;
/** Single-day presets: today, yesterday, tomorrow, a week from today. */
export declare const DAY_PRESETS: readonly RangePreset[];
/** Week presets (the locale's week): this, last and next week. */
export declare const WEEK_PRESETS: readonly RangePreset[];
/** Week-range presets: the last 4 and 12 whole weeks up to this one. */
export declare const WEEK_RANGE_PRESETS: readonly RangePreset[];
/** Month presets: this, last and next month. */
export declare const MONTH_PRESETS: readonly RangePreset[];
/** Month-range presets: the last 3, 6 and 12 whole months up to this one, and the year so far. */
export declare const MONTH_RANGE_PRESETS: readonly RangePreset[];
/** Quarter presets: this, last and next quarter. */
export declare const QUARTER_PRESETS: readonly RangePreset[];
/** Quarter-range presets: the last 4 quarters up to this one, and this year's quarters. */
export declare const QUARTER_RANGE_PRESETS: readonly RangePreset[];
/** Year presets: this, last and next year. */
export declare const YEAR_PRESETS: readonly RangePreset[];
/** Year-range presets: the last 3 and 5 years up to this one. */
export declare const YEAR_RANGE_PRESETS: readonly RangePreset[];
/** The date modes a preset list is chosen for (`useDatePicker`'s modes but the time ones). */
export type PresetMode = "single" | "multiple" | "range" | "week" | "week-range" | "month" | "month-range" | "quarter" | "quarter-range" | "year" | "year-range";
/** The default preset list per mode: pass `presets={presetsForMode(mode)}`, or your own list, to a picker. */
export declare const PRESETS_BY_MODE: Readonly<Record<PresetMode, readonly RangePreset[]>>;
/** The default presets for a mode. */
export declare const presetsForMode: (mode: PresetMode) => readonly RangePreset[];
/**
 * A range picked from a preset that stays relative to today: `{ preset:
 * "last-7", start, end }`. `start` / `end` are what it meant when it was
 * stored; a picker given it back re-resolves the preset against its own today
 * (`resolveRolling`), so "last 7 days" saved on Monday still means the last
 * seven days on Friday. An id the picker's presets do not know keeps the stored
 * ends. It is a `PeriodRange` with one more key, so code that reads `start` /
 * `end` keeps working.
 */
export interface RollingRange<T extends string = IsoDate> {
  readonly preset: string;
  readonly start: T | null;
  readonly end: T | null;
}
/** True when a value is a rolling range (any `{ start, end }` that names a preset). */
export declare function isRolling(value: unknown): value is RollingRange<string>;
/** The preset id a value names, if it is a rolling range. */
export declare const rollingPresetId: (value: unknown) => string | undefined;
/** A rolling range's days today: its preset resolved against `ctx`, or its stored ends when no preset in the list has its id. */
export declare function resolveRolling(value: RollingRange, presets: readonly RangePreset[], ctx: PresetContext): DateRange;
/** A preset picked today, as a rolling day range. */
export declare function rollingRange(preset: RangePreset, ctx: PresetContext): RollingRange;
/** What a range is compared against: the same length right before it, or the same dates a year earlier. */
export declare const COMPARE_KINDS: readonly ["previous-period", "previous-year"];
/** One of `COMPARE_KINDS`: the previous period of the same length, or the same dates a year earlier. */
export type CompareKind = (typeof COMPARE_KINDS)[number];
/** The unit a range counts in for `previousPeriod`: days, or whole weeks, months, quarters or years. */
export type CompareUnit = "day" | "week" | "month" | "quarter" | "year";
/**
 * The range right before `range` with the same length ("compare to previous
 * period"). In days (the default; weeks are whole days too): Nov 1–30 → Oct
 * 2–31, as analytics tools count it. In months, quarters or years the range
 * covers whole months and moves by as many: Sep–Nov → Jun–Aug, Q4 → Q3. Empty
 * for an incomplete or open-ended range.
 */
export declare function previousPeriod(range: DateRange, unit?: CompareUnit): DateRange;
/**
 * The same range a year earlier ("compare to previous year"): the same dates
 * (29 Feb falls back to 28 Feb); whole months, quarters and years stay whole
 * (Feb 2024 → Feb 2023, ending on the 28th); a week range moves back 52 weeks so
 * it starts on the same weekday. Empty for an incomplete or open-ended range.
 */
export declare function previousYear(range: DateRange, unit?: CompareUnit): DateRange;
/** The compare range of `range` for `kind`, counted in `unit` (see `previousPeriod` / `previousYear`). */
export declare function compareRange(range: DateRange, kind: CompareKind, unit?: CompareUnit): DateRange;
/** What a range's length counts: days (both ends, a weekend is 2) or nights (a stay from Fri to Sun is 2). */
export declare const LENGTH_UNITS: readonly ["days", "nights"];
/** One of `LENGTH_UNITS`: whether a range's length counts days or nights. */
export type LengthUnit = (typeof LENGTH_UNITS)[number];
/** A complete range's length in `unit`: days counts both ends, nights one fewer; 0 when incomplete. */
export declare function rangeLengthIn(range: DateRange, unit: LengthUnit): number;
/** A length bound in `unit` as the inclusive day count `lengthBlocked` reads (n nights span n + 1 days). */
export declare const lengthInDays: (length: number | undefined, unit: LengthUnit) => number | undefined;
/** True when a range has exactly one end ("from 1 Jan", "until 31 Mar"): an `openEnded` picker's value. */
export declare const isOpenRange: (range: DateRange) => boolean;
/** True when `iso` lies within a range whose missing end is unbounded (a complete range as `inRange`). */
export declare function inOpenRange(range: DateRange, iso: IsoDate): boolean;
/** Which end of a range. */
export type RangeEnd = "start" | "end";
/**
 * The range with one end moved to `iso` (a drag of that end, or Shift+arrow
 * on it). Moving an end past the other swaps them, so the range stays in
 * order; the result says which end `iso` became, so a drag keeps holding it.
 */
export declare function moveRangeEnd(range: DateRange, end: RangeEnd, iso: IsoDate): {
  readonly range: DateRange;
  readonly end: RangeEnd;
};
//#endregion