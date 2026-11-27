//#region src/dom/environment.ts
/** Fallback when the runtime cannot tell (SSR, locked-down browsers). */
const FALLBACK_TIME_ZONE = "UTC";
/** A short list for runtimes without `Intl.supportedValuesOf`. */
const COMMON_TIME_ZONES = [
	"America/Los_Angeles",
	"America/Denver",
	"America/Chicago",
	"America/New_York",
	"America/Sao_Paulo",
	"Europe/London",
	"Europe/Berlin",
	"Europe/Helsinki",
	"Africa/Nairobi",
	"Asia/Dubai",
	"Asia/Kolkata",
	"Asia/Singapore",
	"Asia/Tokyo",
	"Australia/Sydney",
	"Pacific/Auckland",
	"UTC"
];
/** The viewer's IANA zone from Intl. */
function localTimeZone() {
	try {
		return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
	} catch {
		return "UTC";
	}
}
/** Every zone the runtime supports, or the common list. */
function supportedTimeZones() {
	try {
		const all = Intl.supportedValuesOf("timeZone");
		return all.includes("UTC") ? all : [...all, "UTC"];
	} catch {
		return COMMON_TIME_ZONES;
	}
}
/** The viewer's preferred locale, or undefined (Intl then uses its default). */
function localLocale() {
	return typeof navigator === "undefined" ? void 0 : navigator.language;
}
//#endregion
export { COMMON_TIME_ZONES, FALLBACK_TIME_ZONE, localLocale, localTimeZone, supportedTimeZones };
