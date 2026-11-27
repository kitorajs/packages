import { dayLabel, relativeTime, timeLabel } from "./timeline.js";
//#region src/core/formatters.ts
/** Human file size: 1.2 KB, 3.4 MB. */
function formatBytes(n) {
	if (n < 1024) return `${n} B`;
	if (n < 1048576) return `${(n / 1024).toFixed(1)} KB`;
	return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
/** The kit's formatters, on the runtime's default locale. */
const DEFAULT_FORMATTERS = {
	time: (ms) => timeLabel(ms),
	day: (dayStart, now) => dayLabel(dayStart, now),
	relative: (ms, now) => relativeTime(ms, now),
	bytes: formatBytes
};
/** The default formatters bound to one BCP 47 locale (the cheap way to localise every label), and optionally to a time zone. */
function localeFormatters(locale, timeZone) {
	return {
		time: (ms) => timeLabel(ms, locale, timeZone),
		day: (dayStart, now) => dayLabel(dayStart, now, locale, timeZone),
		relative: (ms, now) => relativeTime(ms, now, locale, timeZone),
		bytes: formatBytes
	};
}
//#endregion
export { DEFAULT_FORMATTERS, formatBytes, localeFormatters };
