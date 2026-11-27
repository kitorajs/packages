import { Bounds, LngLat } from "./geo.js";
//#region src/core/locator.d.ts
/** A location the locator lists: an id, a place on the map, words to search, tags to filter by. */
export interface Locatable {
  readonly id: string;
  readonly location: LngLat;
  readonly name: string;
  readonly address?: string;
  readonly tags?: readonly string[];
}
/** What the store locator filters and sorts by: text, tags, an origin for distances and the visible box. */
export interface LocatorQuery {
  /** Matched against name and address, accent-insensitive. */
  readonly text?: string;
  /** Every listed tag must be present (AND). */
  readonly tags?: readonly string[];
  /** Sort nearest first from here, and attach distances. */
  readonly origin?: LngLat | null;
  /** Keep only items inside this box (the map's view). */
  readonly within?: Bounds | null;
}
/** An item with its distance from the origin (`null` when there is none). */
export interface Located<T extends Locatable> {
  readonly item: T;
  readonly distance: number | null;
}
/** Filter and order `items` for the list. Without an origin the input order is kept. */
export declare function locate<T extends Locatable>(items: readonly T[], query?: LocatorQuery): Located<T>[];
//#endregion