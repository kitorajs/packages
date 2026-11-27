//#region src/core/geo.d.ts
/** A WGS 84 point. Longitude first, matching GeoJSON and MapLibre's `[lng, lat]` order. */
export interface LngLat {
  readonly lng: number;
  readonly lat: number;
}
/** An axis-aligned box in degrees. `west > east` never happens here: boxes crossing the antimeridian are out of scope. */
export interface Bounds {
  readonly west: number;
  readonly south: number;
  readonly east: number;
  readonly north: number;
}
/** Latitude limit of WGS 84 (and MapLibre clamps Web Mercator further, to ±85.05). */
export declare const LAT_LIMIT = 90;
/** Longitude limit of WGS 84. */
export declare const LNG_LIMIT = 180;
/** Mean Earth radius in metres (IUGG), the constant haversine distances use. */
export declare const EARTH_RADIUS_M = 6371008.8;
/** Decimal places a stored point keeps: 6 ≈ 11 cm, finer than any pin a finger drops. */
export declare const COORD_DECIMALS = 6;
/** Is `v` a `{ lng, lat }` of finite numbers inside the WGS 84 limits? */
export declare function isLngLat(v: unknown): v is LngLat;
/** Wrap longitude into [-180, 180], clamp latitude, round to {@link COORD_DECIMALS}. A dragged pin can report lng 190 after a world wrap. */
export declare function normalizeLngLat(p: LngLat): LngLat;
/** Same point to storage precision? */
export declare function sameLngLat(a: LngLat | null | undefined, b: LngLat | null | undefined): boolean;
/** Great-circle distance in metres (haversine). Good to ~0.5 % — fine for "2.4 km away", not for surveying. */
export declare function distanceMeters(a: LngLat, b: LngLat): number;
/** The smallest box holding every point, or `null` for none. */
export declare function boundsOf(points: readonly LngLat[]): Bounds | null;
/** Does the box hold the point (edges included)? */
export declare function boundsContain(b: Bounds, p: LngLat): boolean;
/** Centre of a box. */
export declare function boundsCenter(b: Bounds): LngLat;
/** Is the box a single point (one marker)? Fitting a zero-size box would zoom to the engine's max. */
export declare function isPointBounds(b: Bounds): boolean;
/** `[[west, south], [east, north]]`, the pair MapLibre's `fitBounds` takes. */
export declare function boundsToPair(b: Bounds): [[number, number], [number, number]];
/** How a distance reads to a person: unit system plus the formatter for the number. */
export interface DistanceFormat {
  readonly units: "metric" | "imperial";
  /** BCP 47 locale for the number; `undefined` = the runtime's. */
  readonly locale?: string;
}
/** "850 m", "2.4 km", "0.3 mi", "12 mi" — one decimal under 10 of the large unit, none above. */
export declare function formatDistance(meters: number, format?: DistanceFormat): string;
/** "48.858370, 2.294481" — latitude first, the order people read and paste coordinates in. */
export declare function formatLngLat(p: LngLat, decimals?: number): string;
/** Read "lat, lng" (comma or space separated) into a point, or `null`. Lets a search box accept pasted coordinates. */
export declare function parseLngLat(text: string): LngLat | null;
//#endregion