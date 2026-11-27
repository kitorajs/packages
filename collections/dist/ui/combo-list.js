"use client";
import { flatten, itemRows } from "../core/model.js";
import { defaultMatch, filterNodes, normalize } from "../core/filter.js";
import { useAsyncItems } from "../react/async.js";
import { useMemo } from "react";
//#region src/ui/combo-list.tsx
/** Options for the current query; see the file header. */
function useComboSource({ items, loadItems, match = defaultMatch, query, open, creatable }) {
	const remote = useAsyncItems(loadItems, query, open && loadItems !== void 0);
	const nodes = useMemo(() => loadItems ? remote.items : filterNodes(items ?? [], query, match).nodes, [
		loadItems,
		remote.items,
		items,
		query,
		match
	]);
	const rows = useMemo(() => flatten(nodes), [nodes]);
	const options = useMemo(() => itemRows(rows), [rows]);
	const trimmed = query.trim();
	const canCreate = creatable && trimmed !== "" && !options.some((r) => normalize(r.item.label) === normalize(trimmed));
	return {
		rows,
		options,
		status: loadItems ? remote.status : "ready",
		error: remote.error,
		retry: remote.retry,
		canCreate
	};
}
//#endregion
export { useComboSource };
