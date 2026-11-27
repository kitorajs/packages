import { addDays, diffDays } from "./time.js";
import { formatDateRange } from "@kitora/pickers/core";
//#region src/core/format.ts
/** The default formatter, on `Intl.DateTimeFormat`. Formatters are built once per call, so memoise the result. */
function intlFormatter(options = {}) {
	const { locale, hour12 } = options;
	const timeFmt = new Intl.DateTimeFormat(locale, {
		hour: "numeric",
		minute: "2-digit",
		hour12
	});
	const hourFmt = new Intl.DateTimeFormat(locale, {
		hour: "numeric",
		minute: hour12 === false ? "2-digit" : void 0,
		hour12
	});
	const weekdayFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
	const shortFmt = new Intl.DateTimeFormat(locale, {
		month: "short",
		day: "numeric"
	});
	const longFmt = new Intl.DateTimeFormat(locale, {
		weekday: "long",
		month: "long",
		day: "numeric"
	});
	const fullFmt = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
	const monthFmt = new Intl.DateTimeFormat(locale, {
		month: "long",
		year: "numeric"
	});
	const oneDayFmt = new Intl.DateTimeFormat(locale, {
		weekday: "long",
		month: "short",
		day: "numeric",
		year: "numeric"
	});
	const spanFmt = new Intl.DateTimeFormat(locale, {
		month: "short",
		day: "numeric",
		year: "numeric"
	});
	return {
		time: (d) => timeFmt.format(d),
		hour: (d) => hourFmt.format(d),
		weekday: (d) => weekdayFmt.format(d),
		shortDate: (d) => shortFmt.format(d),
		longDate: (d) => longFmt.format(d),
		fullDate: (d) => fullFmt.format(d),
		title: (view, date, range) => {
			if (view === "month") return monthFmt.format(date);
			const last = addDays(range.end, -1);
			if (diffDays(range.start, last) === 0) return oneDayFmt.format(range.start);
			return formatDateRange(spanFmt, range.start, last);
		}
	};
}
//#endregion
export { intlFormatter };
