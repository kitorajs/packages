//#region src/core/catalog/time.d.ts
/** A parsed time of day. */
export interface TimeParts {
  h: number;
  m: number;
  s: number;
}
/** `"HH:mm"` / `"HH:mm:ss"` → parts; `null` when malformed or out of range. */
export declare function parseTime(value: unknown): TimeParts | null;
/** Canonical `"HH:mm"` (seconds only when non-zero or `withSeconds`). */
export declare function timeString(t: TimeParts, withSeconds?: boolean): string;
/** Seconds since midnight, for ordering and step math. */
export declare const timeToSeconds: (t: TimeParts) => number;
/** Negative when `a` is earlier than `b`; malformed values sort first. */
export declare function compareTime(a: unknown, b: unknown): number;
/** Display a canonical time: `"1:30 PM"` in 12-hour mode, the canonical string in 24-hour mode. `""` when malformed. */
export declare function formatTime(value: unknown, hour12: boolean): string;
/** Whether the locale writes times on a 12-hour clock (en-US yes, en-GB / de no). */
export declare function prefersHour12(locale?: string): boolean;
/** Every `step`-minute slot of the day from `min` to `max` inclusive, canonical strings (the time picker's list). */
export declare function timeSlots(stepMinutes: number, min?: string, max?: string): string[];
/** Offset of `zone` from UTC at `instant`, in minutes (`+330` for Asia/Kolkata). Throws on an unknown zone. The pickers zone core's `offsetMinutesAt`. */
export declare function timeZoneOffsetMinutes(zone: string, instant: Date): number;
/** `+05:30` / `-04:00` / `+00:00`. */
export declare function formatOffset(minutes: number): string;
/**
 * Wall date (`YYYY-MM-DD`) + time (`HH:mm`) in `zone` → an ISO instant with the
 * zone's offset at that moment (DST-aware). `undefined` when either part is
 * missing or malformed. The pickers zone core resolves DST with Temporal's
 * `"compatible"` rule: a time a spring-forward gap skips moves forward by the
 * gap (02:30 on the New York change day is stored as `03:30:00-04:00`), a
 * repeated fall-back time takes the earlier instant.
 */
export declare function joinZoned(date: string, time: string, zone: string): string | undefined;
/** How a `DateTimeField` stores its value: the pickers DatePicker's `zoned` and `instant` value kinds. */
export declare const DATE_TIME_VALUE_KINDS: readonly ["zoned", "instant"];
/** How a `DateTimeField` stores its value: `zoned` (RFC 9557 with the zone) or `instant` (UTC with `Z`). */
export type DateTimeValueKind = (typeof DATE_TIME_VALUE_KINDS)[number];
/**
 * Any date-time a `DateTimeField` has stored (RFC 9557, an instant with `Z`, the offset form saved before value kinds,
 * or a wall time read in `zone`) → the same instant in the `valueKind` shape, in `zone`; `undefined` when unparseable.
 * Use it to migrate stored values, on the server or the client: `dateTimeValue("2026-07-01T09:30:00-04:00",
 * "America/New_York")` is `"2026-07-01T09:30:00-04:00[America/New_York]"`.
 */
export declare function dateTimeValue(value: string, zone: string, valueKind?: DateTimeValueKind): string | undefined;
/** An ISO instant (offset or `Z`, or RFC 9557 with a zone) → the wall date and time it shows in `zone`; `undefined` when unparseable. */
export declare function splitZoned(iso: string, zone: string): {
  date: string;
  time: string;
} | undefined;
/** The runtime's zone (`Intl` resolved), `"UTC"` when it cannot tell. */
export declare function detectTimeZone(): string;
/** One IANA zone with its current offset, for the timezone picker. */
export interface TimeZoneEntry {
  zone: string;
  offsetMinutes: number;
  /** `"UTC+05:30"`. */
  offsetLabel: string;
}
/** Every IANA zone the runtime knows, sorted by offset then name, offsets taken at `at`. */
export declare function listTimeZones(at?: Date): TimeZoneEntry[];
/** Whether `zone` is an IANA zone this runtime accepts. */
export declare function isTimeZone(zone: unknown): boolean;
//#endregion