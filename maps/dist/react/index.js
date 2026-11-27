import { CAMERA_DURATION_MS, DEFAULT_FIT_MAX_ZOOM, DEFAULT_FIT_PADDING, MapRoot, WORLD_CAMERA, fitTo, useMapContext } from "./map-root.js";
import { anchorOutside, mapPopupPositioner, placePopup } from "./popup-positioner.js";
import { DEFAULT_POPUP_OFFSET, DEFAULT_ROUTE_COLOR, DEFAULT_ROUTE_WIDTH, MapClusters, MapMarker, MapPopup, MapRoute, useMapActions, useMapView } from "./parts.js";
import { DEFAULT_SEARCH_DEBOUNCE_MS, useAutocomplete, useReverseGeocode } from "./geocoding.js";
import { pickedBounds, pointBounds, useLocationPicker } from "./location-picker.js";
//#region src/react/index.ts
/** The parts as one namespace: `<MapKit.Root>`, `<MapKit.Marker>`, `<MapKit.Popup>`, `<MapKit.Clusters>`, `<MapKit.Route>`. */
const MapKit = {
	Root: MapRoot,
	Marker: MapMarker,
	Popup: MapPopup,
	Clusters: MapClusters,
	Route: MapRoute
};
//#endregion
export { CAMERA_DURATION_MS, DEFAULT_FIT_MAX_ZOOM, DEFAULT_FIT_PADDING, DEFAULT_POPUP_OFFSET, DEFAULT_ROUTE_COLOR, DEFAULT_ROUTE_WIDTH, DEFAULT_SEARCH_DEBOUNCE_MS, MapClusters, MapKit, MapMarker, MapPopup, MapRoot, MapRoute, WORLD_CAMERA, anchorOutside, fitTo, mapPopupPositioner, pickedBounds, placePopup, pointBounds, useAutocomplete, useLocationPicker, useMapActions, useMapContext, useMapView, useReverseGeocode };
