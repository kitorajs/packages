import { dayBounds } from "./filters/controls/calendar-day.js";
//#region src/in-memory-adapter.ts
/**
* Reference adapter — applies search / filters / sort / pagination over a
* plain array. Use as a stand-in for prototyping or as a pattern reference
* when wiring a real backend.
*/
function createInMemoryAdapter(options) {
	const { initial, getRowId = (r) => String(r.id ?? ""), filterFields, search, sortOptions, searchKeys, latencyMs = 0, getChildren, hasChildren } = options;
	let rows = [...initial];
	const dateFieldIds = new Set((filterFields ?? []).filter((f) => f.type === "date").map((f) => f.id));
	const wait = (value) => latencyMs > 0 ? new Promise((res) => setTimeout(() => res(value), latencyMs)) : Promise.resolve(value);
	const subscribers = /* @__PURE__ */ new Set();
	return {
		getRowId,
		filterFields,
		search: search && search.debounce === void 0 ? {
			...search,
			debounce: 0
		} : search,
		sortOptions,
		pagination: {
			cursor: true,
			offset: true
		},
		load: (q) => {
			let filtered = rows;
			if (q.search) {
				const needle = q.search.toLowerCase();
				const override = q.searchColumnIds;
				const keys = override !== void 0 ? override : searchKeys ?? Object.keys(rows[0] ?? {});
				if (keys.length === 0) filtered = [];
				else filtered = filtered.filter((r) => keys.some((k) => String(r[k] ?? "").toLowerCase().includes(needle)));
			}
			for (const f of q.filters) {
				const isDate = dateFieldIds.has(f.fieldId);
				filtered = filtered.filter((r) => matches(r, f, isDate));
			}
			if (q.sort.length) filtered = filtered.toSorted((a, b) => compareRows(a, b, q.sort));
			const totalCount = filtered.length;
			let startIdx = 0;
			let pageSize = q.first ?? q.last ?? q.limit ?? 20;
			if (q.offset != null || q.limit != null) {
				startIdx = Math.max(0, q.offset ?? 0);
				pageSize = q.limit ?? pageSize;
			} else if (q.after) {
				const i = filtered.findIndex((r) => getRowId(r) === q.after);
				if (i >= 0) startIdx = i + 1;
			} else if (q.before) {
				const i = filtered.findIndex((r) => getRowId(r) === q.before);
				if (i >= 0) startIdx = Math.max(0, i - pageSize);
			}
			const endIdx = Math.min(filtered.length, startIdx + pageSize);
			const page = filtered.slice(startIdx, endIdx);
			const pageInfo = {
				hasNextPage: endIdx < filtered.length,
				hasPreviousPage: startIdx > 0,
				startCursor: page.length ? getRowId(page[0]) : null,
				endCursor: page.length ? getRowId(page[page.length - 1]) : null
			};
			return wait({
				rows: page,
				pageInfo,
				totalCount
			});
		},
		updateRow: (rowId, patch) => {
			rows = rows.map((r) => getRowId(r) === rowId ? {
				...r,
				...patch
			} : r);
			return wait(void 0);
		},
		deleteRow: (rowId) => {
			rows = rows.filter((r) => getRowId(r) !== rowId);
			return wait(void 0);
		},
		duplicateRow: (rowId) => {
			const orig = rows.find((r) => getRowId(r) === rowId);
			if (!orig) return wait(void 0);
			const dup = {
				...orig,
				id: `${orig.id ?? rowId}-copy-${Date.now()}`
			};
			const idx = rows.findIndex((r) => getRowId(r) === rowId);
			const next = [...rows];
			next.splice(idx + 1, 0, dup);
			rows = next;
			return wait(dup);
		},
		bulkUpdate: (ids, patch) => {
			const idSet = new Set(ids);
			rows = rows.map((r) => idSet.has(getRowId(r)) ? {
				...r,
				...patch
			} : r);
			return wait(void 0);
		},
		bulkDelete: (ids) => {
			const idSet = new Set(ids);
			rows = rows.filter((r) => !idSet.has(getRowId(r)));
			return wait(void 0);
		},
		moveRow: (rowId, beforeRowId) => {
			const fromIdx = rows.findIndex((r) => getRowId(r) === rowId);
			if (fromIdx < 0) return wait(void 0);
			const [moved] = rows.splice(fromIdx, 1);
			if (beforeRowId == null) rows.push(moved);
			else {
				const insertIdx = rows.findIndex((r) => getRowId(r) === beforeRowId);
				if (insertIdx < 0) rows.push(moved);
				else rows.splice(insertIdx, 0, moved);
			}
			rows = [...rows];
			return wait(void 0);
		},
		bulkMoveRows: (ids, beforeRowId) => {
			const idSet = new Set(ids);
			const movers = [];
			const remaining = [];
			for (const r of rows) if (idSet.has(getRowId(r))) movers.push(r);
			else remaining.push(r);
			if (movers.length === 0) return wait(void 0);
			if (beforeRowId == null) rows = [...remaining, ...movers];
			else {
				const insertIdx = remaining.findIndex((r) => getRowId(r) === beforeRowId);
				if (insertIdx < 0) rows = [...remaining, ...movers];
				else rows = [
					...remaining.slice(0, insertIdx),
					...movers,
					...remaining.slice(insertIdx)
				];
			}
			return wait(void 0);
		},
		...getChildren ? { loadChildren: async (rowId) => {
			const find = (arr) => {
				for (const r of arr) {
					if (getRowId(r) === rowId) return r;
					const kids = getChildren(r);
					if (Array.isArray(kids)) {
						const hit = find(kids);
						if (hit) return hit;
					}
				}
			};
			const parent = find(rows);
			if (!parent) return wait([]);
			const kids = await Promise.resolve(getChildren(parent));
			return wait(kids);
		} } : {},
		...hasChildren ? { hasChildren } : {},
		subscribe(handlers) {
			subscribers.add(handlers);
			return () => {
				subscribers.delete(handlers);
			};
		},
		push(row) {
			const rid = getRowId(row);
			const idx = rows.findIndex((r) => getRowId(r) === rid);
			if (idx >= 0) {
				const next = [...rows];
				next[idx] = row;
				rows = next;
			} else rows = [...rows, row];
			for (const h of subscribers) h.onUpsert?.(row);
		},
		remove(rowId) {
			rows = rows.filter((r) => getRowId(r) !== rowId);
			for (const h of subscribers) h.onRemove?.(rowId);
		}
	};
}
function pluck(row, fieldId) {
	return row[fieldId];
}
/**
* Whether one row passes one filter. `isDate` marks a single-date field,
* whose `eq` ("is") matches any timestamp on the picked calendar day (local
* time, the date control's zone) instead of the exact instant: the stored
* value is the day's midnight, and row values are full timestamps.
*/
function matches(row, f, isDate) {
	const v = pluck(row, f.fieldId);
	switch (f.operator) {
		case "eq":
			if (isDate) return onDay(v, f.value);
			return v === f.value;
		case "neq": return v !== f.value;
		case "contains": return String(v ?? "").toLowerCase().includes(String(f.value ?? "").toLowerCase());
		case "notContains": return !String(v ?? "").toLowerCase().includes(String(f.value ?? "").toLowerCase());
		case "startsWith": return String(v ?? "").toLowerCase().startsWith(String(f.value ?? "").toLowerCase());
		case "endsWith": return String(v ?? "").toLowerCase().endsWith(String(f.value ?? "").toLowerCase());
		case "gt": return cmp(v, f.value) > 0;
		case "gte": return cmp(v, f.value) >= 0;
		case "lt": return cmp(v, f.value) < 0;
		case "lte": return cmp(v, f.value) <= 0;
		case "between": {
			const [lo, hi] = rangeBounds(f.value);
			return cmp(v, lo) >= 0 && cmp(v, hi) <= 0;
		}
		case "in": return Array.isArray(f.value) && f.value.includes(v);
		case "notIn": return Array.isArray(f.value) && !f.value.includes(v);
		case "isNull": return v == null;
		case "isNotNull": return v != null;
		case "is": return v === f.value;
		case "isNot": return v !== f.value;
		default: return true;
	}
}
/**
* The inclusive bounds of a `between` value, which has two shapes: a number
* range is a `[lo, hi]` tuple, a `date-range` filter stores `{ from, to,
* preset }` (ISO timestamps). Anything else matches nothing.
*/
function rangeBounds(value) {
	if (Array.isArray(value)) return [value[0], value[1]];
	if (value !== null && typeof value === "object" && "from" in value && "to" in value) return [value.from, value.to];
	return [null, null];
}
/**
* Whether a row's date value falls inside the calendar day a date filter
* names (both ends inclusive). Compared as instants, so a row value in any
* ISO offset, a `Date` or epoch milliseconds all work. A missing or
* unparseable value on either side matches nothing.
*/
function onDay(v, filterValue) {
	const bounds = typeof filterValue === "string" ? dayBounds(filterValue) : null;
	const t = toTime(v);
	if (bounds === null || t === null) return false;
	return t >= Date.parse(bounds.from) && t <= Date.parse(bounds.to);
}
/** A row's date value as epoch milliseconds; null when absent or unparseable. */
function toTime(v) {
	if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.getTime();
	if (typeof v === "number") return Number.isFinite(v) ? v : null;
	if (typeof v === "string" && v !== "") {
		const t = Date.parse(v);
		return Number.isNaN(t) ? null : t;
	}
	return null;
}
function cmp(a, b) {
	if (a == null && b == null) return 0;
	if (a == null) return -1;
	if (b == null) return 1;
	if (typeof a === "number" && typeof b === "number") return a - b;
	return String(a).localeCompare(String(b));
}
function compareRows(a, b, rules) {
	for (const r of rules) {
		const c = cmp(pluck(a, r.fieldId), pluck(b, r.fieldId));
		if (c !== 0) return r.direction === "asc" ? c : -c;
	}
	return 0;
}
//#endregion
export { createInMemoryAdapter };
