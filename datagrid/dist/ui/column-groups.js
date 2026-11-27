//#region src/ui/column-groups.ts
/** Column id → its groups, outermost first. A column listed twice keeps its first place. */
function columnGroupPaths(groups) {
	const paths = /* @__PURE__ */ new Map();
	const walk = (group, trail) => {
		const path = [...trail, group];
		for (const child of group.children) if (typeof child === "string") {
			if (!paths.has(child)) paths.set(child, path);
		} else walk(child, path);
	};
	for (const group of groups) walk(group, []);
	return paths;
}
/** Column id → the id of its innermost group (the column reorder rule keeps a column inside it). */
function innermostGroupOf(groups) {
	const out = /* @__PURE__ */ new Map();
	for (const [columnId, path] of columnGroupPaths(groups)) {
		const inner = path[path.length - 1];
		if (inner) out.set(columnId, inner.id);
	}
	return out;
}
/** The header rows above the leaf headers, top row first; empty when no visible column belongs to a group. */
function columnGroupRows(groups, columns) {
	if (groups.length === 0) return [];
	const paths = columnGroupPaths(groups);
	const depth = Math.max(0, ...columns.map((c) => paths.get(c.id)?.length ?? 0));
	if (depth === 0) return [];
	const rows = Array.from({ length: depth }, () => []);
	/** Index of the last column each row's last cell covers, to tell contiguous from split. */
	const lastIndex = Array.from({ length: depth }, () => -2);
	columns.forEach((col, i) => {
		const path = paths.get(col.id) ?? [];
		const pin = col.pin ?? "none";
		for (let level = 0; level < depth; level++) {
			const row = rows[level];
			if (!row) continue;
			const prev = row[row.length - 1];
			const contiguous = prev !== void 0 && lastIndex[level] === i - 1 && prev.pin === pin;
			if (level < path.length) {
				const group = path[level] ?? null;
				if (contiguous && prev.group !== null && prev.group === group) {
					prev.colSpan++;
					prev.columnIds.push(col.id);
				} else row.push({
					key: `${group?.id ?? "empty"}:${col.id}`,
					group,
					colSpan: 1,
					rowSpan: 1,
					columnIds: [col.id],
					pin
				});
				lastIndex[level] = i;
				continue;
			}
			const rowSpan = depth - level;
			if (contiguous && prev.group === null && prev.rowSpan === rowSpan) {
				prev.colSpan++;
				prev.columnIds.push(col.id);
			} else row.push({
				key: `empty:${col.id}`,
				group: null,
				colSpan: 1,
				rowSpan,
				columnIds: [col.id],
				pin
			});
			lastIndex[level] = i;
			for (let below = level + 1; below < depth; below++) lastIndex[below] = -2;
			break;
		}
	});
	return rows;
}
//#endregion
export { columnGroupPaths, columnGroupRows, innermostGroupOf };
