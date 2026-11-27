import { addDays, addMonths, startOfMonth, startOfWeek, weekdayOf } from "./date.js";
import { formatInstant, isoDateAt, parseToEpoch, wallClockAt, zonedDateTimeToEpoch } from "./zone.js";
//#region src/core/slots.ts
/** The meeting lengths most booking pages offer. */
const DEFAULT_DURATIONS = [
	15,
	30,
	45,
	60
];
/** The longest default step between starts: a two-hour meeting still starts on every half hour. */
const DEFAULT_STEP_CAP = 30;
/** One minute and one day in ms. */
const MINUTE_MS = 6e4;
/** One day in ms. */
const DAY_MS = 864e5;
const MINUTES_PER_HOUR = 60;
const DAYS_IN_WEEK = 7;
/** Parse "09:30" into minutes from midnight. */
function hm(value) {
	const [h = "0", m = "0"] = value.split(":");
	return Number(h) * MINUTES_PER_HOUR + Number(m);
}
/** Weekly hours from a compact map: `{ 1: [["09:00", "17:00"]], ... }`. */
function weeklyHours(byDay) {
	return Array.from({ length: DAYS_IN_WEEK }, (_, d) => (byDay[d] ?? []).map(([s, e]) => ({
		start: hm(s),
		end: hm(e)
	})));
}
/** The host's open windows on one host-local date, as instants (a window across a DST change is as long as the clocks make it). */
function windowsOn(availability, hostDate) {
	return (availability.overrides?.[hostDate] ?? availability.weekly[weekdayOf(hostDate)] ?? []).map((r) => ({
		start: zonedDateTimeToEpoch(hostDate, r.start, availability.timeZone),
		end: zonedDateTimeToEpoch(hostDate, r.end, availability.timeZone)
	}));
}
function overlaps(a, b) {
	return a.start < b.end && b.start < a.end;
}
/**
* Bookable slots on `viewerDate` in `viewerTimeZone` (see the file header for
* the rules). Walks the host-local dates that can touch the invitee's day (a
* day either side covers every offset), steps through each open window, and
* keeps the starts that pass every rule, sorted.
*/
function slotsForDay(input) {
	const { availability, viewerDate, viewerTimeZone, rules, now } = input;
	const dayStart = zonedDateTimeToEpoch(viewerDate, 0, viewerTimeZone);
	const dayEnd = zonedDateTimeToEpoch(addDays(viewerDate, 1), 0, viewerTimeZone);
	const duration = rules.duration * MINUTE_MS;
	const step = (rules.step ?? Math.min(rules.duration, 30)) * MINUTE_MS;
	const buffer = (rules.bufferMinutes ?? 0) * MINUTE_MS;
	const earliest = now + (rules.minNoticeMinutes ?? 0) * MINUTE_MS;
	const latest = rules.horizonDays === void 0 ? Number.POSITIVE_INFINITY : now + rules.horizonDays * DAY_MS;
	const seats = Math.max(1, availability.seats ?? 1);
	const widen = (b) => ({
		start: b.start - buffer,
		end: b.end + buffer
	});
	const busy = (input.busy ?? []).map(widen);
	const bookings = input.bookings ?? [];
	const hostCenter = isoDateAt(dayStart, availability.timeZone);
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const hostDate of [
		addDays(hostCenter, -1),
		hostCenter,
		addDays(hostCenter, 1)
	]) {
		if (rules.maxPerDay !== void 0 && bookings.filter((b) => isoDateAt(b.start, availability.timeZone) === hostDate).length >= rules.maxPerDay) continue;
		for (const w of windowsOn(availability, hostDate)) for (let start = w.start; start + duration <= w.end; start += step) {
			const slot = {
				start,
				end: start + duration
			};
			if (start < dayStart || start >= dayEnd || start < earliest || start > latest || seen.has(start)) continue;
			if (busy.some((b) => overlaps(b, slot))) continue;
			const taken = bookings.filter((b) => b.start === start).length;
			if (taken >= seats || bookings.some((b) => b.start !== start && overlaps(widen(b), slot))) continue;
			seen.add(start);
			out.push({
				id: String(start),
				...slot,
				remaining: seats - taken
			});
		}
	}
	return out.toSorted((a, b) => a.start - b.start);
}
/** Which dates of a list have at least one slot (for greying calendar days). */
function availableDates(input) {
	const { dates, ...rest } = input;
	return new Set(dates.filter((viewerDate) => slotsForDay({
		...rest,
		viewerDate
	}).length > 0));
}
/** The parts of a day slots are grouped by, each up to (not including) `until` minutes of the invitee's clock. Labels are in the pickers catalog. */
const SLOT_DAY_PARTS = [
	{
		id: "morning",
		until: 720
	},
	{
		id: "afternoon",
		until: 1020
	},
	{
		id: "evening",
		until: 1440
	}
];
/** The minutes of the day an instant reads in a zone. */
function minutesInZone(epoch, timeZone) {
	const w = wallClockAt(epoch, timeZone);
	return w.hour * MINUTES_PER_HOUR + w.minute;
}
/** The day part an instant falls in, on the invitee's clock. */
function dayPartOf(epoch, timeZone) {
	const minutes = minutesInZone(epoch, timeZone);
	return SLOT_DAY_PARTS.find((p) => minutes < p.until)?.id ?? "evening";
}
/** Slots split into morning / afternoon / evening by the invitee's clock, empty parts left out, order kept. */
function groupSlotsByDayPart(slots, timeZone) {
	return SLOT_DAY_PARTS.map((p) => ({
		part: p.id,
		slots: slots.filter((s) => dayPartOf(s.start, timeZone) === p.id)
	})).filter((g) => g.slots.length > 0);
}
/** A slot as the picker's value (two `Z` instants). */
function slotValueOf(slot) {
	return {
		start: formatInstant(slot.start),
		end: formatInstant(slot.end)
	};
}
/** A value back to a slot (any instant string `parseToEpoch` reads); null when either end is unreadable or the end is not after the start. */
function slotFromValue(value) {
	if (!value) return null;
	const start = parseToEpoch(value.start);
	const end = parseToEpoch(value.end);
	if (start === null || end === null || end <= start) return null;
	return {
		id: String(start),
		start,
		end
	};
}
/** The pages a slot picker shows: a month or a week. */
const SLOT_PAGE_UNITS = ["month", "week"];
/** The first day of the page holding `date`: the 1st of its month, or its week's first day. */
function slotPageOf(date, unit, weekStart) {
	return unit === "month" ? startOfMonth(date) : startOfWeek(date, weekStart);
}
/** The page `delta` pages from `page` (negative goes back). */
function addSlotPages(page, unit, delta) {
	return unit === "month" ? addMonths(startOfMonth(page), delta) : addDays(page, delta * DAYS_IN_WEEK);
}
/** The days of a page, first to last. */
function slotPageDays(page, unit) {
	const end = addSlotPages(page, unit, 1);
	const days = [];
	for (let d = page; d < end; d = addDays(d, 1)) days.push(d);
	return days;
}
/** The instants a page covers in a zone: its first day's midnight to the next page's. */
function slotPageRange(page, unit, timeZone) {
	return {
		start: zonedDateTimeToEpoch(page, 0, timeZone),
		end: zonedDateTimeToEpoch(addSlotPages(page, unit, 1), 0, timeZone)
	};
}
/**
* How far the page search goes on its own looking for a page with a slot,
* when the host names no month (the opening page) or the invitee asks for the
* next available time: a year of months, or a quarter of weeks. Past it the
* search gives up (see {@link firstSlotPageStep}).
*/
const MAX_AUTO_MONTHS = 12;
/** How many weeks the page search looks ahead on its own (a quarter); see `MAX_AUTO_MONTHS`. */
const MAX_AUTO_WEEKS = 13;
/** The page search's limit per page unit: `MAX_AUTO_MONTHS` months or `MAX_AUTO_WEEKS` weeks. */
const MAX_AUTO_PAGES = {
	month: 12,
	week: 13
};
/**
* One step of the page search, pure so it can be tested with a fixed clock:
* stay on a page with a slot (`done`), or page forward one, or, once the next
* page would pass the horizon (`horizonDays` from `now`, read in `timeZone`)
* or the cap ({@link MAX_AUTO_PAGES} from today's page), go back `home` and
* stop (`found: false`).
*/
function firstSlotPageStep(input) {
	const { shown, hasSlot, home, unit, weekStart, today, now, timeZone, horizonDays } = input;
	if (hasSlot) return {
		page: shown,
		done: true,
		found: true
	};
	const next = addSlotPages(shown, unit, 1);
	const cap = addSlotPages(slotPageOf(today, unit, weekStart), unit, MAX_AUTO_PAGES[unit]);
	if (next > (horizonDays === void 0 ? cap : slotPageOf(isoDateAt(now + horizonDays * 864e5, timeZone), unit, weekStart)) || next > cap) return {
		page: home,
		done: true,
		found: false
	};
	return {
		page: next,
		done: false,
		found: false
	};
}
/** Intl options of a slot's time: hour and minute on the invitee's clock, 12 or 24 hours. */
function slotTimeFormatOptions(timeZone, hourCycle) {
	return {
		hour: "numeric",
		minute: "2-digit",
		timeZone,
		...hourCycle === void 0 ? {} : { hourCycle: hourCycle === 12 ? "h12" : "h23" }
	};
}
const timeFormats = /* @__PURE__ */ new Map();
/** "9:00 AM" or "09:00": an instant on the invitee's clock (the formatter is cached per locale, zone and cycle). */
function formatSlotTime(epoch, timeZone, locale, hourCycle) {
	const key = `${locale ?? ""}|${timeZone}|${hourCycle ?? ""}`;
	let f = timeFormats.get(key);
	if (!f) {
		f = new Intl.DateTimeFormat(locale, slotTimeFormatOptions(timeZone, hourCycle));
		timeFormats.set(key, f);
	}
	return f.format(new Date(epoch));
}
/** The keys a slot grid answers (Left / Right are mirrored under RTL by the caller's `rtl`). */
const SLOT_GRID_KEYS = [
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End"
];
/**
* The arrow-key maths of a slot grid: columns of different lengths (one per
* day in the week layout; one column in the month layout's list). Up / Down
* move within a column and stop at its ends; Left / Right go to the nearest
* non-empty column that way, at the same row or its last; Home / End go to the
* column's first and last slot. Null when the key goes nowhere.
*/
function moveSlotFocus(lengths, at, key, rtl = false) {
	const length = lengths[at.column] ?? 0;
	switch (key) {
		case "ArrowUp": return at.row > 0 ? {
			column: at.column,
			row: at.row - 1
		} : null;
		case "ArrowDown": return at.row < length - 1 ? {
			column: at.column,
			row: at.row + 1
		} : null;
		case "Home": return length > 0 && at.row !== 0 ? {
			column: at.column,
			row: 0
		} : null;
		case "End": return length > 0 && at.row !== length - 1 ? {
			column: at.column,
			row: length - 1
		} : null;
		case "ArrowLeft":
		case "ArrowRight": {
			const dir = key === "ArrowRight" !== rtl ? 1 : -1;
			for (let c = at.column + dir; c >= 0 && c < lengths.length; c += dir) {
				const n = lengths[c] ?? 0;
				if (n > 0) return {
					column: c,
					row: Math.min(at.row, n - 1)
				};
			}
			return null;
		}
	}
}
//#endregion
export { DAY_MS, DEFAULT_DURATIONS, DEFAULT_STEP_CAP, MAX_AUTO_MONTHS, MAX_AUTO_PAGES, MAX_AUTO_WEEKS, MINUTE_MS, SLOT_DAY_PARTS, SLOT_GRID_KEYS, SLOT_PAGE_UNITS, addSlotPages, availableDates, dayPartOf, firstSlotPageStep, formatSlotTime, groupSlotsByDayPart, hm, minutesInZone, moveSlotFocus, slotFromValue, slotPageDays, slotPageOf, slotPageRange, slotTimeFormatOptions, slotValueOf, slotsForDay, weeklyHours, windowsOn };
