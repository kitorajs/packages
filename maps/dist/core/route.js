import { distanceMeters } from "./geo.js";
//#region src/core/route.ts
/** Metres along each leg, in order (`legs[i]` = from point i to i + 1). */
function legLengths(path) {
	const out = [];
	for (let i = 1; i < path.length; i++) {
		const a = path[i - 1];
		const b = path[i];
		if (a && b) out.push(distanceMeters(a, b));
	}
	return out;
}
/** Total length in metres. */
function routeLength(path) {
	return legLengths(path).reduce((s, d) => s + d, 0);
}
/** Initial great-circle bearing from `a` to `b`, degrees 0..360. */
function bearing(a, b) {
	const r = Math.PI / 180;
	const y = Math.sin((b.lng - a.lng) * r) * Math.cos(b.lat * r);
	const x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lng - a.lng) * r);
	return (Math.atan2(y, x) / r + 360) % 360;
}
/** Distances closer than this to a leg's end count as at its end: well below a pixel at any zoom. */
const LEG_EPSILON_M = 1e-6;
/** The position at `fraction` of the way, interpolated linearly inside a leg (legs are short enough on a map). `null` for an empty path. */
function pointAlong(path, fraction) {
	const first = path[0];
	if (!first) return null;
	const legs = legLengths(path);
	const total = legs.reduce((s, d) => s + d, 0);
	if (path.length === 1 || total === 0) return {
		point: first,
		leg: 0,
		bearing: 0
	};
	let left = Math.max(0, Math.min(1, fraction)) * total;
	for (let i = 0; i < legs.length; i++) {
		const len = legs[i] ?? 0;
		const a = path[i];
		const b = path[i + 1];
		if (!a || !b) break;
		if (left <= len || i === legs.length - 1) {
			const t = len === 0 || left >= len - LEG_EPSILON_M ? 1 : left / len;
			if (t === 1) return {
				point: b,
				leg: i,
				bearing: bearing(a, b)
			};
			return {
				point: {
					lng: a.lng + (b.lng - a.lng) * t,
					lat: a.lat + (b.lat - a.lat) * t
				},
				leg: i,
				bearing: bearing(a, b)
			};
		}
		left -= len;
	}
	return {
		point: first,
		leg: 0,
		bearing: 0
	};
}
/** The route cut at `fraction`: the part already travelled and the part ahead (they share the cut point). */
function splitRoute(path, fraction) {
	const at = pointAlong(path, fraction);
	if (!at) return {
		done: [],
		ahead: []
	};
	return {
		done: [...path.slice(0, at.leg + 1), at.point],
		ahead: [at.point, ...path.slice(at.leg + 1)]
	};
}
/** `path` as a GeoJSON LineString (`[lng, lat]` pairs). */
function toLineFeature(path, properties = {}) {
	return {
		type: "Feature",
		properties,
		geometry: {
			type: "LineString",
			coordinates: path.map((p) => [p.lng, p.lat])
		}
	};
}
//#endregion
export { bearing, legLengths, pointAlong, routeLength, splitRoute, toLineFeature };
