import { center, nodeRect } from "./geometry.js";
//#region src/core/navigate.ts
/** Directions the arrow keys move focus between nodes. */
const NAV_DIRECTIONS = [
	"left",
	"right",
	"up",
	"down"
];
/** Weight of the off-axis distance against the on-axis one. */
const OFF_AXIS_WEIGHT = 2;
/** The id of the nearest node from `fromId` in `direction`, or undefined when none lies that way; the first node when `fromId` is not found. */
function nearestNode(fromId, direction, nodes, sizes) {
	const from = nodes.find((n) => n.id === fromId);
	if (!from) return nodes[0]?.id;
	const a = center(nodeRect(from, sizes));
	let best;
	for (const n of nodes) {
		if (n.id === fromId) continue;
		const b = center(nodeRect(n, sizes));
		const dx = b.x - a.x;
		const dy = b.y - a.y;
		const along = direction === "left" ? -dx : direction === "right" ? dx : direction === "up" ? -dy : dy;
		const across = direction === "left" || direction === "right" ? Math.abs(dy) : Math.abs(dx);
		if (along <= 0 || across > along) continue;
		const score = along + across * OFF_AXIS_WEIGHT;
		if (!best || score < best.score) best = {
			id: n.id,
			score
		};
	}
	return best?.id;
}
//#endregion
export { NAV_DIRECTIONS, nearestNode };
