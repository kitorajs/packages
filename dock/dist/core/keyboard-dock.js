//#region src/core/keyboard-dock.ts
const ARROW_SIDE = {
	left: "left",
	right: "right",
	up: "top",
	down: "bottom"
};
const OPPOSITE = {
	left: "right",
	right: "left",
	top: "bottom",
	bottom: "top"
};
/** Left and right swapped (RTL); top and bottom unchanged. */
const mirrorSide = (side) => side === "left" || side === "right" ? OPPOSITE[side] : side;
const centre = (r) => ({
	x: r.left + r.width / 2,
	y: r.top + r.height / 2
});
/** Tolerance for "beyond the edge", px: neighbours share a sash, so their edges touch or overlap by a pixel. */
const EDGE_SLACK_PX = 2;
/** The nearest group strictly on `side` of `from` (by centre distance, weighting the cross axis double so a group in line wins). */
function neighbour(groups, from, side) {
	const f = from.rect;
	const c = centre(f);
	let best = null;
	let bestScore = Infinity;
	for (const g of groups) {
		if (g.id === from.id) continue;
		const r = g.rect;
		if (!(side === "left" ? r.left + r.width <= f.left + EDGE_SLACK_PX : side === "right" ? r.left >= f.left + f.width - EDGE_SLACK_PX : side === "top" ? r.top + r.height <= f.top + EDGE_SLACK_PX : r.top >= f.top + f.height - EDGE_SLACK_PX)) continue;
		const gc = centre(r);
		const score = (side === "left" || side === "right" ? Math.abs(gc.x - c.x) : Math.abs(gc.y - c.y)) + 2 * (side === "left" || side === "right" ? Math.abs(gc.y - c.y) : Math.abs(gc.x - c.x));
		if (score < bestScore) {
			bestScore = score;
			best = g;
		}
	}
	return best;
}
/** The cursor after one key (DK104). `groups` lists every group the drop may target, in reading order. */
function keyboardDockStep(cursor, key, groups) {
	if (key === "next" || key === "previous") {
		if (groups.length === 0) return cursor;
		const current = cursor.kind === "group" ? cursor.group : cursor.from;
		const at = groups.findIndex((g) => g.id === current);
		const n = groups.length;
		const next = groups[(at + (key === "next" ? 1 : -1) + n) % n];
		return next ? {
			kind: "group",
			group: next.id,
			zone: "center"
		} : cursor;
	}
	const side = ARROW_SIDE[key];
	if (cursor.kind === "root") return side === OPPOSITE[cursor.side] ? {
		kind: "group",
		group: cursor.from,
		zone: cursor.side
	} : cursor;
	if (cursor.zone === OPPOSITE[side]) return {
		...cursor,
		zone: "center"
	};
	if (cursor.zone !== side) return {
		...cursor,
		zone: side
	};
	const from = groups.find((g) => g.id === cursor.group);
	const next = from ? neighbour(groups, from, side) : null;
	return next ? {
		kind: "group",
		group: next.id,
		zone: "center"
	} : {
		kind: "root",
		side,
		from: cursor.group
	};
}
/** The drop target a cursor stands for; `rtl` mirrors the visual left / right into logical sides (DK108). */
function keyboardDockTarget(cursor, rtl = false) {
	const logical = (side) => rtl ? mirrorSide(side) : side;
	if (cursor.kind === "root") return {
		type: "root",
		side: logical(cursor.side)
	};
	return cursor.zone === "center" ? {
		type: "group",
		group: cursor.group
	} : {
		type: "split",
		node: cursor.group,
		side: logical(cursor.zone)
	};
}
//#endregion
export { keyboardDockStep, keyboardDockTarget, mirrorSide };
