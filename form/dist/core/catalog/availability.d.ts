//#region src/core/catalog/availability.d.ts
/** Day keys in display order (ISO week: Monday first). Canonical list. */
export declare const AVAILABILITY_DAYS: readonly ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
/** One weekday key, `mon` through `sun` (see {@link AVAILABILITY_DAYS}). */
export type AvailabilityDay = (typeof AVAILABILITY_DAYS)[number];
/** English day names for labels; the field takes `dayLabels` to localize them. */
export declare const AVAILABILITY_DAY_LABELS: Readonly<Record<AvailabilityDay, string>>;
/** One available range on a day: `from` inclusive, `to` exclusive, both `"HH:mm"`. */
export interface TimeSpan {
  from: string;
  to: string;
}
/**
 * The field's value: day key → ranges. A day that is absent or `[]` is
 * unavailable. Ranges are kept in the order the author added them (the
 * overlap rule sorts a copy), so editing never reorders rows under the cursor.
 */
export type WeeklyAvailability = Partial<Record<AvailabilityDay, TimeSpan[]>>;
/** What {@link availabilityProblem} found. Canonical list. */
export declare const AVAILABILITY_PROBLEMS: readonly ["format", "order", "overlap"];
/** What is wrong with a day's ranges: a bad `format`, a start not before its end (`order`), or an `overlap` (see {@link AVAILABILITY_PROBLEMS}). */
export type AvailabilityProblemKind = (typeof AVAILABILITY_PROBLEMS)[number];
/** The first problem in a value: which day, which range (index in the stored order) and what is wrong. */
export interface AvailabilityProblem {
  day: AvailabilityDay;
  index: number;
  kind: AvailabilityProblemKind;
}
/** Is `v` a `{ from, to }` pair of strings? */
export declare function isTimeSpan(v: unknown): v is TimeSpan;
/** The ranges stored for `day`, ignoring malformed entries (an unknown shape never throws). */
export declare function spansOf(value: unknown, day: AvailabilityDay): TimeSpan[];
/**
 * The first problem in a weekly value, scanning days in {@link AVAILABILITY_DAYS} order:
 * `format` — a time is not `"HH:mm"`; `order` — a range ends at or before it
 * starts; `overlap` — a range starts before an earlier-starting range on the
 * same day ends (touching ranges, 09:00–12:00 then 12:00–17:00, are fine).
 * `undefined` when the value is valid (an empty or missing value is valid;
 * `required` is a separate rule).
 */
export declare function availabilityProblem(value: unknown): AvailabilityProblem | undefined;
/** Number of ranges across the week — "filled" for `required` means at least one. */
export declare function availabilityCount(value: unknown): number;
/** A copy of `value` where every day gets `day`'s ranges (the "copy to all days" action). */
export declare function copyDayToAll(value: WeeklyAvailability, day: AvailabilityDay): WeeklyAvailability;
//#endregion