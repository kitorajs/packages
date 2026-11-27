import { Weekday } from "./time.js";
import { MAX_RRULE_PERIODS, RRuleByDay, RecurrenceFrequency, WEEKDAY_CODES, WeekdayCode } from "@kitora/pickers/core";
//#region src/core/recurrence.d.ts
/** The frequencies a series can repeat at. */
export declare const FREQUENCIES: readonly ["DAILY", "WEEKLY", "MONTHLY", "YEARLY"];
/** How often a series repeats, an RFC 5545 FREQ value. */
export type Frequency = RecurrenceFrequency;
/** One BYDAY entry; `nth` 0 = every such weekday in the period, 2 = the second, -1 = the last. */
export type ByDay = RRuleByDay;
/** A parsed RFC 5545 recurrence rule. */
export interface RRule {
  readonly freq: Frequency;
  readonly interval: number;
  readonly count?: number;
  readonly until?: Date;
  /** UNTIL ended in Z: an instant, resolved into the series zone before comparing. */
  readonly untilUtc?: boolean;
  readonly byDay?: readonly ByDay[];
  readonly byMonthDay?: readonly number[];
  /** 1-12. */
  readonly byMonth?: readonly number[];
  readonly bySetPos?: readonly number[];
  readonly weekStart: Weekday;
  readonly unsupported?: readonly string[];
  /** Parts present but not read as written (see `RRuleParts.invalid`). */
  readonly invalid?: readonly string[];
}
/** Parses an RRULE string (`parseRRuleParts`); returns undefined when FREQ is missing or unknown. */
export declare function parseRRule(text: string): RRule | undefined;
/** Serialises a rule back to `FREQ=…;…` (no prefix). */
export declare function formatRRule(rule: RRule): string;
/** Where expanding a recurrence rule stops and what it skips. */
export interface ExpandOptions {
  /** Stop once occurrences start at or after this wall time. */
  readonly before: Date;
  /** Skip occurrences ending at or before this wall time (COUNT still counts them). */
  readonly after?: Date;
  /** Duration of each occurrence in ms, used with `after`. */
  readonly durationMs?: number;
  /** The series zone, used to read a UTC UNTIL as wall time. */
  readonly timeZone?: string;
}
/**
 * Wall-time starts of a series from `dtstart` (itself wall time; always the first occurrence, as
 * RFC 5545 counts it) up to `before`, honouring COUNT and UNTIL.
 */
export declare function expandRRule(rule: RRule, dtstart: Date, options: ExpandOptions): Date[];
/** A short English summary: "Every 2 weeks on Mon, Wed · 10 times" (`describeRRuleParts`; the UNTIL date as this machine's calendar shows it). */
export declare function describeRRule(rule: RRule, locale?: string): string;
//#endregion
export { MAX_RRULE_PERIODS, WEEKDAY_CODES, type WeekdayCode };