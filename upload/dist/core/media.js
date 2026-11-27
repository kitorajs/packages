//#region src/core/media.ts
/** Columns the library sorts by. */
const MEDIA_SORT_KEYS = [
	"name",
	"createdAt",
	"size",
	"kind"
];
const collator = /* @__PURE__ */ new Intl.Collator(void 0, {
	numeric: true,
	sensitivity: "base"
});
/** Filters and sorts. A search ignores the folder (it looks across the library), like Finder and Drive. */
function queryMedia(items, query) {
	const needle = query.search?.trim().toLowerCase() ?? "";
	const kinds = query.kinds && query.kinds.length > 0 ? new Set(query.kinds) : void 0;
	const rows = items.filter((it) => {
		if (needle) {
			if (!it.name.toLowerCase().includes(needle)) return false;
		} else if (query.folderId !== void 0 && it.folderId !== query.folderId) return false;
		return !kinds || kinds.has(it.kind);
	});
	const sort = query.sort ?? {
		key: "name",
		direction: "asc"
	};
	const sign = sort.direction === "asc" ? 1 : -1;
	return rows.toSorted((a, b) => {
		const primary = sort.key === "name" ? collator.compare(a.name, b.name) : sort.key === "kind" ? collator.compare(a.kind, b.kind) : a[sort.key] - b[sort.key];
		return primary !== 0 ? primary * sign : collator.compare(a.name, b.name);
	});
}
/** Slices `rows` to `page` (1-based, clamped into range). */
function paginate(rows, page, pageSize) {
	const total = rows.length;
	const pageCount = Math.max(1, Math.ceil(total / pageSize));
	const current = Math.min(pageCount, Math.max(1, Math.floor(page)));
	const start = (current - 1) * pageSize;
	const slice = rows.slice(start, start + pageSize);
	return {
		rows: slice,
		page: current,
		pageCount,
		from: total === 0 ? 0 : start + 1,
		to: start + slice.length,
		total
	};
}
/** Page numbers to show around `current`, always with first and last, gaps as `"gap"`: 1 … 4 5 6 … 20. */
function pagerSlots(current, pageCount, siblings = 1) {
	const want = /* @__PURE__ */ new Set([1, pageCount]);
	for (let p = current - siblings; p <= current + siblings; p += 1) if (p >= 1 && p <= pageCount) want.add(p);
	const sorted = [...want].toSorted((a, b) => a - b);
	const slots = [];
	for (const p of sorted) {
		const prev = slots[slots.length - 1];
		if (typeof prev === "number" && p - prev === 2) slots.push(prev + 1);
		else if (typeof prev === "number" && p - prev > 2) slots.push("gap");
		slots.push(p);
	}
	return slots;
}
/** A selection with nothing selected and no anchor; the starting value. */
const EMPTY_SELECTION = {
	ids: /* @__PURE__ */ new Set(),
	anchor: void 0
};
/**
* File-manager selection: a plain click selects one, Mod toggles one, Shift
* selects the range from the anchor over `order` (the visible rows), and
* Shift+Mod adds that range to what was selected.
*/
function select(selection, id, order, modifiers = {}) {
	if (modifiers.range && selection.anchor !== void 0) {
		const a = order.indexOf(selection.anchor);
		const b = order.indexOf(id);
		if (a !== -1 && b !== -1) {
			const [lo, hi] = a < b ? [a, b] : [b, a];
			const ids = new Set(modifiers.toggle ? selection.ids : []);
			for (const rid of order.slice(lo, hi + 1)) ids.add(rid);
			return {
				ids,
				anchor: selection.anchor
			};
		}
	}
	if (modifiers.toggle) {
		const ids = new Set(selection.ids);
		if (ids.has(id)) ids.delete(id);
		else ids.add(id);
		return {
			ids,
			anchor: id
		};
	}
	return {
		ids: /* @__PURE__ */ new Set([id]),
		anchor: id
	};
}
/** The folder chain from the root to `id`, for breadcrumbs. Cycles are cut. */
function folderPath(folders, id) {
	const byId = new Map(folders.map((f) => [f.id, f]));
	const path = [];
	const seen = /* @__PURE__ */ new Set();
	let cursor = id === null ? void 0 : byId.get(id);
	while (cursor && !seen.has(cursor.id)) {
		seen.add(cursor.id);
		path.unshift(cursor);
		cursor = cursor.parentId === null ? void 0 : byId.get(cursor.parentId);
	}
	return path;
}
/** Folders directly inside `parentId`, by name. */
function childFolders(folders, parentId) {
	return folders.filter((f) => f.parentId === parentId).toSorted((a, b) => collator.compare(a.name, b.name));
}
/** Every folder id inside `id` (deep), plus `id` itself, for "delete folder" and item counts. */
function folderSubtree(folders, id) {
	const out = /* @__PURE__ */ new Set([id]);
	let grew = true;
	while (grew) {
		grew = false;
		for (const f of folders) if (f.parentId !== null && out.has(f.parentId) && !out.has(f.id)) {
			out.add(f.id);
			grew = true;
		}
	}
	return out;
}
//#endregion
export { EMPTY_SELECTION, MEDIA_SORT_KEYS, childFolders, folderPath, folderSubtree, pagerSlots, paginate, queryMedia, select };
