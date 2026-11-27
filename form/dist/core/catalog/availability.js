import { compareTime, parseTime } from "./time.js";
//#region src/core/catalog/availability.ts
/** Day keys in display order (ISO week: Monday first). Canonical list. */
const AVAILABILITY_DAYS = [
	"mon",
	"tue",
	"wed",
	"thu",
	"fri",
	"sat",
	"sun"
];
/** English day names for labels; the field takes `dayLabels` to localize them. */
const AVAILABILITY_DAY_LABELS = {
	mon: "Monday",
	tue: "Tuesday",
	wed: "Wednesday",
	thu: "Thursday",
	fri: "Friday",
	sat: "Saturday",
	sun: "Sunday"
};
/** What {@link availabilityProblem} found. Canonical list. */
const AVAILABILITY_PROBLEMS = [
	"format",
	"order",
	"overlap"
];
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
/** Is `v` a `{ from, to }` pair of strings? */
function isTimeSpan(v) {
	return isRecord(v) && typeof v.from === "string" && typeof v.to === "string";
}
/** The ranges stored for `day`, ignoring malformed entries (an unknown shape never throws). */
function spansOf(value, day) {
	if (!isRecord(value)) return [];
	const list = value[day];
	return Array.isArray(list) ? list.filter(isTimeSpan) : [];
}
/**
* The first problem in a weekly value, scanning days in {@link AVAILABILITY_DAYS} order:
* `format` — a time is not `"HH:mm"`; `order` — a range ends at or before it
* starts; `overlap` — a range starts before an earlier-starting range on the
* same day ends (touching ranges, 09:00–12:00 then 12:00–17:00, are fine).
* `undefined` when the value is valid (an empty or missing value is valid;
* `required` is a separate rule).
*/
function availabilityProblem(value) {
	for (const day of AVAILABILITY_DAYS) {
		const spans = spansOf(value, day);
		for (let i = 0; i < spans.length; i++) {
			if (!parseTime(spans[i].from) || !parseTime(spans[i].to)) return {
				day,
				index: i,
				kind: "format"
			};
			if (compareTime(spans[i].to, spans[i].from) <= 0) return {
				day,
				index: i,
				kind: "order"
			};
		}
		const sorted = spans.map((s, index) => ({
			...s,
			index
		})).toSorted((a, b) => compareTime(a.from, b.from));
		for (let i = 1; i < sorted.length; i++) if (compareTime(sorted[i].from, sorted[i - 1].to) < 0) return {
			day,
			index: sorted[i].index,
			kind: "overlap"
		};
	}
}
/** Number of ranges across the week — "filled" for `required` means at least one. */
function availabilityCount(value) {
	return AVAILABILITY_DAYS.reduce((n, d) => n + spansOf(value, d).length, 0);
}
/** A copy of `value` where every day gets `day`'s ranges (the "copy to all days" action). */
function copyDayToAll(value, day) {
	const source = spansOf(value, day);
	const out = {};
	for (const d of AVAILABILITY_DAYS) out[d] = source.map((s) => ({ ...s }));
	return out;
}
//#endregion
export { AVAILABILITY_DAYS, AVAILABILITY_DAY_LABELS, AVAILABILITY_PROBLEMS, availabilityCount, availabilityProblem, copyDayToAll, isTimeSpan, spansOf };
