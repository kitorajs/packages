import { dayKey, overlaps } from "./time.js";
import { fromZoned, toZoned } from "./zone.js";
import { expandRRule, parseRRule } from "./recurrence.js";
//#region src/core/occurrences.ts
/**
* An occurrence's key: the event id and where the occurrence started. A timed start is an instant (its ISO string); an
* all-day start is a floating date, keyed by its day (`2026-11-19`) so the key is the same whatever the zone of the
* machine that expands it (a server render and the browser that hydrates it).
*/
function occurrenceKey(id, originalStart, allDay) {
	return `${id}@${allDay ? dayKey(originalStart) : originalStart.toISOString()}`;
}
/** Every occurrence touching the range, sorted by start then longest first. */
function expandEvents(events, range) {
	const out = [];
	for (const event of events) {
		const allDay = event.allDay === true;
		const durationMs = Math.max(0, event.end.getTime() - event.start.getTime());
		const rule = event.rrule ? parseRRule(event.rrule) : void 0;
		if (!rule) {
			const start = allDay ? event.start : toZoned(event.start, range.timeZone);
			const end = allDay ? event.end : toZoned(event.end, range.timeZone);
			if (overlaps(start, end, range.start, range.end) || durationMs === 0 && start >= range.start && start < range.end) out.push({
				key: occurrenceKey(event.id, event.start, allDay),
				event,
				start,
				end,
				allDay,
				originalStart: event.start,
				recurring: false
			});
			continue;
		}
		const seriesZone = event.timeZone ?? range.timeZone;
		const excluded = new Set((event.exdates ?? []).map((d) => d.getTime()));
		const pad = 1296e5;
		const dtstart = allDay ? event.start : toZoned(event.start, seriesZone);
		const before = allDay ? range.end : toZoned(new Date(fromZoned(range.end, range.timeZone).getTime() + pad), seriesZone);
		const after = allDay ? range.start : toZoned(/* @__PURE__ */ new Date(fromZoned(range.start, range.timeZone).getTime() - pad), seriesZone);
		for (const wall of expandRRule(rule, dtstart, {
			before,
			after,
			durationMs,
			timeZone: seriesZone
		})) {
			const original = allDay ? wall : fromZoned(wall, seriesZone);
			if (excluded.has(original.getTime())) continue;
			const start = allDay ? wall : toZoned(original, range.timeZone);
			const end = allDay ? new Date(wall.getTime() + durationMs) : toZoned(new Date(original.getTime() + durationMs), range.timeZone);
			if (!overlaps(start, end, range.start, range.end)) continue;
			out.push({
				key: occurrenceKey(event.id, original, allDay),
				event,
				start,
				end,
				allDay,
				originalStart: original,
				recurring: true
			});
		}
	}
	return out.toSorted(compareOccurrences);
}
/** Start ascending, then longer first, then title: the order every view lays out in. */
function compareOccurrences(a, b) {
	return a.start.getTime() - b.start.getTime() || b.end.getTime() - b.start.getTime() - (a.end.getTime() - a.start.getTime()) || a.event.title.localeCompare(b.event.title);
}
//#endregion
export { compareOccurrences, expandEvents };
