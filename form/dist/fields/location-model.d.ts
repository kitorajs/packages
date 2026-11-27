import { LatLng } from "../core/catalog/geo.js";
import "../core/index.js";
//#region src/fields/location-model.d.ts
/** A map style URL per colour scheme. */
export interface MapStyles {
  light: string;
  dark: string;
}
/**
 * OpenFreeMap's hosted styles: free, no API key, OpenStreetMap data (the
 * style carries the OSM / OpenMapTiles attribution the map shows). Swap them
 * for MapTiler, Stadia, Protomaps or self-hosted tiles via `mapStyle`.
 */
export declare const OPENFREEMAP_STYLES: MapStyles;
/** Centre of an empty map: the whole world at {@link DEFAULT_EMPTY_ZOOM}. */
export declare const DEFAULT_MAP_CENTER: LatLng;
/** Zoom of an empty map (continents visible). */
export declare const DEFAULT_EMPTY_ZOOM = 1;
/** Zoom when a pin is shown (street level). */
export declare const DEFAULT_PIN_ZOOM = 13;
/** Wait after the last keystroke before asking the geocoder (ms) — one request per pause, not per key. */
export declare const LOCATION_SEARCH_DEBOUNCE_MS = 300;
/**
 * Can this browser draw a MapLibre map? MapLibre needs WebGL; without it (old
 * hardware, a locked-down kiosk, WebGL disabled by policy, a test DOM) the
 * field shows its coordinate inputs and search alone instead of a broken map.
 */
export declare function supportsWebGL(): boolean;
//#endregion