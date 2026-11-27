//#region src/core/catalog/geo.d.ts
/** A point in WGS 84 degrees: `lat` −90…90, `lng` −180…180. */
export interface LatLng {
  lat: number;
  lng: number;
}
/** Valid latitude / longitude bounds (degrees). */
export declare const LAT_LIMIT = 90;
/** Largest valid absolute longitude, in degrees. */
export declare const LNG_LIMIT = 180;
/** Decimal places kept in a stored coordinate (~11 cm) — more is false precision from a pointer. */
export declare const COORD_DECIMALS = 6;
/** One address-search hit. `label` is what the list shows and what the field announces. */
export interface GeocodeResult {
  label: string;
  lat: number;
  lng: number;
}
/**
 * Address search behind a LocationField. Implement it over any service;
 * `signal` aborts a superseded search (each keystroke after the debounce
 * cancels the previous one). Throw to report a failure — the field shows
 * "Search failed" and keeps the current pin.
 */
export interface Geocoder {
  search(query: string, signal: AbortSignal): Promise<GeocodeResult[]>;
}
/** Is `v` a `{ lat, lng }` pair of finite numbers inside the WGS 84 bounds? */
export declare function isLatLng(v: unknown): v is LatLng;
/** Round a coordinate to {@link COORD_DECIMALS} places. */
export declare function roundCoord(n: number): number;
/**
 * Wrap a longitude into −180…180 (a map dragged across the antimeridian
 * reports 190° for −170°) and clamp latitude; both rounded.
 */
export declare function normalizeLatLng(p: LatLng): LatLng;
//#endregion