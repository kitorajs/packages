import { IsoDate, Weekday } from "./date.js";
import { IsoTime } from "./time.js";
import { DateRange } from "./range.js";
import { PeriodUnit } from "./period.js";
//#region src/core/parse.d.ts
/**
 * The grammar's English words, by `pickers` catalog key. Each value lists the
 * accepted words separated by `|`; the weekday and month keys list seven and
 * twelve groups separated by `|`, each group's spellings separated by spaces
 * (Sunday first, January first). Translate them in a locale bundle like any key.
 */
export declare const PARSE_WORDS: {
  /** A lone `t` is "today" too: the text field's T key, typed and previewed. */
  readonly parseToday: "today|now|t";
  readonly parseTomorrow: "tomorrow|tmrw|tmr";
  readonly parseYesterday: "yesterday";
  readonly parseNext: "next|coming";
  readonly parseLast: "last|previous|prev|past";
  readonly parseThis: "this|current";
  readonly parseIn: "in|within";
  readonly parseAgo: "ago|before";
  readonly parseFromNow: "from now|later|after";
  /** Open-ended ranges (`openEnded`): the words before a start with no end ("from 1 jan") and an end with no start ("until 31 mar"). A trailing or leading dash does the same ("1 jan –", "– 31 mar"). */
  readonly parseOpenFrom: "from|since|starting";
  readonly parseOpenUntil: "until|till|through|thru|up to";
  /** Words that join a range's two ends (` - ` and `–` always do). */
  readonly parseRangeJoin: "to|until|till|through|thru";
  /** Leading words of a range ("from 1 dec to 5 dec"), dropped. */
  readonly parseRangeStart: "from|between";
  /** Words with no meaning of their own ("the 15th of december"), dropped. */
  readonly parseFiller: "the|of|on";
  /** Introduces a time without am/pm ("tomorrow at 9"). */
  readonly parseAt: "at|@";
  readonly parseNoon: "noon|midday";
  readonly parseMidnight: "midnight";
  readonly parseAm: "am|a.m.|a";
  readonly parsePm: "pm|p.m.|p";
  /** Spoken "one" before a unit ("in a week"). */
  readonly parseOne: "a|an|one";
  readonly parseUnitDay: "day|days|d";
  readonly parseUnitWeek: "week|weeks|wk|wks|w";
  readonly parseUnitMonth: "month|months|mo|mos";
  readonly parseUnitQuarter: "quarter|quarters|qtr|qtrs";
  readonly parseUnitYear: "year|years|yr|yrs|y";
  /** Before a week number (`w46`, `week 46 2026`). */
  readonly parseWeekPrefix: "w|week|wk|cw";
  /** Before a quarter number (`q3`). */
  readonly parseQuarterPrefix: "q";
  /** Suffixes after a day number ("15th"), dropped. */
  readonly parseOrdinal: "st|nd|rd|th";
  readonly parseWeekdays: "sunday sun|monday mon|tuesday tue tues|wednesday wed weds|thursday thu thur thurs|friday fri|saturday sat";
  readonly parseMonths: "january jan|february feb|march mar|april apr|may|june jun|july jul|august aug|september sep sept|october oct|november nov|december dec";
};
/** The grammar's vocabulary: every `PARSE_WORDS` key as a (translated) string. */
export type ParseWords = { readonly [K in keyof typeof PARSE_WORDS]: string; };
/** Why a typed or parsed value was refused, or committed but breaks a rule. Each has a `pickers` catalog message. */
export declare const DATE_FIELD_ERRORS: readonly ["invalid", "incomplete", "wrong-kind", "out-of-range", "disabled", "skipped-time", "repeated-time"];
/** One of `DATE_FIELD_ERRORS`: why a typed or parsed value was refused or breaks a rule. */
export type DateFieldError = (typeof DATE_FIELD_ERRORS)[number];
/**
 * The errors that still leave a value to commit (it is stored and marked
 * invalid, like a typed segment value). `skipped-time` / `repeated-time` come
 * from a zoned picker with `disambiguation="reject"`: the
 * typed wall time stays in the field, the value is null (no instant), and the
 * code is `details.error`.
 */
export type DateRuleError = Extract<DateFieldError, "out-of-range" | "disabled" | "skipped-time" | "repeated-time">;
/** The order of a numeric date's parts. */
export type NumericOrder = "MDY" | "DMY" | "YMD";
/** What a text means before it meets a picker (see the file header). */
export type ParsedPhrase = {
  readonly kind: "date";
  readonly date: IsoDate;
  readonly time?: IsoTime;
} | {
  readonly kind: "period";
  readonly unit: Exclude<PeriodUnit, "day">;
  readonly start: IsoDate;
} | {
  readonly kind: "range";
  readonly start: IsoDate;
  readonly end: IsoDate;
  readonly unit: PeriodUnit;
  readonly startTime?: IsoTime;
  readonly endTime?: IsoTime;
} | {
  readonly kind: "dates";
  readonly dates: readonly IsoDate[];
};
/** The outcome of parsing a phrase: the parsed phrase, or why it could not be read (`invalid` or `incomplete`). */
export type PhraseResult = {
  readonly ok: true;
  readonly phrase: ParsedPhrase;
} | {
  readonly ok: false;
  readonly error: Extract<DateFieldError, "invalid" | "incomplete">;
};
/** What the parser reads against. */
export interface ParseContext {
  readonly today: IsoDate;
  /** BCP 47 tag: the numeric order and the month and weekday names Intl adds. */
  readonly locale?: string;
  /** The first day of the locale's week ("this fri", "next week", week values). */
  readonly weekStart: Weekday;
  /** The vocabulary; default the English `PARSE_WORDS` (the picker passes the catalog's). */
  readonly words?: ParseWords;
  /** Read natural language as well as formats; default true. */
  readonly naturalLanguage?: boolean;
  /** Numeric orders to try, in order; default the locale's. */
  readonly orders?: readonly NumericOrder[];
}
/** How many values a picker holds. */
export type SelectionKind = "single" | "multiple" | "range";
/** What a picker holds: one, many or a range of days or of whole periods. */
export interface ParseTarget {
  readonly selection: SelectionKind;
  readonly unit: PeriodUnit;
  /** A range may keep one end ("from 1 jan", "until 31 mar", "1 jan –"); default false. */
  readonly openEnded?: boolean;
}
/**
 * A picker value in the calendar's terms: a day, a list of days, or a day range
 * (a week, month, quarter or year, and their ranges, are day ranges covering
 * whole periods), the shapes `useCalendar` holds.
 */
export type Selection = IsoDate | readonly IsoDate[] | DateRange;
/** The rules a fitted value is checked against. */
export interface SelectionRules {
  readonly min?: IsoDate;
  readonly max?: IsoDate;
  readonly isDateDisabled?: (iso: IsoDate) => boolean;
}
/** A parse that a picker may commit (maybe with a rule error), or why it may not. */
export type ParseOutcome = {
  readonly ok: true;
  readonly value: Selection;
  readonly time?: IsoTime;
  readonly error?: DateRuleError;
} | {
  readonly ok: false;
  readonly error: Exclude<DateFieldError, DateRuleError>;
};
/** The locale's numeric date order, read from Intl (en-US MDY, en-GB and de-DE DMY, ja YMD). */
export declare function numericDateOrder(locale?: string): NumericOrder;
/** Reads `text` into what it means (see the file header); `invalid` or `incomplete` when it cannot. */
export declare function parsePhrase(text: string, ctx: ParseContext): PhraseResult;
type FitResult = {
  readonly ok: true;
  readonly value: Selection;
  readonly time?: IsoTime;
} | {
  readonly ok: false;
  readonly error: "wrong-kind" | "incomplete";
};
/**
 * Fits a phrase to what a picker holds: a day where a week, month, quarter or
 * year is wanted stands for the one containing it; a period of the picker's unit
 * or a coarser one fills a range of that unit; a single day in a range picker is
 * `incomplete`; anything else is `wrong-kind` (a range in a single-day picker).
 */
export declare function fitPhrase(phrase: ParsedPhrase, target: ParseTarget, weekStart: Weekday): FitResult;
/** The first day a selection names: the day, the first listed day, or a range's start. */
export declare function selectionStart(value: Selection): IsoDate | null;
/**
 * The rule a value breaks, if any: `out-of-range` when a day (or a range end)
 * falls outside `min`/`max` (a period only when it lies wholly outside), then
 * `disabled` when a picked day is blocked, or (week, month, quarter and year
 * values) when every day of the first or last period is: the rule the drill
 * views draw a period cell disabled by.
 */
export declare function selectionError(value: Selection | null, unit: PeriodUnit, rules: SelectionRules): DateRuleError | undefined;
/** Parses `text` for a picker: the phrase, fitted to the target, checked against the rules. */
export declare function parseSelection(text: string, target: ParseTarget, ctx: ParseContext & SelectionRules): ParseOutcome;
/** What formatting a value as text needs. */
export interface FormatTextContext {
  readonly locale?: string;
  readonly weekStart: Weekday;
  /** The quarter template (`Q{quarter} {year}`); the picker passes the catalog's. */
  readonly quarterLabel?: string;
}
/** Joins a range's two ends in text; the parser splits on it. */
export declare const RANGE_TEXT_JOIN = " – ";
/** Joins a list of days in text (`;`, as a medium date can hold a comma). */
export declare const LIST_TEXT_JOIN = "; ";
/**
 * A value as text the parser reads back to the same value (the text field shows
 * it): a medium date, days joined by `; `, a range's ends formatted one by one,
 * a week as `2026-W46`, a month by name, a quarter as `Q4 2026`, a year.
 */
export declare function formatSelectionText(value: Selection | null, target: ParseTarget, ctx: FormatTextContext): string;
/** How a date-time is written as text: the locale, seconds or not, and the clock (`hour12`; default the locale's). */
export interface FormatDateTimeContext {
  readonly locale?: string;
  readonly seconds?: boolean;
  readonly hour12?: boolean;
}
/**
 * A date and a time as text the parser reads back to the same pair (a date-time picker's text field shows it): the
 * medium date, a space, then the locale's time ("Nov 15, 2026 3:30 PM", "15.11.2026 15:30", "2026. 11. 15. 오후 3:30").
 */
export declare function formatDateTimeText(date: IsoDate, time: IsoTime, ctx?: FormatDateTimeContext): string;
/** One accepted way to write a value, for the field's hint. */
export interface AcceptedFormat {
  readonly id: "numeric" | "medium" | "iso" | "period";
  /** Today written that way. */
  readonly example: string;
}
/** Today in the formats a picker of `target` accepts, the locale's first (the field's hint). */
export declare function acceptedFormats(target: ParseTarget, ctx: FormatTextContext & {
  readonly today: IsoDate;
}): readonly AcceptedFormat[];
/** Weeks in an ISO week-numbering year (52 or 53): the week of 28 December is always the last. */
export declare function isoWeeksInYear(year: number): number;
/** Shifts a selection by `n` periods of `unit` (the field's + and − keys): a day, each listed day, or both range ends. */
export declare function shiftSelection(value: Selection, unit: PeriodUnit, n: number, weekStart: Weekday): Selection;
/** The whole period of `unit` around today as a selection of `target`'s shape (the T key). */
export declare function todaySelection(target: ParseTarget, today: IsoDate, weekStart: Weekday): Selection;
/**
 * A day range (what a preset resolves to) fitted to what a picker holds: a
 * single day takes its start; a week, month, quarter or year the period holding
 * its start; a range of days stays; a range of periods covers the whole periods
 * from its start to its end; a list of days lists every day in it (at most a
 * year's worth). Open-ended ranges keep their missing end (range targets only).
 */
export declare function fitRangeToTarget(range: DateRange, target: ParseTarget, weekStart: Weekday): Selection | null;
//#endregion
export {};