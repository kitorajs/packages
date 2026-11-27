import { IsoDate } from "./date.js";
import { IsoTime } from "./time.js";
//#region src/core/zone.d.ts
/** How a wall time that a DST change skips or repeats picks its instant (Temporal's `disambiguation` option). */
export declare const DISAMBIGUATIONS: readonly ["compatible", "earlier", "later", "reject"];
/** One of `DISAMBIGUATIONS`: how a wall time a DST change skips or repeats picks its instant. */
export type Disambiguation = (typeof DISAMBIGUATIONS)[number];
/** Temporal's default: forward through a gap, the earlier of two repeated instants. */
export declare const DEFAULT_DISAMBIGUATION: Disambiguation;
/** An exact instant in UTC, `2026-11-11T19:30:00Z` (`Temporal.Instant`'s string). */
export type IsoInstant = string;
/** A wall time with its offset and zone, RFC 9557: `2026-11-11T14:30:00-05:00[America/New_York]` (`Temporal.ZonedDateTime`'s string). */
export type IsoZoned = string;
/** A wall time with its offset and no zone, `2026-07-01T09:30:00-04:00`: the form kit's stored date-time. */
export type IsoOffsetDateTime = string;
/** The reading of a wall clock in some zone; `month` is 1–12, `hour` 0–23. */
export interface WallClock {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
  readonly second: number;
  readonly millisecond: number;
}
/** A wall clock to convert: the time fields default to 0, and any field may overflow the way `Date.UTC` allows (minute 1440 is the next midnight). */
export type WallClockInput = Pick<WallClock, "year" | "month" | "day"> & Partial<Omit<WallClock, "year" | "month" | "day">>;
/** A fixed-offset zone's offset in minutes (`UTC+05:30` → 330, `-04:00` → -240); `null` for an IANA id or a malformed offset. */
export declare function fixedOffsetMinutes(zone: string): number | null;
/** True for a fixed-offset zone in any accepted spelling. */
export declare const isFixedOffsetZone: (zone: string) => boolean;
/**
 * The id a zone is stored and compared under: a fixed offset in any spelling
 * becomes `±HH:MM` (`UTC+05:30` → `+05:30`, `GMT-4` → `-04:00`); an IANA id is
 * kept as given (`canonicalZone` in timezone.ts renames legacy ids).
 */
export declare function normalizeTimeZone(zone: string): string;
/** The wall clock in `zone` at the instant `epochMs`. */
export declare function wallClockAt(epochMs: number, zone: string): WallClock;
/** `zone`'s offset from UTC in whole minutes at the instant `epochMs` (Asia/Kolkata 330, New York -300 in winter, -240 in summer). */
export declare function offsetMinutesAt(epochMs: number, zone: string): number;
/** What a wall time is in a zone: it happens once (`exact`), never (`gap`, skipped by a spring-forward change) or twice (`overlap`, a fall-back change). */
export type WallTimeKind = "exact" | "gap" | "overlap";
/** A wall time's possible instants: one when exact, two (earlier first) in an overlap, none in a gap. */
export interface WallTimeResolution {
  readonly kind: WallTimeKind;
  readonly instants: readonly number[];
  /** The offsets (minutes) on each side of the nearest change; equal when there is none within a day. */
  readonly offsetBefore: number;
  readonly offsetAfter: number;
}
/**
 * Every instant at which the wall clock in `zone` reads `wall`, without
 * choosing. Like Temporal's `getPossibleInstantsFor`: the offsets a day before
 * and a day after bracket any change, and each one that reads back as `wall`
 * is an answer. A picker uses it to warn "this time happens twice".
 */
export declare function inspectWallTime(wall: WallClockInput, zone: string): WallTimeResolution;
/** Why `reject` refused a wall time: a gap skipped it, or an overlap repeated it. */
export type ZoneDisambiguationCode = "skipped-time" | "repeated-time";
/** Thrown by `wallClockToEpoch` (and the helpers on it) under `disambiguation: "reject"` for a wall time that is not exactly one instant. */
export declare class ZoneDisambiguationError extends Error {
  readonly code: ZoneDisambiguationCode;
  readonly zone: string;
  /** The possible instants: none for a skipped time, two for a repeated one. */
  readonly instants: readonly number[];
  constructor(code: ZoneDisambiguationCode, zone: string, instants: readonly number[]);
}
/**
 * The instant at which the wall clock in `zone` reads `wall`, in epoch
 * milliseconds; `disambiguation` picks one when DST skips or repeats it (see
 * the file header). The ONE conversion: every kit's zoned-to-instant helper calls it.
 */
export declare function wallClockToEpoch(wall: WallClockInput, zone: string, disambiguation?: Disambiguation): number;
/** `330` → `"+05:30"`, `-240` → `"-04:00"`, `0` → `"+00:00"`: the offset part of an ISO string. */
export declare function offsetString(minutes: number): string;
/** `2026-07-01T09:30:00`, with `.250` only when the milliseconds are not zero (Temporal prints the same). */
export declare function formatWallClock(w: WallClock): string;
/** An instant as `2026-11-11T19:30:00Z` (no `.000`, unlike `Date#toISOString`). */
export declare function formatInstant(epochMs: number): IsoInstant;
/** An instant as the wall time in `zone` with that moment's offset: `2026-07-01T09:30:00-04:00` (the form kit's stored date-time). */
export declare function formatOffsetDateTime(epochMs: number, zone: string): IsoOffsetDateTime;
/** An instant in `zone` as RFC 9557: `2026-11-11T14:30:00-05:00[America/New_York]`. */
export declare function formatZoned(epochMs: number, zone: string): IsoZoned;
/** The syntactic parts of an ISO date-time string, before any zone is consulted. */
export interface ParsedDateTime {
  readonly wall: WallClock;
  /** The offset written in the string in minutes (`Z` is 0); `null` when none is written. */
  readonly offsetMinutes: number | null;
  /** The bracketed IANA zone (`[America/New_York]`); `null` when none is written. */
  readonly zone: string | null;
}
/** Splits an ISO date-time (`2026-07-01T09:30`, `…:00Z`, `…-04:00`, `…-04:00[America/New_York]`); `null` when malformed or impossible (Feb 30, 24:00). */
export declare function parseDateTime(text: string): ParsedDateTime | null;
/** How `parseToEpoch` reads a string with no offset: the zone to read it in (when it names none) and how to pick in a DST gap or overlap. */
export interface ParseEpochOptions {
  readonly timeZone?: string;
  readonly disambiguation?: Disambiguation;
}
/**
 * Any stored date-time string to epoch milliseconds; `null` when it cannot
 * name one instant. An offset (`Z`, `-04:00`) is exact. With a zone too, the
 * offset must be one the zone uses at that instant (Temporal's `offset:
 * "reject"`). A zone and no offset is resolved with `disambiguation`, and a
 * floating wall time needs `options.timeZone`. A `reject` refusal or an
 * unknown zone also gives `null`.
 */
export declare function parseToEpoch(text: string, options?: ParseEpochOptions): number | null;
/** A plain date and a time of day in `zone` to epoch milliseconds: `zonedDateTimeToEpoch("2026-03-08", 150, "America/New_York")` is 03:30 EDT. `minutes` may pass 1440 (the next day). `NaN` for a malformed date. */
export declare function zonedDateTimeToEpoch(date: IsoDate, minutes: number, zone: string, disambiguation?: Disambiguation): number;
/** The calendar date (`YYYY-MM-DD`) in `zone` at the instant `epochMs`. */
export declare function isoDateAt(epochMs: number, zone: string): IsoDate;
/** Which of a wall time's instants a listed time is: the only one, or the first or second pass of a fall-back hour. */
export type WallTimeOccurrence = "only" | "earlier" | "later";
/** One wall time a zone has on a day, with its instant and offset. */
export interface ZonedDayTime {
  readonly time: IsoTime;
  readonly epochMs: number;
  /** The zone's offset at that instant in minutes (New York -240 before a fall-back change, -300 after). */
  readonly offsetMinutes: number;
  readonly occurrence: WallTimeOccurrence;
}
/**
 * The wall times `zone` really has on `date`, every `stepSeconds` on the wall
 * grid, in instant order: a spring-forward day leaves out
 * the times its gap skips (New York 2026-03-08 has no 02:00–02:59, so 23
 * hours of times), a fall-back day lists the repeated hour twice, earlier
 * pass first (New York 2026-11-01 has 01:00–01:59 at -04:00 and again at
 * -05:00, so 25 hours). A floating wall time has no zone and so every time
 * (`timeGrid`). The conversion is the one in this file.
 */
export declare function zonedDayTimes(date: IsoDate, zone: string, stepSeconds: number, withSeconds?: boolean): ZonedDayTime[];
/** How long `date` is in `zone`, in hours: 24 on most days, 23 on a spring-forward day, 25 on a fall-back one (30-minute zones give 23.5 or 24.5). */
export declare function zonedDayHours(date: IsoDate, zone: string): number;
/** The slice of the Temporal namespace these helpers call; pass `globalThis.Temporal` where the engine has it (no polyfill dependency). */
export interface TemporalNamespace<Zoned, Instant> {
  readonly ZonedDateTime: {
    from(item: string): Zoned;
  };
  readonly Instant: {
    from(item: string): Instant;
  };
}
/** An `IsoZoned` value as a `Temporal.ZonedDateTime` (the strings are the same, so this is `from`). */
export declare function toTemporalZoned<Zoned, Instant>(value: IsoZoned, temporal: TemporalNamespace<Zoned, Instant>): Zoned;
/** An `IsoInstant` (or an offset string) as a `Temporal.Instant`. */
export declare function toTemporalInstant<Zoned, Instant>(value: IsoInstant | IsoOffsetDateTime, temporal: TemporalNamespace<Zoned, Instant>): Instant;
/** A `Temporal.ZonedDateTime` or `Temporal.Instant` back to our string (`toString()` prints RFC 9557 or the `Z` form). */
export declare function fromTemporal(value: {
  toString(): string;
}): IsoZoned | IsoInstant;
//#endregion