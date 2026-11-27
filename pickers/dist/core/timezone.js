import { DEFAULT_DISAMBIGUATION, fixedOffsetMinutes, offsetMinutesAt, offsetString, zonedDateTimeToEpoch } from "./zone.js";
//#region src/core/timezone.ts
/** The identifier every engine accepts but `supportedValuesOf` may leave out. */
const UTC_ZONE = "UTC";
/** Used when the engine lacks `Intl.supportedValuesOf` (Safari < 15.4, older Node): one or two zones per populated offset. */
const FALLBACK_TIME_ZONES = [
	"Pacific/Honolulu",
	"America/Anchorage",
	"America/Los_Angeles",
	"America/Denver",
	"America/Phoenix",
	"America/Chicago",
	"America/Mexico_City",
	"America/New_York",
	"America/Toronto",
	"America/Bogota",
	"America/Halifax",
	"America/Caracas",
	"America/Santiago",
	"America/Sao_Paulo",
	"America/Argentina/Buenos_Aires",
	"America/St_Johns",
	"Atlantic/Azores",
	"Europe/London",
	"Europe/Lisbon",
	"Africa/Lagos",
	"Europe/Berlin",
	"Europe/Paris",
	"Europe/Madrid",
	"Europe/Rome",
	"Africa/Cairo",
	"Africa/Johannesburg",
	"Europe/Athens",
	"Europe/Istanbul",
	"Europe/Moscow",
	"Africa/Nairobi",
	"Asia/Riyadh",
	"Asia/Tehran",
	"Asia/Dubai",
	"Asia/Kabul",
	"Asia/Karachi",
	"Asia/Kolkata",
	"Asia/Kathmandu",
	"Asia/Dhaka",
	"Asia/Bangkok",
	"Asia/Jakarta",
	"Asia/Shanghai",
	"Asia/Singapore",
	"Asia/Hong_Kong",
	"Australia/Perth",
	"Asia/Tokyo",
	"Asia/Seoul",
	"Australia/Adelaide",
	"Australia/Sydney",
	"Pacific/Noumea",
	"Pacific/Auckland"
];
/**
* CLDR keeps some renamed zones under their old ids, so engines list and
* resolve `Asia/Calcutta`, not `Asia/Kolkata`; users search for the current
* name. Each pair is old → current IANA id.
*/
const LEGACY_ZONE_IDS = {
	"Africa/Asmera": "Africa/Asmara",
	"America/Buenos_Aires": "America/Argentina/Buenos_Aires",
	"America/Catamarca": "America/Argentina/Catamarca",
	"America/Coral_Harbour": "America/Atikokan",
	"America/Cordoba": "America/Argentina/Cordoba",
	"America/Godthab": "America/Nuuk",
	"America/Indianapolis": "America/Indiana/Indianapolis",
	"America/Jujuy": "America/Argentina/Jujuy",
	"America/Louisville": "America/Kentucky/Louisville",
	"America/Mendoza": "America/Argentina/Mendoza",
	"Asia/Calcutta": "Asia/Kolkata",
	"Asia/Katmandu": "Asia/Kathmandu",
	"Asia/Rangoon": "Asia/Yangon",
	"Asia/Saigon": "Asia/Ho_Chi_Minh",
	"Atlantic/Faeroe": "Atlantic/Faroe",
	"Europe/Kiev": "Europe/Kyiv",
	"Pacific/Enderbury": "Pacific/Kanton",
	"Pacific/Ponape": "Pacific/Pohnpei",
	"Pacific/Truk": "Pacific/Chuuk"
};
/** The current IANA id for `zone` (`Asia/Calcutta` → `Asia/Kolkata`), kept as-is when the engine does not accept the new id. */
function canonicalZone(zone) {
	const modern = LEGACY_ZONE_IDS[zone];
	return modern !== void 0 && isValidTimeZone(modern) ? modern : zone;
}
/** Every IANA zone the engine knows under its current id, sorted, plus `UTC`. */
function listTimeZones() {
	const raw = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [...FALLBACK_TIME_ZONES];
	const zones = new Set(raw.map(canonicalZone));
	zones.add("UTC");
	return [...zones].toSorted();
}
/** The host's zone under its current id, `UTC` when the engine cannot tell. */
function detectTimeZone() {
	return canonicalZone(new Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
}
/** True when `zone` is a fixed offset (`UTC+05:30`, `+05:30`; zone.ts does their maths without Intl) or an id the engine accepts as a `timeZone` option. */
function isValidTimeZone(zone) {
	if (fixedOffsetMinutes(zone) !== null) return true;
	try {
		return new Intl.DateTimeFormat("en-US", { timeZone: zone }).resolvedOptions().timeZone !== "";
	} catch {
		return false;
	}
}
const MINUTES_PER_HOUR = 60;
const MS_PER_MINUTE = 6e4;
/** `zone`'s offset from UTC in minutes at the instant `at` (Asia/Kolkata = 330, America/New_York = -240 in summer). Reads the one zone core, `offsetMinutesAt` (zone.ts). */
function zoneOffsetMinutes(zone, at) {
	return offsetMinutesAt(at.getTime(), zone);
}
/** `330` → `"UTC+05:30"`, `-480` → `"UTC-08:00"`, `0` → `"UTC+00:00"`. */
function formatOffset(minutes) {
	return `UTC${offsetString(minutes)}`;
}
/** The region bucket used when an id has no `/` (`UTC`, `GMT`) or is under `Etc/`. */
const OTHER_REGION = "Other";
function zoneNamePart(zone, locale, style, at) {
	const fixed = fixedOffsetMinutes(zone);
	if (fixed !== null) return style === "short" ? formatOffset(fixed) : "";
	try {
		return new Intl.DateTimeFormat(locale, {
			timeZone: zone,
			timeZoneName: style
		}).formatToParts(at).find((p) => p.type === "timeZoneName")?.value ?? "";
	} catch {
		return "";
	}
}
/** The zone's short name at an instant ("EDT", "GMT+5:30", "UTC+05:30" for a fixed offset): what a field shows beside a time and what tells a repeated hour's two passes apart. */
function zoneAbbreviation(zone, epochMs, locale) {
	return zoneNamePart(zone, locale, "short", new Date(epochMs));
}
/** The readable place of a zone: `New York` for `America/New_York`, `UTC` for `Etc/UTC`, `UTC+05:30` for a fixed offset. */
function zoneCity(zone) {
	const fixed = fixedOffsetMinutes(zone);
	if (fixed !== null) return formatOffset(fixed);
	const segments = zone.split("/");
	return segments.length > 1 && segments[0] !== "Etc" ? (segments[segments.length - 1] ?? zone).replaceAll("_", " ") : zone.replace(/^Etc\//, "");
}
/** The city, region and names of `zone` in `locale`, with its offset at `at` (default now). */
function zoneLabel(zone, locale, at = /* @__PURE__ */ new Date()) {
	const segments = zone.split("/");
	const hasRegion = segments.length > 1 && segments[0] !== "Etc";
	const offsetMinutes = zoneOffsetMinutes(zone, at);
	return {
		id: zone,
		city: zoneCity(zone),
		region: hasRegion ? segments[0] ?? "Other" : OTHER_REGION,
		longName: zoneNamePart(zone, locale, "longGeneric", at),
		abbreviation: zoneNamePart(zone, locale, "short", at),
		offsetMinutes,
		offsetLabel: formatOffset(offsetMinutes)
	};
}
/** `zoneLabel` for every zone, sorted by offset then city — the order a zone list reads best in. */
function buildZoneIndex(zones, locale, at = /* @__PURE__ */ new Date()) {
	return zones.map((z) => zoneLabel(z, locale, at)).toSorted((a, b) => a.offsetMinutes - b.offsetMinutes || a.city.localeCompare(b.city, locale));
}
const normalise = (s) => s.toLowerCase().replaceAll("_", " ").normalize("NFD").replace(/\p{M}/gu, "");
/** Offset spellings a user may type for one offset: `utc+05:30`, `gmt+5:30`, `+5:30`, `+0530`, `+5.5`. */
function offsetForms(minutes) {
	const label = formatOffset(minutes).toLowerCase();
	const sign = minutes < 0 ? "-" : "+";
	const abs = Math.abs(minutes);
	const h = Math.floor(abs / MINUTES_PER_HOUR);
	const m = abs % MINUTES_PER_HOUR;
	const short = m === 0 ? `${sign}${h}` : `${sign}${h}:${String(m).padStart(2, "0")}`;
	return [
		label,
		label.replace("utc", "gmt"),
		short,
		`${sign}${String(h).padStart(2, "0")}${String(m).padStart(2, "0")}`,
		`${sign}${abs / MINUTES_PER_HOUR}`
	];
}
/**
* The zones matching `query` — every whitespace-separated word must hit the id,
* city, region, long name, abbreviation or (when it has a digit) an offset spelling. Case- and
* accent-insensitive; an empty query returns `zones` unchanged.
*/
function searchZones(query, zones) {
	const words = normalise(query).split(/\s+/).filter(Boolean);
	if (words.length === 0) return [...zones];
	return zones.filter((z) => {
		const hay = [
			z.id,
			z.city,
			z.region,
			z.longName,
			z.abbreviation
		].map(normalise).join(" ");
		const offsets = offsetForms(z.offsetMinutes);
		return words.every((w) => hay.includes(w) || /\d/.test(w) && offsets.some((o) => o.startsWith(w)));
	});
}
/** Buckets zones by region (alphabetical, `Other` last), keeping each bucket in the input order. */
function groupByRegion(zones) {
	const buckets = /* @__PURE__ */ new Map();
	for (const z of zones) {
		const list = buckets.get(z.region);
		if (list) list.push(z);
		else buckets.set(z.region, [z]);
	}
	return [...buckets.entries()].toSorted(([a], [b]) => a === "Other" ? 1 : b === "Other" ? -1 : a.localeCompare(b)).map(([region, list]) => ({
		region,
		zones: list
	}));
}
/**
* The instant at which the wall clock in `zone` reads `date` `hour`:`minute`,
* through the one zone core (`zonedDateTimeToEpoch`, zone.ts): a wall time a
* spring-forward gap skips moves forward by the gap, a repeated fall-back time
* takes the earlier instant, unless `disambiguation` says otherwise.
*/
function zonedWallTimeToInstant(date, hour, minute, zone, disambiguation = DEFAULT_DISAMBIGUATION) {
	return new Date(zonedDateTimeToEpoch(date, hour * MINUTES_PER_HOUR + minute, zone, disambiguation));
}
/** The wall-clock time of `at` in `zone`, `"14:05"` style per `locale`. A fixed offset is formatted as UTC shifted by it (an engine without offset zones would throw). */
function formatZoneTime(zone, at, locale, options = {
	hour: "numeric",
	minute: "2-digit"
}) {
	const fixed = fixedOffsetMinutes(zone);
	if (fixed !== null) return new Intl.DateTimeFormat(locale, {
		...options,
		timeZone: "UTC"
	}).format(new Date(at.getTime() + fixed * MS_PER_MINUTE));
	return new Intl.DateTimeFormat(locale, {
		...options,
		timeZone: zone
	}).format(at);
}
//#endregion
export { FALLBACK_TIME_ZONES, LEGACY_ZONE_IDS, OTHER_REGION, UTC_ZONE, buildZoneIndex, canonicalZone, detectTimeZone, formatOffset, formatZoneTime, groupByRegion, isValidTimeZone, listTimeZones, searchZones, zoneAbbreviation, zoneCity, zoneLabel, zoneOffsetMinutes, zonedWallTimeToInstant };
