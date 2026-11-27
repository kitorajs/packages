//#region src/core/nearest.ts
/** The index in ascending `positions` closest to `target` (binary search); -1 for an empty list. */
function nearestIndex(positions, target) {
	if (positions.length === 0) return -1;
	let lo = 0;
	let hi = positions.length - 1;
	while (hi - lo > 1) {
		const mid = lo + hi >> 1;
		if (positions[mid] < target) lo = mid;
		else hi = mid;
	}
	return Math.abs(positions[lo] - target) <= Math.abs(positions[hi] - target) ? lo : hi;
}
/** The index of the point nearest `(x, y)` within `radius` pixels, or -1; for scatter plots. */
function nearestPoint(points, x, y, radius) {
	let best = -1;
	let bestDistance = radius * radius;
	points.forEach((p, i) => {
		const d = (p.x - x) ** 2 + (p.y - y) ** 2;
		if (d <= bestDistance) {
			bestDistance = d;
			best = i;
		}
	});
	return best;
}
//#endregion
export { nearestIndex, nearestPoint };
