"use client";
import { isoDateTime, toDate } from "../core/format.js";
import { useDisplayAdapters } from "../react/adapters.js";
import { useRelativeClock } from "../react/clock.js";
import { jsx } from "react/jsx-runtime";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
//#region src/ui/format.tsx
const render = (text, children) => children ? children(text) : text;
/** A number in the locale: decimal, currency, percent, unit or compact. Tabular figures. */
function FormatNumber({ value, options, locale, className, children }) {
	const { formatters } = useDisplayAdapters();
	return /* @__PURE__ */ jsx("span", {
		className: cn("tabular-nums", className),
		"data-format": "number",
		children: render(formatters.number(value, options, locale), children)
	});
}
/** A file or transfer size: `1.5 MiB`, `1.5 MB`. */
function FormatBytes({ value, units, maximumFractionDigits, unitDisplay, locale, className, children }) {
	const { formatters } = useDisplayAdapters();
	return /* @__PURE__ */ jsx("span", {
		className: cn("tabular-nums", className),
		"data-format": "bytes",
		children: render(formatters.bytes(value, {
			units,
			maximumFractionDigits,
			unitDisplay
		}, locale), children)
	});
}
/** Picks the `Intl.DateTimeFormat` options from the shorthand styles, or `options` when given. */
function dateOptions(dateStyle, timeStyle, options, timeZone) {
	if (options) return timeZone ? {
		...options,
		timeZone
	} : options;
	if (dateStyle === void 0 && timeStyle === void 0) return timeZone ? {
		dateStyle: "medium",
		timeZone
	} : void 0;
	return {
		dateStyle,
		timeStyle,
		timeZone
	};
}
/** A date and/or time as `<time dateTime>`; an invalid date renders `—` with no `dateTime`. */
function FormatDate({ value, dateStyle, timeStyle, options, timeZone, locale, className, children }) {
	const { formatters } = useDisplayAdapters();
	const date = toDate(value);
	const text = date ? formatters.date(date, dateOptions(dateStyle, timeStyle, options, timeZone), locale) : "—";
	return /* @__PURE__ */ jsx("time", {
		dateTime: isoDateTime(value),
		className: cn("tabular-nums", className),
		"data-format": "date",
		children: render(text, children)
	});
}
/** The absolute form a relative time shows before it has a clock and in its tooltip. */
const ABSOLUTE_OPTIONS = {
	dateStyle: "medium",
	timeStyle: "short"
};
/**
* `3 min. ago`, `in 2 days`, as `<time dateTime title={absolute}>`. Without `now` the server and
* the first browser render show the absolute date, so hydration matches; the relative text
* replaces it once mounted and stays current while `live`.
*/
function RelativeTime({ value, now, live, absoluteOptions = ABSOLUTE_OPTIONS, locale, className, children }) {
	const { formatters } = useDisplayAdapters();
	const date = toDate(value);
	const clock = useRelativeClock(date ? date.getTime() : null, {
		now,
		live
	});
	const absolute = date ? formatters.date(date, absoluteOptions, locale) : "—";
	const text = date && clock !== null ? formatters.relativeTime(date, new Date(clock), locale) : absolute;
	return /* @__PURE__ */ jsx(IconName, {
		label: absolute,
		hint: true,
		children: /* @__PURE__ */ jsx("time", {
			dateTime: isoDateTime(value),
			className: cn("tabular-nums", className),
			"data-format": "relative",
			"data-live": live ?? now === void 0 ? "" : void 0,
			"data-relative": clock !== null ? "" : void 0,
			children: render(text, children)
		})
	});
}
//#endregion
export { FormatBytes, FormatDate, FormatNumber, RelativeTime };
