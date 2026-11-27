import { Bounds, LngLat } from "./geo.js";
//#region src/core/cluster.d.ts
/** Pixel width of the world at zoom 0 in MapLibre (512 px tiles). */
export declare const WORLD_SIZE_PX = 512;
/** Web Mercator's latitude limit: points beyond it project to infinity. */
export declare const MERCATOR_LAT_LIMIT = 85.051129;
/** Default merge radius in screen pixels: two 28 px pins closer than this would overlap. */
export declare const DEFAULT_CLUSTER_RADIUS_PX = 48;
/** Past this zoom nothing clusters: at street level overlapping pins are real neighbours, not noise. */
export declare const DEFAULT_CLUSTER_MAX_ZOOM = 16;
/** A point in world pixels at some zoom (x grows east, y grows south). */
export interface WorldPoint {
  readonly x: number;
  readonly y: number;
}
/** Web Mercator projection of a point to world pixels at `zoom` (fractional zooms allowed). */
export declare function project(p: LngLat, zoom: number): WorldPoint;
/** Anything with an id and a location can be clustered; the rest of the item rides along untouched. */
export interface Clusterable {
  readonly id: string;
  readonly location: LngLat;
}
/** One rendered group: a single item (`members.length === 1`) or a cluster of several. */
export interface Cluster<T extends Clusterable> {
  /** Stable for the same members (lowest member id + count), so React keys survive a pan. */
  readonly id: string;
  /** Average of the members' locations (where the bubble sits). */
  readonly center: LngLat;
  readonly members: readonly T[];
  /** Box around the members: clicking a cluster fits the map to it. */
  readonly bounds: Bounds;
}
/** How {@link clusterPoints} groups markers: merge radius and the zoom where clustering stops. */
export interface ClusterOptions {
  /** Merge radius in screen pixels. Default {@link DEFAULT_CLUSTER_RADIUS_PX}. */
  readonly radius?: number;
  /** At or above this zoom every item stands alone. Default {@link DEFAULT_CLUSTER_MAX_ZOOM}. */
  readonly maxZoom?: number;
}
/**
 * Group `items` for display at `zoom`. Deterministic: the same input order and
 * zoom always give the same clusters (items are seeds in input order), so the
 * markers do not shuffle while the map sits still.
 */
export declare function clusterPoints<T extends Clusterable>(items: readonly T[], zoom: number, options?: ClusterOptions): Cluster<T>[];
//#endregion