//#region src/tree/project.ts
/** Default indent per level, px: the preset's row padding step and the offset that changes depth by one. */
const DEFAULT_TREE_INDENT = 16;
/** The ids of the dragged rows and every visible row below them (their subtrees move with them). */
function movingIds(rows, ids) {
	const out = /* @__PURE__ */ new Set();
	let under = null;
	for (const row of rows) {
		if (under !== null && row.depth > under) {
			out.add(row.id);
			continue;
		}
		under = null;
		if (ids.has(row.id)) {
			out.add(row.id);
			under = row.depth;
		}
	}
	return out;
}
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
/**
* The tree drop for a hit row and a horizontal offset; null when the hit row
* is inside a dragged subtree (a node cannot move into itself, D41) or unknown.
* See the file header for the depth rule.
*/
function projectTreeDrop(input) {
	const { rows, over } = input;
	const indent = input.indent ?? 16;
	const [lead] = input.ids;
	const leadRow = rows.find((r) => r.id === lead);
	if (lead === void 0 || !leadRow) return null;
	const moving = movingIds(rows, new Set(input.ids));
	const rest = rows.filter((r) => !moving.has(r.id));
	let gap;
	if (over.id === lead) {
		gap = rest.findIndex((r) => rows.indexOf(r) > rows.indexOf(leadRow));
		if (gap < 0) gap = rest.length;
	} else {
		const at = rest.findIndex((r) => r.id === over.id);
		if (at < 0) return null;
		gap = over.position === "before" ? at : at + 1;
	}
	const prev = rest[gap - 1];
	const next = rest[gap];
	const steps = (input.direction === "rtl" ? -1 : 1) * input.offsetX / indent;
	const rounded = leadRow.depth + Math.round(steps);
	const wanted = prev && rounded > prev.depth && leadRow.depth + steps < prev.depth + 1 ? prev.depth : rounded;
	const deepest = Math.min(prev ? prev.depth + 1 : 0, input.maxDepth ?? Number.POSITIVE_INFINITY);
	const insideRow = over.position === "inside" && over.id !== lead ? prev : void 0;
	const depth = insideRow ? clamp(insideRow.depth + 1, 0, deepest) : clamp(wanted, Math.min(next ? next.depth : 0, deepest), deepest);
	const after = prev ? rows.indexOf(prev) : -1;
	if (insideRow && depth === insideRow.depth + 1) return {
		depth,
		parentId: insideRow.id,
		target: insideRow.id,
		position: "inside",
		after
	};
	let parentId = null;
	if (depth > 0) for (let i = gap - 1; i >= 0; i--) {
		const row = rest[i];
		if (row && row.depth === depth - 1) {
			parentId = row.id;
			break;
		}
	}
	for (let i = gap - 1; i >= 0; i--) {
		const row = rest[i];
		if (!row || row.depth < depth) break;
		if (row.depth === depth) return {
			depth,
			parentId,
			target: row.id,
			position: "after",
			after
		};
	}
	if (next && next.depth === depth) return {
		depth,
		parentId,
		target: next.id,
		position: "before",
		after
	};
	return {
		depth,
		parentId,
		target: parentId,
		position: "inside",
		after
	};
}
/** `op` with its destination replaced by the projection's; the engine's `project` hook returns this. */
function withTreeDestination(op, projection) {
	return {
		...op,
		to: {
			container: op.to.container,
			target: projection.target,
			position: projection.position
		}
	};
}
//#endregion
export { DEFAULT_TREE_INDENT, projectTreeDrop, withTreeDestination };
