import { DAY_MINUTES, addDays, addMinutes, clamp, diffDays, snap, startOfDay } from "./time.js";
import { fromZoned } from "./zone.js";
//#region src/core/edit.ts
/** How a change to one occurrence of a repeating event lands. */
const EDIT_SCOPES = ["occurrence", "series"];
/** What the user did to an occurrence. */
const CHANGE_KINDS = [
	"move",
	"resize-start",
	"resize-end",
	"keyboard"
];
function toInstant(wall, allDay, timeZone) {
	return allDay ? startOfDay(wall) : fromZoned(wall, timeZone);
}
/**
* Folds a change into the stored events. A one-off event is rewritten in place. For a repeating
* event, `series` shifts the whole series by the same offset (and takes the new duration), while
* `occurrence` adds an EXDATE to the series and adds a detached copy with id `<id>~<original ISO>`.
*/
function applyEventChange(events, change, options) {
	const { occurrence } = change;
	const source = occurrence.event;
	const start = toInstant(change.start, change.allDay, options.timeZone);
	const end = change.allDay ? startOfDay(change.end) : fromZoned(change.end, options.timeZone);
	const resource = change.resourceId === void 0 ? {} : { resourceId: change.resourceId };
	if (!occurrence.recurring) return events.map((e) => e.id === source.id ? {
		...e,
		start,
		end,
		allDay: change.allDay,
		...resource
	} : e);
	if ((options.scope ?? "series") === "series") {
		const offset = start.getTime() - occurrence.originalStart.getTime();
		const nextStart = change.allDay ? addDays(source.start, diffDays(occurrence.originalStart, start)) : new Date(source.start.getTime() + offset);
		const nextEnd = new Date(nextStart.getTime() + (end.getTime() - start.getTime()));
		return events.map((e) => e.id === source.id ? {
			...e,
			start: nextStart,
			end: nextEnd,
			allDay: change.allDay,
			...resource
		} : e);
	}
	const detached = {
		...source,
		id: `${source.id}~${occurrence.originalStart.toISOString()}`,
		start,
		end,
		allDay: change.allDay,
		rrule: void 0,
		exdates: void 0,
		...resource
	};
	return [...events.map((e) => e.id === source.id ? {
		...e,
		exdates: [...e.exdates ?? [], occurrence.originalStart]
	} : e), detached];
}
/** Removes one occurrence (EXDATE) or the whole event. */
function removeOccurrence(events, occurrence, scope = "series") {
	if (!occurrence.recurring || scope === "series") return events.filter((e) => e.id !== occurrence.event.id);
	return events.map((e) => e.id === occurrence.event.id ? {
		...e,
		exdates: [...e.exdates ?? [], occurrence.originalStart]
	} : e);
}
/** Shifts a wall range by whole minutes, keeping its duration. */
function moveRange(start, end, deltaMinutes) {
	return {
		start: addMinutes(start, deltaMinutes),
		end: addMinutes(end, deltaMinutes)
	};
}
/** Shifts a wall range by whole days, keeping wall-clock times. */
function moveRangeDays(start, end, deltaDays) {
	return {
		start: addDays(start, deltaDays),
		end: addDays(end, deltaDays)
	};
}
/** Drags one edge to `to`, never letting the range shrink below `minMinutes` or invert. */
function resizeRange(start, end, edge, to, minMinutes) {
	if (edge === "end") return {
		start,
		end: new Date(Math.max(to.getTime(), addMinutes(start, minMinutes).getTime()))
	};
	return {
		start: new Date(Math.min(to.getTime(), addMinutes(end, -minMinutes).getTime())),
		end
	};
}
/** The range between two pointed-at slots, in either drag direction; each point is a slot start. */
function rangeBetween(a, b, slotMinutes) {
	const [lo, hi] = a <= b ? [a, b] : [b, a];
	return {
		start: lo,
		end: addMinutes(hi, slotMinutes)
	};
}
/** A vertical pixel offset in a day column → snapped minute of the day. */
function minuteAtOffset(offsetPx, pxPerMinute, snapMinutes, startMinute = 0, endMinute = DAY_MINUTES) {
	return clamp(snap(startMinute + offsetPx / pxPerMinute, snapMinutes), startMinute, endMinute);
}
/** Floors a minute offset to its slot, for picking the slot under the pointer. */
function slotAtOffset(offsetPx, pxPerMinute, slotMinutes, startMinute = 0, endMinute = DAY_MINUTES) {
	return clamp(Math.floor((startMinute + offsetPx / pxPerMinute) / slotMinutes) * slotMinutes, startMinute, endMinute - slotMinutes);
}
//#endregion
export { CHANGE_KINDS, EDIT_SCOPES, applyEventChange, minuteAtOffset, moveRange, moveRangeDays, rangeBetween, removeOccurrence, resizeRange, slotAtOffset };
