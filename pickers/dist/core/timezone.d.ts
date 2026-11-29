import { Disambiguation } from "./zone.js";
//#region src/core/timezone.d.ts
/** The identifier every engine accepts but `supportedValuesOf` may leave out. */
export declare const UTC_ZONE = "UTC";
/** Used when the engine lacks `Intl.supportedValuesOf` (Safari < 15.4, older Node): one or two zones per populated offset. */
export declare const FALLBACK_TIME_ZONES: readonly string[];
/**
 * CLDR keeps some renamed zones under their old ids, so engines list and
 * resolve `Asia/Calcutta`, not `Asia/Kolkata`; users search for the current
 * name. Each pair is old → current IANA id.
 */
export declare const LEGACY_ZONE_IDS: Readonly<Record<string, string>>;
/** The current IANA id for `zone` (`Asia/Calcutta` → `Asia/Kolkata`), kept as-is when the engine does not accept the new id. */
export declare function canonicalZone(zone: string): string;
/** Every IANA zone the engine knows under its current id, sorted, plus `UTC`. The same list on every call (read-only); a list that opens builds nothing. */
export declare function listTimeZones(): readonly string[];
/** The host's zone under its current id, `UTC` when the engine cannot tell. */
export declare function detectTimeZone(): string;
/** True when `zone` is a fixed offset (`UTC+05:30`, `+05:30`; zone.ts does their maths without Intl) or an id the engine accepts as a `timeZone` option. */
export declare function isValidTimeZone(zone: string): boolean;
/** `zone`'s offset from UTC in minutes at the instant `at` (Asia/Kolkata = 330, America/New_York = -240 in summer). Reads the one zone core, `offsetMinutesAt` (zone.ts). */
export declare function zoneOffsetMinutes(zone: string, at: Date): number;
/** `330` → `"UTC+05:30"`, `-480` → `"UTC-08:00"`, `0` → `"UTC+00:00"`. */
export declare function formatOffset(minutes: number): string;
/** Everything the picker shows or searches for one zone, computed for one instant. */
export interface ZoneInfo {
  /** The IANA id, `America/Argentina/Buenos_Aires`. */
  readonly id: string;
  /** The last id segment, readable: `Buenos Aires` (`UTC` for `UTC`/`Etc/*`). */
  readonly city: string;
  /** The first id segment (`America`), or `Other` for ids without one. */
  readonly region: string;
  /** `Argentina Standard Time`; empty when the engine has no name. */
  readonly longName: string;
  /** `PST`, `GMT+5:30`…, whatever the engine's short name is for `locale`. */
  readonly abbreviation: string;
  readonly offsetMinutes: number;
  /** `UTC+05:30`. */
  readonly offsetLabel: string;
}
/** The region bucket used when an id has no `/` (`UTC`, `GMT`) or is under `Etc/`. */
export declare const OTHER_REGION = "Other";
/** A clock for `zone` in `locale` (`9:30 AM`), cached: what a zone row shows as the local time. `null` for a fixed offset or a zone the engine refuses. */
export declare function zoneClockFormatter(zone: string, locale?: string): Intl.DateTimeFormat | null;
/** The zone's short name at an instant ("EDT", "GMT+5:30", "UTC+05:30" for a fixed offset): what a field shows beside a time and what tells a repeated hour's two passes apart. */
export declare function zoneAbbreviation(zone: string, epochMs: number, locale?: string): string;
/** The readable place of a zone: `New York` for `America/New_York`, `UTC` for `Etc/UTC`, `UTC+05:30` for a fixed offset. */
export declare function zoneCity(zone: string): string;
/** The city, region and names of `zone` in `locale`, with its offset at `at` (default now). */
export declare function zoneLabel(zone: string, locale?: string, at?: Date): ZoneInfo;
/**
 * `zoneLabel` for every zone, sorted by offset then city — the order a zone list reads best in. The result is reused
 * for the same zones and locale within the same quarter hour (a list opened again builds nothing); treat it as
 * read-only.
 */
export declare function buildZoneIndex(zones: readonly string[], locale?: string, at?: Date): ZoneInfo[];
/**
 * The zones matching `query` — every whitespace-separated word must hit the id,
 * city, region, long name, abbreviation or (when it has a digit) an offset spelling. Case- and
 * accent-insensitive; an empty query returns `zones` unchanged.
 */
export declare function searchZones(query: string, zones: readonly ZoneInfo[]): ZoneInfo[];
/** One region heading and its zones. */
export interface ZoneGroup {
  readonly region: string;
  readonly zones: readonly ZoneInfo[];
}
/** Buckets zones by region (alphabetical, `Other` last), keeping each bucket in the input order. */
export declare function groupByRegion(zones: readonly ZoneInfo[]): ZoneGroup[];
/**
 * The instant at which the wall clock in `zone` reads `date` `hour`:`minute`,
 * through the one zone core (`zonedDateTimeToEpoch`, zone.ts): a wall time a
 * spring-forward gap skips moves forward by the gap, a repeated fall-back time
 * takes the earlier instant, unless `disambiguation` says otherwise.
 */
export declare function zonedWallTimeToInstant(date: string, hour: number, minute: number, zone: string, disambiguation?: Disambiguation): Date;
/** The wall-clock time of `at` in `zone`, `"14:05"` style per `locale`. A fixed offset is formatted as UTC shifted by it (an engine without offset zones would throw). */
export declare function formatZoneTime(zone: string, at: Date, locale?: string, options?: Intl.DateTimeFormatOptions): string;
//#endregion