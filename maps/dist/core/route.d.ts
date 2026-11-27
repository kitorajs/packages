import { LngLat } from "./geo.js";
//#region src/core/route.d.ts
/** Metres along each leg, in order (`legs[i]` = from point i to i + 1). */
export declare function legLengths(path: readonly LngLat[]): number[];
/** Total length in metres. */
export declare function routeLength(path: readonly LngLat[]): number;
/** Where a traveller is at `fraction` (0..1, clamped) of the route, and the index of the leg it is on. */
export interface RoutePosition {
  readonly point: LngLat;
  /** Index of the vertex the current leg starts at. */
  readonly leg: number;
  /** Compass bearing of the current leg in degrees (0 = north, clockwise), for rotating an arrow. */
  readonly bearing: number;
}
/** Initial great-circle bearing from `a` to `b`, degrees 0..360. */
export declare function bearing(a: LngLat, b: LngLat): number;
/** The position at `fraction` of the way, interpolated linearly inside a leg (legs are short enough on a map). `null` for an empty path. */
export declare function pointAlong(path: readonly LngLat[], fraction: number): RoutePosition | null;
/** The route cut at `fraction`: the part already travelled and the part ahead (they share the cut point). */
export declare function splitRoute(path: readonly LngLat[], fraction: number): {
  readonly done: LngLat[];
  readonly ahead: LngLat[];
};
/** A GeoJSON LineString feature for the path, the shape an engine's line layer draws. */
export interface LineFeature {
  readonly type: "Feature";
  readonly properties: Readonly<Record<string, string | number>>;
  readonly geometry: {
    readonly type: "LineString";
    readonly coordinates: [number, number][];
  };
}
/** `path` as a GeoJSON LineString (`[lng, lat]` pairs). */
export declare function toLineFeature(path: readonly LngLat[], properties?: Readonly<Record<string, string | number>>): LineFeature;
//#endregion