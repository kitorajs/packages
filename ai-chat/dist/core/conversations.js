import { isoDateAt, zonedWallTimeToInstant } from "@kitora/pickers/core";
//#region src/core/conversations.ts
const DAY_MS = 864e5;
const MONTHS = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
];
/** Start of the day containing `ms`, in `timeZone` (the system's local day when omitted). */
function startOfDay(ms, timeZone) {
	if (timeZone !== void 0) return zonedWallTimeToInstant(isoDateAt(ms, timeZone), 0, 0, timeZone).getTime();
	const d = new Date(ms);
	d.setHours(0, 0, 0, 0);
	return d.getTime();
}
/** The calendar year and month (0-based) of `ms`, in `timeZone` (the system's when omitted). */
function yearMonth(ms, timeZone) {
	if (timeZone === void 0) {
		const d = new Date(ms);
		return {
			year: d.getFullYear(),
			month: d.getMonth()
		};
	}
	const [year, month] = isoDateAt(ms, timeZone).split("-").map(Number);
	return {
		year: year ?? 0,
		month: (month ?? 1) - 1
	};
}
/** Groups (newest first inside each); empty groups are left out. `now` makes it testable; days and months fall in `timeZone` (the system's when omitted). */
function groupConversations(items, now = Date.now(), query = "", timeZone) {
	const q = query.trim().toLowerCase();
	const visible = items.filter((c) => q === "" || c.title.toLowerCase().includes(q) || (c.preview ?? "").toLowerCase().includes(q)).toSorted((a, b) => b.updatedAt - a.updatedAt);
	const today = startOfDay(now, timeZone);
	const buckets = /* @__PURE__ */ new Map();
	const put = (id, label, item) => {
		const bucket = buckets.get(id) ?? {
			label,
			items: []
		};
		bucket.items.push(item);
		buckets.set(id, bucket);
	};
	for (const c of visible) if (c.pinned) put("pinned", "Pinned", c);
	else if (c.updatedAt >= today) put("today", "Today", c);
	else if (c.updatedAt >= today - DAY_MS) put("yesterday", "Yesterday", c);
	else if (c.updatedAt >= today - 7 * DAY_MS) put("week", "Previous 7 days", c);
	else if (c.updatedAt >= today - 30 * DAY_MS) put("month", "Previous 30 days", c);
	else {
		const d = yearMonth(c.updatedAt, timeZone);
		const sameYear = d.year === yearMonth(now, timeZone).year;
		const label = `${MONTHS[d.month] ?? ""}${sameYear ? "" : ` ${d.year}`}`;
		put(`m-${d.year}-${d.month}`, label, c);
	}
	return [...buckets].map(([id, b]) => ({
		id,
		label: b.label,
		items: b.items
	})).toSorted((a, b) => Number(b.id === "pinned") - Number(a.id === "pinned"));
}
//#endregion
export { groupConversations };
