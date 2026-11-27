import { isoDateAt, zonedWallTimeToInstant } from "@kitora/pickers/core";
//#region src/core/inbox.ts
/** The default storage: keeps nothing, so the seed is the inbox on every load. */
function memoryInboxStorage() {
	return {
		load: () => void 0,
		save: () => {}
	};
}
function isNotification(x) {
	if (typeof x !== "object" || x === null) return false;
	const r = { ...x };
	return typeof r.id === "string" && typeof r.title === "string" && typeof r.group === "string" && typeof r.createdAt === "number" && typeof r.read === "boolean";
}
/**
* An {@link InboxStorage} over any {@link KeyValueStorage}, as JSON under one
* key. Unreadable or foreign data reads as "nothing saved" (the seed wins)
* rather than throwing, and a failing write (quota, private mode) is dropped:
* an inbox that cannot persist still works for the session.
*/
function keyValueInboxStorage(storage, key) {
	return {
		load: () => {
			try {
				const raw = storage.getItem(key);
				if (raw === null) return void 0;
				const parsed = JSON.parse(raw);
				return Array.isArray(parsed) ? parsed.filter(isNotification) : void 0;
			} catch {
				return;
			}
		},
		save: (items) => {
			try {
				storage.setItem(key, JSON.stringify(items));
			} catch {}
		}
	};
}
/** Feeds every notification a source pushes into the store; returns the disconnect. */
function connectInbox(store, source) {
	return source.connect((n) => store.add(n));
}
/** Newest first: the order every view of the inbox uses. */
function sortNewest(items) {
	return items.toSorted((a, b) => b.createdAt - a.createdAt);
}
/**
* A notification store. `initial` seeds it when the storage has nothing saved;
* once the storage has a saved list, that list wins (a read stays read after a reload).
*/
function createInboxStore(initial = [], options = {}) {
	const storage = options.storage ?? memoryInboxStorage();
	let items = sortNewest(storage.load() ?? initial);
	const listeners = /* @__PURE__ */ new Set();
	const set = (next) => {
		items = next;
		storage.save(items);
		for (const l of listeners) l();
	};
	return {
		getSnapshot: () => items,
		subscribe: (listener) => {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		add: (n) => set(sortNewest([n, ...items.filter((x) => x.id !== n.id)])),
		markRead: (id, read = true) => {
			if (items.some((x) => x.id === id && x.read !== read)) set(items.map((x) => x.id === id ? {
				...x,
				read
			} : x));
		},
		markAllRead: (group) => {
			if (items.some((x) => !x.read && (group === void 0 || x.group === group))) set(items.map((x) => group === void 0 || x.group === group ? {
				...x,
				read: true
			} : x));
		},
		remove: (id) => set(items.filter((x) => x.id !== id)),
		clear: () => set([])
	};
}
/** How many notifications are unread, in all groups or only in `group`. */
function unreadCount(items, group) {
	return items.reduce((n, x) => !x.read && (group === void 0 || x.group === group) ? n + 1 : n, 0);
}
/** The bell badge text: nothing at 0, the number up to `max`, then `max+`. */
function badgeLabel(count, max = 99) {
	if (count <= 0) return "";
	return count > max ? `${max}+` : String(count);
}
/** The day buckets {@link groupByDay} sorts notifications into, newest first. */
const DAY_GROUPS = [
	"Today",
	"Yesterday",
	"This week",
	"Earlier"
];
const DAY_MS = 864e5;
/** Start of the day containing `ms`, in `timeZone` (the system's local day when omitted). */
function startOfDay(ms, timeZone) {
	if (timeZone !== void 0) return zonedWallTimeToInstant(isoDateAt(ms, timeZone), 0, 0, timeZone).getTime();
	const d = new Date(ms);
	d.setHours(0, 0, 0, 0);
	return d.getTime();
}
/** Buckets newest-first notifications into Today / Yesterday / This week / Earlier, dropping empty buckets; days in `timeZone` (the system's when omitted). */
function groupByDay(items, now, timeZone) {
	const today = startOfDay(now, timeZone);
	const bucket = (ms) => {
		if (ms >= today) return "Today";
		if (ms >= today - DAY_MS) return "Yesterday";
		return ms >= today - 6 * DAY_MS ? "This week" : "Earlier";
	};
	const groups = /* @__PURE__ */ new Map();
	for (const x of sortNewest(items)) {
		const label = bucket(x.createdAt);
		const list = groups.get(label) ?? [];
		list.push(x);
		groups.set(label, list);
	}
	return DAY_GROUPS.flatMap((label) => {
		const list = groups.get(label);
		return list ? [{
			label,
			items: list
		}] : [];
	});
}
/** "now", "5m", "3h", "2d", then a short date (in `locale` and `timeZone`, the runtime's when omitted): the compact relative time the centre shows. */
function relativeTime(ms, now, locale, timeZone) {
	const s = Math.max(0, Math.round((now - ms) / 1e3));
	if (s < 45) return "now";
	if (s < 3600) return `${Math.round(s / 60)}m`;
	if (s < 86400) return `${Math.round(s / 3600)}h`;
	if (s < 604800) return `${Math.round(s / 86400)}d`;
	return new Date(ms).toLocaleDateString(locale, {
		month: "short",
		day: "numeric",
		timeZone
	});
}
//#endregion
export { DAY_GROUPS, badgeLabel, connectInbox, createInboxStore, groupByDay, keyValueInboxStorage, memoryInboxStorage, relativeTime, unreadCount };
