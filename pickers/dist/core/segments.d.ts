import { IsoDate, Weekday } from "./date.js";
import { IsoTime } from "./time.js";
import { PeriodUnit } from "./period.js";
//#region src/core/segments.d.ts
/** The parts a segmented date or time field can show, largest first, with the AM/PM `dayPeriod` last. */
export declare const SEGMENT_KINDS: readonly ["year", "quarter", "month", "week", "day", "hour", "minute", "second", "dayPeriod"];
/** One of `SEGMENT_KINDS`: a part of a segmented date or time field. */
export type SegmentKind = (typeof SEGMENT_KINDS)[number];
/** One slot of a field's layout: an editable segment or the literal text between two. */
export type LayoutPart = {
  readonly type: "segment";
  readonly kind: SegmentKind;
} | {
  readonly type: "literal";
  readonly text: string;
};
/** The smallest time unit a field edits (`second` is the same as `seconds: true`). */
export type TimePrecision = "hour" | "minute" | "second";
/** What a field edits. */
export interface FieldShape {
  readonly date: boolean;
  readonly time: boolean;
  readonly seconds?: boolean;
  /** The smallest time segment; default `minute` (or `second` with `seconds`). */
  readonly precision?: TimePrecision;
  /** Force a 12- or 24-hour clock; default the locale's. */
  readonly hour12?: boolean;
  /** What the date part stands for; default `day` (see the file header). */
  readonly unit?: PeriodUnit;
  /** Week fields: the locale week's first day; default Monday. */
  readonly weekStart?: Weekday;
  /** Quarter fields: the template that orders the segments; default `Q{quarter} {year}`. */
  readonly quarterLabel?: string;
}
/** Segment values while editing; a missing key is an empty segment. `dayPeriod` is 0 (AM) or 1 (PM). */
export type SegmentValues = Partial<Record<SegmentKind, number>>;
/**
 * The locale's field layout, read from `Intl.DateTimeFormat#formatToParts` on a
 * sample date so order and separators match how the locale writes dates.
 */
export declare function fieldLayout(locale: string | undefined, shape: FieldShape): LayoutPart[];
/** True when the layout has a day-period segment (a 12-hour clock). */
export declare const layoutIs12Hour: (layout: readonly LayoutPart[]) => boolean;
/** Inclusive bounds of a segment given the others (the day's max depends on month and year). */
export declare function segmentBounds(kind: SegmentKind, values: SegmentValues, hour12: boolean): {
  min: number;
  max: number;
};
/** The result of typing into a segment: the new value, the pending digits, and whether focus moves on. */
export interface TypeResult {
  readonly value: number;
  readonly buffer: string;
  readonly advance: boolean;
}
/**
 * Types one digit into a segment. Digits accumulate in `buffer`; focus moves
 * on as soon as no further digit could keep the value in bounds (typing "4"
 * into a month is April and moves on, "1" waits for a possible "0"–"2"). A
 * digit that would overflow starts over from that digit.
 */
export declare function typeDigit(kind: SegmentKind, buffer: string, digit: string, bounds: {
  min: number;
  max: number;
}): TypeResult;
/** Steps a segment by `delta`, wrapping within its bounds; an empty segment starts from `fallback`. */
export declare function stepSegment(value: number | undefined, delta: number, bounds: {
  min: number;
  max: number;
}, fallback: number): number;
/** The placeholder shown in an empty segment. */
export declare function segmentPlaceholder(kind: SegmentKind): string;
/** The text a filled segment shows: zero-padded numbers, the locale's AM/PM. */
export declare function segmentText(kind: SegmentKind, value: number, locale?: string): string;
/** The locale's AM and PM labels. */
export declare function dayPeriodLabels(locale?: string): [string, string];
/** Where a date field's value sits: a day, or the first day of a week, month, quarter or year. */
export interface FieldUnit {
  readonly unit?: PeriodUnit;
  readonly weekStart?: Weekday;
}
/** Splits a date and/or time value into segment values (a period field reads its period from the first day). */
export declare function valuesFrom(date: IsoDate | null, time: IsoTime | null, hour12: boolean, field?: FieldUnit): SegmentValues;
/** Segment values → `{ date, time }` once every required segment holds a valid value; nulls otherwise. */
export declare function valuesTo(layout: readonly LayoutPart[], values: SegmentValues, weekStart?: Weekday): {
  date: IsoDate | null;
  time: IsoTime | null;
  complete: boolean;
};
//#endregion