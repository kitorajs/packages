//#region src/fields/location-model.ts
/**
* OpenFreeMap's hosted styles: free, no API key, OpenStreetMap data (the
* style carries the OSM / OpenMapTiles attribution the map shows). Swap them
* for MapTiler, Stadia, Protomaps or self-hosted tiles via `mapStyle`.
*/
const OPENFREEMAP_STYLES = {
	light: "https://tiles.openfreemap.org/styles/liberty",
	dark: "https://tiles.openfreemap.org/styles/dark"
};
/** Centre of an empty map: the whole world at {@link DEFAULT_EMPTY_ZOOM}. */
const DEFAULT_MAP_CENTER = {
	lat: 20,
	lng: 0
};
/** Zoom of an empty map (continents visible). */
const DEFAULT_EMPTY_ZOOM = 1;
/** Zoom when a pin is shown (street level). */
const DEFAULT_PIN_ZOOM = 13;
/** Wait after the last keystroke before asking the geocoder (ms) — one request per pause, not per key. */
const LOCATION_SEARCH_DEBOUNCE_MS = 300;
/**
* Can this browser draw a MapLibre map? MapLibre needs WebGL; without it (old
* hardware, a locked-down kiosk, WebGL disabled by policy, a test DOM) the
* field shows its coordinate inputs and search alone instead of a broken map.
*/
function supportsWebGL() {
	if (typeof document === "undefined") return false;
	try {
		const canvas = document.createElement("canvas");
		return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
	} catch {
		return false;
	}
}
//#endregion
export { DEFAULT_EMPTY_ZOOM, DEFAULT_MAP_CENTER, DEFAULT_PIN_ZOOM, LOCATION_SEARCH_DEBOUNCE_MS, OPENFREEMAP_STYLES, supportsWebGL };
