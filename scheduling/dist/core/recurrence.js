import { toZoned } from "./zone.js";
import { MAX_RRULE_PERIODS, RECURRENCE_FREQUENCIES, WEEKDAY_CODES, describeRRuleParts, expandRRuleParts, formatRRuleParts, parseRRuleParts } from "@kitora/pickers/core";
//#region src/core/recurrence.ts
/** The frequencies a series can repeat at. */
const FREQUENCIES = RECURRENCE_FREQUENCIES;
/** Parses an RRULE string (`parseRRuleParts`); returns undefined when FREQ is missing or unknown. */
function parseRRule(text) {
	const parts = parseRRuleParts(text);
	if (!parts) return void 0;
	const { until, ...rest } = parts;
	const time = until?.time ?? {
		hour: 0,
		minute: 0,
		second: 0
	};
	return {
		...rest,
		until: until ? until.utc ? new Date(Date.UTC(until.year, until.month - 1, until.day, time.hour, time.minute, time.second)) : new Date(until.year, until.month - 1, until.day, time.hour, time.minute, time.second) : void 0,
		untilUtc: until?.utc ?? false
	};
}
/** The grammar's parts for a rule; UNTIL is written as a DATE-TIME, in UTC when `untilUtc` and `asWritten`. */
function partsOf(rule, asWritten) {
	const { until, untilUtc, ...rest } = rule;
	if (!until) return rest;
	const utc = asWritten && untilUtc === true;
	return {
		...rest,
		until: utc ? {
			year: until.getUTCFullYear(),
			month: until.getUTCMonth() + 1,
			day: until.getUTCDate(),
			time: {
				hour: until.getUTCHours(),
				minute: until.getUTCMinutes(),
				second: until.getUTCSeconds()
			},
			utc: true
		} : {
			year: until.getFullYear(),
			month: until.getMonth() + 1,
			day: until.getDate(),
			time: {
				hour: until.getHours(),
				minute: until.getMinutes(),
				second: until.getSeconds()
			},
			utc: false
		}
	};
}
/** Serialises a rule back to `FREQ=…;…` (no prefix). */
function formatRRule(rule) {
	return formatRRuleParts(partsOf(rule, true));
}
const pad = (n) => String(n).padStart(2, "0");
const isoOf = (d) => `${String(d.getFullYear()).padStart(4, "0")}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/**
* Wall-time starts of a series from `dtstart` (itself wall time; always the first occurrence, as
* RFC 5545 counts it) up to `before`, honouring COUNT and UNTIL.
*/
function expandRRule(rule, dtstart, options) {
	const out = [];
	const until = rule.until && rule.untilUtc && options.timeZone ? toZoned(rule.until, options.timeZone) : rule.until;
	const duration = options.durationMs ?? 0;
	const at = (date) => {
		const [y = 0, m = 1, d = 1] = date.split("-").map(Number);
		return new Date(y, m - 1, d, dtstart.getHours(), dtstart.getMinutes(), dtstart.getSeconds());
	};
	const pastUntil = until ? (date) => at(date).getTime() > until.getTime() : () => false;
	for (const date of expandRRuleParts(partsOf(rule, false), isoOf(dtstart), { pastUntil })) {
		const start = at(date);
		if (start.getTime() < dtstart.getTime()) continue;
		if (start.getTime() >= options.before.getTime()) break;
		if (!options.after || start.getTime() + duration > options.after.getTime()) out.push(start);
	}
	return out;
}
/** A short English summary: "Every 2 weeks on Mon, Wed · 10 times" (`describeRRuleParts`; the UNTIL date as this machine's calendar shows it). */
function describeRRule(rule, locale = "en-US") {
	return describeRRuleParts(partsOf(rule, false), locale);
}
//#endregion
export { FREQUENCIES, MAX_RRULE_PERIODS, WEEKDAY_CODES, describeRRule, expandRRule, formatRRule, parseRRule };
