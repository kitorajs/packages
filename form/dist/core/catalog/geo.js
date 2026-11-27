//#region src/core/catalog/geo.ts
/** Valid latitude / longitude bounds (degrees). */
const LAT_LIMIT = 90;
/** Largest valid absolute longitude, in degrees. */
const LNG_LIMIT = 180;
/** Decimal places kept in a stored coordinate (~11 cm) — more is false precision from a pointer. */
const COORD_DECIMALS = 6;
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
/** Is `v` a `{ lat, lng }` pair of finite numbers inside the WGS 84 bounds? */
function isLatLng(v) {
	return isRecord(v) && typeof v.lat === "number" && typeof v.lng === "number" && Number.isFinite(v.lat) && Number.isFinite(v.lng) && Math.abs(v.lat) <= 90 && Math.abs(v.lng) <= 180;
}
/** Round a coordinate to {@link COORD_DECIMALS} places. */
function roundCoord(n) {
	return Number(n.toFixed(6));
}
/**
* Wrap a longitude into −180…180 (a map dragged across the antimeridian
* reports 190° for −170°) and clamp latitude; both rounded.
*/
function normalizeLatLng(p) {
	const lng = ((p.lng + 180) % 360 + 360) % 360 - 180;
	return {
		lat: roundCoord(Math.min(90, Math.max(-90, p.lat))),
		lng: roundCoord(lng)
	};
}
//#endregion
export { COORD_DECIMALS, LAT_LIMIT, LNG_LIMIT, isLatLng, normalizeLatLng, roundCoord };
