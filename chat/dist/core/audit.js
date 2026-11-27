import { startOfDay } from "./timeline.js";
//#region src/core/audit.ts
/** The closed set of change kinds a diff row can be. */
const CHANGE_KINDS = [
	"added",
	"removed",
	"changed"
];
function isObject(v) {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}
function same(a, b) {
	return JSON.stringify(a) === JSON.stringify(b);
}
/**
* Field-level changes between two snapshots, walking nested objects into dotted paths. Arrays
* compare as whole values (an audit row reads "tags: [a, b] → [a, c]", not per-index noise).
* A create (no `before`) lists every field as added; a delete lists every field as removed.
*/
function diffRecords(before, after, prefix = "") {
	const keys = [.../* @__PURE__ */ new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])];
	const out = [];
	for (const key of keys) {
		const path = prefix ? `${prefix}.${key}` : key;
		const b = before?.[key];
		const a = after?.[key];
		const hasB = before !== void 0 && key in before;
		const hasA = after !== void 0 && key in after;
		if (hasB && hasA && isObject(b) && isObject(a)) out.push(...diffRecords(b, a, path));
		else if (!hasB && hasA) out.push({
			path,
			kind: "added",
			after: a
		});
		else if (hasB && !hasA) out.push({
			path,
			kind: "removed",
			before: b
		});
		else if (!same(b, a)) out.push({
			path,
			kind: "changed",
			before: b,
			after: a
		});
	}
	return out;
}
/** One value as a short single-line string for a diff cell. */
function formatAuditValue(v) {
	if (v === void 0) return "—";
	if (v === null) return "null";
	if (typeof v === "string") return v;
	return JSON.stringify(v);
}
/** Entries matching every set facet of the filter, newest first. */
function filterAudit(entries, filter, actorName = (id) => id) {
	const q = filter.query?.trim().toLowerCase();
	return entries.filter((e) => {
		if (filter.actorIds?.length && !filter.actorIds.includes(e.actorId)) return false;
		if (filter.actions?.length && !filter.actions.some((a) => e.action === a || e.action.startsWith(`${a}.`))) return false;
		if (filter.resourceTypes?.length && !filter.resourceTypes.includes(e.resourceType)) return false;
		if (filter.from !== void 0 && e.at < filter.from) return false;
		if (filter.to !== void 0 && e.at > filter.to) return false;
		if (q) {
			if (![
				e.action,
				e.resourceType,
				e.resourceId,
				e.resourceLabel ?? "",
				e.actorId,
				actorName(e.actorId),
				e.ip ?? ""
			].join(" ").toLowerCase().includes(q)) return false;
		}
		return true;
	}).toSorted((a, b) => b.at - a.at);
}
/** The distinct top-level action groups (`user`, `billing`) across entries, for the filter menu. */
function actionGroups(entries) {
	return [...new Set(entries.map((e) => e.action.split(".")[0] ?? e.action))].toSorted();
}
/** Activity events bucketed by local day, newest day first, for a feed with day headings. */
function groupActivityByDay(events, timeZone) {
	const buckets = /* @__PURE__ */ new Map();
	for (const e of events.toSorted((a, b) => b.at - a.at)) {
		const key = startOfDay(e.at, timeZone);
		const list = buckets.get(key) ?? [];
		list.push(e);
		buckets.set(key, list);
	}
	return [...buckets.entries()].map(([dayStart, list]) => ({
		dayStart,
		events: list
	}));
}
//#endregion
export { CHANGE_KINDS, actionGroups, diffRecords, filterAudit, formatAuditValue, groupActivityByDay };
