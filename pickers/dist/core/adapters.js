import { formatIsoDate, formatMonthYear, weekdayLabels } from "./date.js";
import { detectTimeZone, listTimeZones } from "./timezone.js";
import { commitNumber, intlNumberFormatter } from "@kitora/primitives/core";
//#region src/core/adapters.ts
/** Cache of day-number formatters per locale: a calendar asks for 42 numbers per render. */
const numberFormats = /* @__PURE__ */ new Map();
function dayNumberFormat(locale) {
	const key = locale ?? "";
	const hit = numberFormats.get(key);
	if (hit) return hit;
	const made = new Intl.NumberFormat(locale, { useGrouping: false });
	numberFormats.set(key, made);
	return made;
}
/** The default formatter: Intl month captions, narrow weekday headers, locale numerals, full-date labels. */
const intlCalendarFormatter = {
	monthYear: (month, locale) => formatMonthYear(month, locale),
	weekdays: (locale, weekStart) => weekdayLabels(locale, weekStart),
	dayNumber: (day, locale) => dayNumberFormat(locale).format(day),
	dayLabel: (iso, locale) => formatIsoDate(iso, locale, { dateStyle: "full" })
};
/** The default zone source: `Intl.supportedValuesOf("timeZone")` (with a fallback list) and the host's zone. */
const intlTimeZoneSource = {
	list: () => listTimeZones(),
	detect: () => detectTimeZone()
};
/** A fixed zone list, for a host that only offers its offices or its customers' regions. */
function staticTimeZoneSource(zones, detected = null) {
	return {
		list: () => zones,
		detect: () => detected
	};
}
//#endregion
export { commitNumber, intlCalendarFormatter, intlNumberFormatter, intlTimeZoneSource, staticTimeZoneSource };
