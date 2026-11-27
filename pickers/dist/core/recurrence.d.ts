import { IsoDate, Weekday } from "./date.js";
//#region src/core/recurrence.d.ts
/** The frequencies the editor offers (RFC 5545 FREQ values). */
export declare const RECURRENCE_FREQUENCIES: readonly ["DAILY", "WEEKLY", "MONTHLY", "YEARLY"];
/** One of `RECURRENCE_FREQUENCIES`: how often a rule repeats (an RFC 5545 FREQ value). */
export type RecurrenceFrequency = (typeof RECURRENCE_FREQUENCIES)[number];
/** How a rule ends: `never`, after `count` occurrences, or on the `until` date (inclusive). */
export declare const RECURRENCE_ENDS: readonly ["never", "count", "until"];
/** One of `RECURRENCE_ENDS`: how a rule ends. */
export type RecurrenceEnd = (typeof RECURRENCE_ENDS)[number];
/** Which week of the month a monthly-by-weekday rule picks; -1 is "the last". */
export declare const WEEK_ORDINALS: readonly [1, 2, 3, 4, 5, -1];
/** One of `WEEK_ORDINALS`: the week of the month a monthly-by-weekday rule picks; -1 is the last. */
export type WeekOrdinal = (typeof WEEK_ORDINALS)[number];
/** RRULE weekday codes indexed by `Weekday` (0 = Sunday, the `getUTCDay` numbering). */
export declare const WEEKDAY_CODES: readonly ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
/** One of `WEEKDAY_CODES`: an RRULE weekday code (`SU` … `SA`). */
export type WeekdayCode = (typeof WEEKDAY_CODES)[number];
/**
 * The editor's state. Flat on purpose: switching WEEKLY → MONTHLY → WEEKLY keeps
 * the chosen weekdays, because every field survives whichever `freq` is active.
 * `buildRRule` writes only the fields the active `freq` / `monthlyMode` / `end` use.
 */
export interface RecurrenceRule {
  readonly freq: RecurrenceFrequency;
  /** 1 or more; "every N days/weeks/…". */
  readonly interval: number;
  /** WEEKLY only; empty means "the start date's weekday" (BYDAY omitted). */
  readonly weekdays: readonly Weekday[];
  /** MONTHLY only: by month day (BYMONTHDAY) or by ordinal weekday (BYDAY=2TU). */
  readonly monthlyMode: "date" | "weekday";
  /** 1–31; months without that day are skipped, per RFC 5545. */
  readonly monthDay: number;
  readonly ordinal: WeekOrdinal;
  readonly ordinalWeekday: Weekday;
  readonly end: RecurrenceEnd;
  /** Used when `end` is `count`; 1 or more. */
  readonly count: number;
  /** Used when `end` is `until`; inclusive. */
  readonly until: IsoDate;
}
/** Default occurrence count when the user switches the end to "after N". */
export declare const DEFAULT_RECURRENCE_COUNT = 10;
/** A safety cap on the periods an expansion walks, so a rule that never matches (BYMONTHDAY=31 every 12 months from February) terminates. */
export declare const MAX_RRULE_PERIODS = 10000;
/** Any integer folded onto a `Weekday` (7 → 0, -1 → 6), for "week start + i" loops. */
export declare const weekdayFromIndex: (n: number) => Weekday;
/** Which week of its month `iso` falls in (1–5), and whether it is that weekday's last one. */
export declare function weekOfMonth(iso: IsoDate): {
  ordinal: Exclude<WeekOrdinal, -1>;
  isLast: boolean;
};
/** The editor's starting rule for an event on `start`: weekly on its weekday, monthly on its date, ending never. */
export declare function defaultRule(start: IsoDate, freq?: RecurrenceFrequency): RecurrenceRule;
/** One monthly choice derived from the start date ("on day 15", "on the third Tuesday", "on the last Friday"). */
export interface MonthlyChoice {
  readonly key: "date" | "ordinal" | "last";
  readonly patch: Pick<RecurrenceRule, "monthlyMode"> & Partial<Pick<RecurrenceRule, "monthDay" | "ordinal" | "ordinalWeekday">>;
}
/** The monthly options a start date offers; "last" appears only when the start is in its weekday's last week. */
export declare function monthlyChoices(start: IsoDate): MonthlyChoice[];
/**
 * The canonical RRULE value (no `RRULE:` prefix): FREQ, INTERVAL (omitted when
 * 1), BYDAY / BYMONTHDAY for the active mode, then COUNT or UNTIL (`YYYYMMDD`).
 */
export declare function buildRRule(rule: RecurrenceRule): string;
/** One BYDAY entry: a weekday, with an ordinal for MONTHLY / YEARLY rules. */
export interface RRuleByDay {
  readonly weekday: Weekday;
  /** 0 = every such weekday in the period; 2 = the second; -1 = the last. */
  readonly nth: number;
}
/** UNTIL as written: a DATE, or a DATE-TIME in wall time or (with `utc`) an instant. */
export interface RRuleUntil {
  readonly year: number;
  /** 1–12. */
  readonly month: number;
  readonly day: number;
  /** Present when UNTIL is a DATE-TIME. */
  readonly time?: {
    readonly hour: number;
    readonly minute: number;
    readonly second: number;
  };
  /** The DATE-TIME ended in Z. */
  readonly utc: boolean;
}
/** Every part of an RRULE the grammar reads. */
export interface RRuleParts {
  readonly freq: RecurrenceFrequency;
  /** 1 or more. */
  readonly interval: number;
  readonly count?: number;
  readonly until?: RRuleUntil;
  /** Present (possibly empty) when the value has a BYDAY part. */
  readonly byDay?: readonly RRuleByDay[];
  /** Present when the value has a BYMONTHDAY part; negative days count from the month end. */
  readonly byMonthDay?: readonly number[];
  /** 1–12. */
  readonly byMonth?: readonly number[];
  readonly bySetPos?: readonly number[];
  /** WKST; Monday unless the value says otherwise. */
  readonly weekStart: Weekday;
  /** Parts the grammar does not read (BYHOUR, BYWEEKNO…), upper-cased. */
  readonly unsupported?: readonly string[];
  /** Parts present but not read as written: a duplicate, a part without `=`, or a value (or a list item) that is out of range or malformed. */
  readonly invalid?: readonly string[];
}
/**
 * Reads an RRULE value (with or without the `RRULE:` prefix, any case). `undefined` when FREQ is missing or not one of
 * the four frequencies. Lenient like a calendar must be with what other software wrote: a value that does not read is
 * skipped (and named in `invalid`), a part it does not know is kept in `unsupported`, a repeated part's last value wins.
 */
export declare function parseRRuleParts(value: string): RRuleParts | undefined;
/** Writes the parts back as `FREQ=…;…` (no prefix): INTERVAL when over 1, the BY parts, COUNT, UNTIL, then WKST when not Monday. */
export declare function formatRRuleParts(parts: RRuleParts): string;
/** Options for `expandRRuleParts`. */
export interface ExpandRRuleOptions {
  /**
   * True once `date` is past the rule's end. The default reads UNTIL as a date (inclusive, its time ignored): right for
   * a zone-free rule. A caller with times and zones (the scheduling calendars) passes its own test.
   */
  readonly pastUntil?: (date: IsoDate) => boolean;
}
/**
 * The dates the rule produces from `start` (the first occurrence when it matches, as RFC 5545 counts it), in order,
 * honouring COUNT and UNTIL; stop iterating whenever you have enough. Dates before `start` in its own period are
 * skipped, and so are days a month lacks (BYMONTHDAY=31 has no April; 29 February in a yearly rule's common years):
 * RFC 5545 semantics, not clamping. At most `MAX_RRULE_PERIODS` periods are walked.
 */
export declare function expandRRuleParts(parts: RRuleParts, start: IsoDate, options?: ExpandRRuleOptions): Generator<IsoDate, void, undefined>;
/** A short English summary of any rule the grammar reads: "Every 2 weeks on Mon, Wed · 10 times" (day and month names follow `locale`). */
export declare function describeRRuleParts(parts: RRuleParts, locale?: string): string;
/**
 * Parses an RRULE value (with or without the `RRULE:` prefix) into editor
 * state; fields the value does not set come from `fallback` (pass
 * `defaultRule(start)` so a bare `FREQ=MONTHLY` picks the start's day). `null`
 * for anything malformed or outside the model. Reads the value with
 * `parseRRuleParts`, then keeps only what the editor can show exactly.
 */
export declare function parseRRule(value: string, fallback?: RecurrenceRule): RecurrenceRule | null;
/** The editor's rule as grammar parts (what `buildRRule` writes, read back). */
export declare function ruleParts(rule: RecurrenceRule): RRuleParts;
/**
 * The first `limit` dates the rule produces on or after `start`, honouring
 * COUNT and UNTIL (`expandRRuleParts` over the rule's parts).
 */
export declare function occurrences(rule: RecurrenceRule, start: IsoDate, limit: number): IsoDate[];
/** The words of a summary; swap them for another language (day and month names, lists and dates already follow `locale`). */
export interface RecurrencePhrases {
  /** "Daily" / "Every 2 days"; `plural` is the `Intl.PluralRules` category of `interval`. */
  readonly frequency: (freq: RecurrenceFrequency, interval: number, plural: Intl.LDMLPluralRule) => string;
  /** " on Monday and Wednesday" — `days` is already an `Intl.ListFormat` conjunction. */
  readonly onWeekdays: (days: string) => string;
  readonly onMonthDay: (day: number) => string;
  readonly onOrdinalWeekday: (ordinal: WeekOrdinal, weekday: string) => string;
  /** " on October 15" — `date` is already a locale month + day. */
  readonly onYearDay: (date: string) => string;
  readonly count: (n: number, plural: Intl.LDMLPluralRule) => string;
  readonly until: (date: string) => string;
}
/** English summary phrases (the default). */
export declare const ENGLISH_RECURRENCE_PHRASES: RecurrencePhrases;
/** A weekday's long name in `locale` (2023-01-01 was a Sunday). */
export declare function weekdayLongName(weekday: Weekday, locale?: string, width?: "long" | "short" | "narrow"): string;
/**
 * A one-line description: "Every 2 weeks on Monday and Wednesday, 10 times",
 * "Monthly on the last Friday until Dec 31, 2026". Day and month names, the
 * weekday list, the until date and plural choice follow `locale` through Intl;
 * the sentence frame comes from `phrases` (English by default).
 */
export declare function summarizeRule(rule: RecurrenceRule, start: IsoDate, locale?: string, phrases?: RecurrencePhrases): string;
//#endregion