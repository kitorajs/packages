import { IsoDate, Weekday } from "./date.js";
//#region src/core/rules.d.ts
/** Why a day is blocked: outside `min` / `max`, in the past or future, by a rule, by `isDateDisabled`, or by the day data. */
export declare const DATE_BLOCK_CODES: readonly ["before-min", "after-max", "past", "future", "rule", "custom", "data"];
/** One of `DATE_BLOCK_CODES`: why a day is blocked. */
export type DateBlockCode = (typeof DATE_BLOCK_CODES)[number];
/** One verdict: why the day is blocked and, when the rule said so, the reason to show. */
export interface DateBlock {
  readonly code: DateBlockCode;
  readonly reason?: string;
}
/** One listed day of a `dates` rule: the day alone, or with its own reason (a named holiday). */
export type DateRuleDay = IsoDate | {
  readonly date: IsoDate;
  readonly reason?: string;
};
/** One span of a `ranges` rule, both ends included, optionally with its own reason. */
export interface DateRuleSpan {
  readonly start: IsoDate;
  readonly end: IsoDate;
  readonly reason?: string;
}
/** Days of the week (0 Sunday … 6 Saturday) that may not be picked. */
export interface WeekdaysRule {
  readonly weekdays: readonly Weekday[];
  readonly reason?: string;
}
/** Listed days; a day's own reason wins over the rule's. */
export interface DatesRule {
  readonly dates: readonly DateRuleDay[];
  readonly reason?: string;
}
/** Listed spans; a span's own reason wins over the rule's. */
export interface RangesRule {
  readonly ranges: readonly DateRuleSpan[];
  readonly reason?: string;
}
/** Every day strictly before `before`. */
export interface BeforeRule {
  readonly before: IsoDate;
  readonly reason?: string;
}
/** Every day strictly after `after`. */
export interface AfterRule {
  readonly after: IsoDate;
  readonly reason?: string;
}
/** One rule as data (see the file header). */
export type DateRule = WeekdaysRule | DatesRule | RangesRule | BeforeRule | AfterRule;
/** What a host's `isDateDisabled` may answer: a plain yes / no, or a block with the reason to show. */
export type DateDisabledResult = boolean | {
  readonly reason?: string;
};
/** A host's own day check (`isDateDisabled`); a boolean-only one keeps working unchanged. */
export type DateDisabledFn = (iso: IsoDate) => DateDisabledResult;
/** The verdict part of one day's async data (`DayDatum` adds the label and tone). */
export interface DayVerdict {
  readonly disabled?: boolean;
  readonly reason?: string;
}
/** How a day's label is coloured: the default text, or a meaning (a cheap fare is `positive`, a dear one `negative`). */
export declare const DAY_TONES: readonly ["default", "positive", "warning", "negative", "muted"];
/** One of `DAY_TONES`: how a day's label is coloured. */
export type DayTone = (typeof DAY_TONES)[number];
/** One day's async data (`dayData`): a label under the number (a price), its tone, and a verdict with its reason. */
export interface DayDatum extends DayVerdict {
  readonly label?: string;
  readonly tone?: DayTone;
}
/** The days one `dayData` call covers: one visible month, first day to last. */
export interface DayDataRange {
  readonly start: IsoDate;
  readonly end: IsoDate;
}
/**
 * The async day data loader: called once per visible month that is not cached
 * yet, with that month's days and an abort signal (aborted when the data key
 * changes or the calendar goes away); resolves to the data of the days it
 * knows (a day it leaves out has none).
 */
export type DayDataLoader = (range: DayDataRange, signal: AbortSignal) => Promise<Readonly<Record<IsoDate, DayDatum>>>;
/** Everything that can block a day (see the file header for the order they are read in). */
export interface DateRuleSet {
  /** Earliest pickable day, inclusive. */
  readonly min?: IsoDate;
  /** Latest pickable day, inclusive. */
  readonly max?: IsoDate;
  /** Block every day before `today`. */
  readonly disablePast?: boolean;
  /** Block every day after `today`. */
  readonly disableFuture?: boolean;
  /** "Today" for `disablePast` / `disableFuture`; default the host clock's day. */
  readonly today?: IsoDate;
  readonly rules?: readonly DateRule[];
  readonly isDateDisabled?: DateDisabledFn;
  /** The loaded day data's verdict for a day (undefined while not loaded). */
  readonly dayData?: (iso: IsoDate) => DayVerdict | undefined;
}
/** The compiled evaluator: a day's first block, or null when it may be picked. */
export type DateRuleCheck = (iso: IsoDate) => DateBlock | null;
/** True when a set can block any day at all (a calendar with none skips its reason line and its period scans). */
export declare function hasDateRules(set: DateRuleSet): boolean;
/**
 * The one evaluator (see the file header): compiles a set once and answers per
 * day with the first block that matches. Compile it once per render, not per
 * day: the rules' indexes are built here.
 */
export declare function compileDateRules(set: DateRuleSet): DateRuleCheck;
/** One day's first block under a set (compiles the set: for many days, compile once with `compileDateRules`). */
export declare function dateBlock(iso: IsoDate, set: DateRuleSet): DateBlock | null;
/** A host's `isDateDisabled` as the boolean the older APIs take (a `{ reason }` answer blocks). */
export declare function isDisabledResult(result: DateDisabledResult): boolean;
/**
 * A whole period's block: the block of its first day when EVERY day from
 * `start` to `end` is blocked (a month cell in the drill view, a year), else
 * null. A period wholly outside the bounds answers at once; otherwise the days
 * are scanned and the scan stops at the first open day.
 */
export declare function periodBlocked(start: IsoDate, end: IsoDate, check: DateRuleCheck, set?: DateRuleSet): DateBlock | null;
/**
 * A rule set read from untrusted JSON (a form definition's `dateRules` args on
 * a server): the data fields only (`min`, `max`, `disablePast`,
 * `disableFuture`, `today`, `rules`); malformed entries are dropped.
 */
export declare function dateRuleSetFromJson(value: unknown): DateRuleSet;
//#endregion