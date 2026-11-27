//#region src/core/geo.ts
/** Latitude limit of WGS 84 (and MapLibre clamps Web Mercator further, to ±85.05). */
const LAT_LIMIT = 90;
/** Longitude limit of WGS 84. */
const LNG_LIMIT = 180;
/** Mean Earth radius in metres (IUGG), the constant haversine distances use. */
const EARTH_RADIUS_M = 6371008.8;
/** Decimal places a stored point keeps: 6 ≈ 11 cm, finer than any pin a finger drops. */
const COORD_DECIMALS = 6;
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
/** Is `v` a `{ lng, lat }` of finite numbers inside the WGS 84 limits? */
function isLngLat(v) {
	return isRecord(v) && typeof v.lng === "number" && typeof v.lat === "number" && Number.isFinite(v.lng) && Number.isFinite(v.lat) && Math.abs(v.lat) <= 90 && Math.abs(v.lng) <= 180;
}
const round = (n, places) => {
	const f = 10 ** places;
	return Math.round(n * f) / f;
};
/** Wrap longitude into [-180, 180], clamp latitude, round to {@link COORD_DECIMALS}. A dragged pin can report lng 190 after a world wrap. */
function normalizeLngLat(p) {
	const lng = ((p.lng + 180) % 360 + 360) % 360 - 180;
	const lat = Math.max(-90, Math.min(90, p.lat));
	return {
		lng: round(lng === -180 && p.lng > 0 ? 180 : lng, 6),
		lat: round(lat, 6)
	};
}
/** Same point to storage precision? */
function sameLngLat(a, b) {
	if (!a || !b) return a === b;
	return round(a.lng, 6) === round(b.lng, 6) && round(a.lat, 6) === round(b.lat, 6);
}
const toRad = (deg) => deg * Math.PI / 180;
/** Great-circle distance in metres (haversine). Good to ~0.5 % — fine for "2.4 km away", not for surveying. */
function distanceMeters(a, b) {
	const dLat = toRad(b.lat - a.lat);
	const dLng = toRad(b.lng - a.lng);
	const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
	return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}
/** The smallest box holding every point, or `null` for none. */
function boundsOf(points) {
	if (points.length === 0) return null;
	let west = Infinity;
	let south = Infinity;
	let east = -Infinity;
	let north = -Infinity;
	for (const p of points) {
		west = Math.min(west, p.lng);
		east = Math.max(east, p.lng);
		south = Math.min(south, p.lat);
		north = Math.max(north, p.lat);
	}
	return {
		west,
		south,
		east,
		north
	};
}
/** Does the box hold the point (edges included)? */
function boundsContain(b, p) {
	return p.lng >= b.west && p.lng <= b.east && p.lat >= b.south && p.lat <= b.north;
}
/** Centre of a box. */
function boundsCenter(b) {
	return {
		lng: (b.west + b.east) / 2,
		lat: (b.south + b.north) / 2
	};
}
/** Is the box a single point (one marker)? Fitting a zero-size box would zoom to the engine's max. */
function isPointBounds(b) {
	return b.west === b.east && b.south === b.north;
}
/** `[[west, south], [east, north]]`, the pair MapLibre's `fitBounds` takes. */
function boundsToPair(b) {
	return [[b.west, b.south], [b.east, b.north]];
}
const METRES_PER_MILE = 1609.344;
const FEET_PER_METRE = 3.28084;
/** Below this a distance reads in m / ft, above it in km / mi. */
const SMALL_UNIT_LIMIT = {
	metric: 1e3,
	imperial: .1 * METRES_PER_MILE
};
/** "850 m", "2.4 km", "0.3 mi", "12 mi" — one decimal under 10 of the large unit, none above. */
function formatDistance(meters, format = { units: "metric" }) {
	const nf = (n, digits) => new Intl.NumberFormat(format.locale, { maximumFractionDigits: digits }).format(n);
	if (format.units === "metric") {
		if (meters < SMALL_UNIT_LIMIT.metric) return `${nf(Math.round(meters), 0)} m`;
		const km = meters / 1e3;
		return `${nf(km, km < 10 ? 1 : 0)} km`;
	}
	if (meters < SMALL_UNIT_LIMIT.imperial) return `${nf(Math.round(meters * FEET_PER_METRE), 0)} ft`;
	const mi = meters / METRES_PER_MILE;
	return `${nf(mi, mi < 10 ? 1 : 0)} mi`;
}
/** "48.858370, 2.294481" — latitude first, the order people read and paste coordinates in. */
function formatLngLat(p, decimals = 5) {
	return `${p.lat.toFixed(decimals)}, ${p.lng.toFixed(decimals)}`;
}
/** Read "lat, lng" (comma or space separated) into a point, or `null`. Lets a search box accept pasted coordinates. */
function parseLngLat(text) {
	const m = /^\s*(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)\s*$/.exec(text);
	if (!m) return null;
	const p = {
		lat: Number(m[1]),
		lng: Number(m[2])
	};
	return isLngLat(p) ? p : null;
}
//#endregion
export { COORD_DECIMALS, EARTH_RADIUS_M, LAT_LIMIT, LNG_LIMIT, boundsCenter, boundsContain, boundsOf, boundsToPair, distanceMeters, formatDistance, formatLngLat, isLngLat, isPointBounds, normalizeLngLat, parseLngLat, sameLngLat };
