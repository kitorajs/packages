import { Bounds, LngLat } from "./geo.js";
//#region src/core/geocoder.d.ts
/** One result: what a person reads, and where it is. */
export interface Place {
  /** Stable id from the provider (used as the option key). */
  readonly id: string;
  /** Main line: "Eiffel Tower". */
  readonly label: string;
  /** Second line: "Champ de Mars, Paris, France". */
  readonly secondary?: string;
  readonly location: LngLat;
  /** Free-form category the provider reports ("city", "address", "poi"…), shown as a hint. */
  readonly kind?: string;
  /** Extent for areas (a city, a country): pickers fit to it instead of a fixed zoom. */
  readonly bounds?: Bounds;
}
/** Options a geocoder's `search` receives: an abort signal, a point to bias toward, a result limit. */
export interface GeocodeSearchOptions {
  /** Aborted when a newer query supersedes this one. Adapters pass it to `fetch`. */
  readonly signal: AbortSignal;
  /** Bias results near this point (the map's centre), when the provider supports it. */
  readonly near?: LngLat;
  /** Most results wanted. */
  readonly limit?: number;
}
/** Options a geocoder's `reverse` lookup receives. */
export interface ReverseOptions {
  /** Aborted when a newer lookup supersedes this one. Adapters pass it to `fetch`. */
  readonly signal: AbortSignal;
}
/** The adapter. `reverse` is optional: a provider without it simply leaves a dropped pin unnamed. */
export interface Geocoder {
  search(query: string, options: GeocodeSearchOptions): Promise<readonly Place[]>;
  reverse?(point: LngLat, options: ReverseOptions): Promise<Place | null>;
}
/** Results a search returns when the caller does not say. */
export declare const DEFAULT_RESULT_LIMIT = 6;
/** Lower-case and strip accents, so "zurich" finds "Zürich". */
export declare function foldText(s: string): string;
/** Options for the in-memory geocoder used in demos and tests. */
export interface FakeGeocoderOptions {
  /** Simulated network latency in ms. Default 0. Shows loading states in demos. */
  readonly latencyMs?: number;
  /** Reverse lookup answers only within this many metres of a known place; farther is "unnamed". Default 5 km. */
  readonly reverseRadiusM?: number;
  /** Make every call fail with this message (error states in demos and tests). */
  readonly failWith?: string;
}
/**
 * An in-memory geocoder over a fixed list of places: accent-insensitive
 * prefix/word/substring ranking, distance tie-break when `near` is given,
 * pasted "lat, lng" answered as a coordinate result, reverse = nearest place
 * within a radius. No network, no key. For demos and tests, never production.
 */
export declare function createFakeGeocoder(places: readonly Place[], options?: FakeGeocoderOptions): Geocoder;
//#endregion