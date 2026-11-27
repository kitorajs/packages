import { boundsOf } from "./geo.js";
//#region src/core/cluster.ts
/** Pixel width of the world at zoom 0 in MapLibre (512 px tiles). */
const WORLD_SIZE_PX = 512;
/** Web Mercator's latitude limit: points beyond it project to infinity. */
const MERCATOR_LAT_LIMIT = 85.051129;
/** Default merge radius in screen pixels: two 28 px pins closer than this would overlap. */
const DEFAULT_CLUSTER_RADIUS_PX = 48;
/** Past this zoom nothing clusters: at street level overlapping pins are real neighbours, not noise. */
const DEFAULT_CLUSTER_MAX_ZOOM = 16;
/** Web Mercator projection of a point to world pixels at `zoom` (fractional zooms allowed). */
function project(p, zoom) {
	const size = 512 * 2 ** zoom;
	const lat = Math.max(-85.051129, Math.min(MERCATOR_LAT_LIMIT, p.lat));
	const sin = Math.sin(lat * Math.PI / 180);
	return {
		x: (p.lng + 180) / 360 * size,
		y: (.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * size
	};
}
const cellKey = (cx, cy) => `${cx}:${cy}`;
/**
* Group `items` for display at `zoom`. Deterministic: the same input order and
* zoom always give the same clusters (items are seeds in input order), so the
* markers do not shuffle while the map sits still.
*/
function clusterPoints(items, zoom, options = {}) {
	const radius = options.radius ?? 48;
	if (zoom >= (options.maxZoom ?? 16) || radius <= 0) return items.map((it) => single(it));
	const groups = [];
	const grid = /* @__PURE__ */ new Map();
	const r2 = radius * radius;
	for (const item of items) {
		const pt = project(item.location, zoom);
		const cx = Math.floor(pt.x / radius);
		const cy = Math.floor(pt.y / radius);
		let home;
		for (let dx = -1; dx <= 1 && !home; dx++) for (let dy = -1; dy <= 1 && !home; dy++) home = grid.get(cellKey(cx + dx, cy + dy))?.find((g) => (g.seed.x - pt.x) ** 2 + (g.seed.y - pt.y) ** 2 <= r2);
		if (home) {
			home.members.push(item);
			continue;
		}
		const g = {
			seed: pt,
			members: [item]
		};
		groups.push(g);
		const key = cellKey(cx, cy);
		const bucket = grid.get(key);
		if (bucket) bucket.push(g);
		else grid.set(key, [g]);
	}
	return groups.map((g) => g.members.length === 1 && g.members[0] ? single(g.members[0]) : many(g.members));
}
function single(item) {
	const { lng, lat } = item.location;
	return {
		id: item.id,
		center: item.location,
		members: [item],
		bounds: {
			west: lng,
			east: lng,
			south: lat,
			north: lat
		}
	};
}
function many(members) {
	const lng = members.reduce((s, m) => s + m.location.lng, 0) / members.length;
	const lat = members.reduce((s, m) => s + m.location.lat, 0) / members.length;
	const bounds = boundsOf(members.map((m) => m.location)) ?? {
		west: lng,
		east: lng,
		south: lat,
		north: lat
	};
	return {
		id: `c:${members.map((m) => m.id).toSorted()[0] ?? ""}:${members.length}`,
		center: {
			lng,
			lat
		},
		members,
		bounds
	};
}
//#endregion
export { DEFAULT_CLUSTER_MAX_ZOOM, DEFAULT_CLUSTER_RADIUS_PX, MERCATOR_LAT_LIMIT, WORLD_SIZE_PX, clusterPoints, project };
