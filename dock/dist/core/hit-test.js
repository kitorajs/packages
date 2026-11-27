//#region src/core/hit-test.ts
/** The defaults: a quarter of the body for each edge band, 24–120 px, 12 px root bands, half for a split, a quarter at the root. */
const DEFAULT_ZONE_GEOMETRY = {
	edgeFraction: .25,
	edgeMinPx: 24,
	edgeMaxPx: 120,
	rootEdgePx: 12,
	splitShare: .5,
	rootShare: .25
};
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const inside = (r, p) => p.x >= r.left && p.x <= r.left + r.width && p.y >= r.top && p.y <= r.top + r.height;
/** The band width along an axis of `size` px. Never more than half the size, so the centre never vanishes entirely. Exported for the devtools' zone overlay (DK127). */
function edgeBand(size, g) {
	return band(size, g);
}
function band(size, g) {
	return Math.min(size / 2, clamp(size * g.edgeFraction, g.edgeMinPx, g.edgeMaxPx));
}
/**
* The zone of `rect` (a group body) under `point`, or null when the point is
* outside it. `allowEdges: false` (a locked layout, or a group that refuses
* splits) reports `center` everywhere inside.
*/
function hitZone(rect, point, geometry = DEFAULT_ZONE_GEOMETRY, allowEdges = true) {
	if (!inside(rect, point)) return null;
	if (!allowEdges) return "center";
	const bx = band(rect.width, geometry);
	const by = band(rect.height, geometry);
	const candidates = [
		["left", (point.x - rect.left) / bx],
		["right", (rect.left + rect.width - point.x) / bx],
		["top", (point.y - rect.top) / by],
		["bottom", (rect.top + rect.height - point.y) / by]
	];
	let best = "center";
	let bestScore = 1;
	for (const [zone, score] of candidates) if (score < bestScore) {
		best = zone;
		bestScore = score;
	}
	return best;
}
/** The dock edge whose root band holds `point` (DK32), or null. Corners go to the nearer edge. */
function rootZone(dock, point, geometry = DEFAULT_ZONE_GEOMETRY) {
	if (geometry.rootEdgePx <= 0 || !inside(dock, point)) return null;
	const distances = [
		["left", point.x - dock.left],
		["right", dock.left + dock.width - point.x],
		["top", point.y - dock.top],
		["bottom", dock.top + dock.height - point.y]
	];
	let best = null;
	let bestDistance = geometry.rootEdgePx;
	for (const [side, distance] of distances) if (distance < bestDistance) {
		best = side;
		bestDistance = distance;
	}
	return best;
}
/** The part of `rect` a drop on `zone` would occupy: the whole rect for the centre, `share` of it along the side otherwise (DK33). */
function previewRect(rect, zone, share) {
	const s = clamp(share, 0, 1);
	switch (zone) {
		case "center": return rect;
		case "left": return {
			...rect,
			width: rect.width * s
		};
		case "right": return {
			...rect,
			left: rect.left + rect.width * (1 - s),
			width: rect.width * s
		};
		case "top": return {
			...rect,
			height: rect.height * s
		};
		case "bottom": return {
			...rect,
			top: rect.top + rect.height * (1 - s),
			height: rect.height * s
		};
	}
}
//#endregion
export { DEFAULT_ZONE_GEOMETRY, edgeBand, hitZone, previewRect, rootZone };
