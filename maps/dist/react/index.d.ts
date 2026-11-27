import { CAMERA_DURATION_MS, DEFAULT_FIT_MAX_ZOOM, DEFAULT_FIT_PADDING, MapCamera, MapContextValue, MapRoot, MapRootClassNames, MapRootProps, MapStatus, MapViewState, WORLD_CAMERA, fitTo, useMapContext } from "./map-root.js";
import { ClusterRenderContext, DEFAULT_POPUP_OFFSET, DEFAULT_ROUTE_COLOR, DEFAULT_ROUTE_WIDTH, MapActions, MapClusters, MapClustersProps, MapMarker, MapMarkerProps, MapPopup, MapPopupProps, MapRoute, MapRouteProps, useMapActions, useMapView } from "./parts.js";
import { AutocompleteBindings, DEFAULT_SEARCH_DEBOUNCE_MS, ReverseStatus, UseAutocompleteOptions, useAutocomplete, useReverseGeocode } from "./geocoding.js";
import { LocationPickerController, PickedLocation, UseLocationPickerOptions, pickedBounds, pointBounds, useLocationPicker } from "./location-picker.js";
import { anchorOutside, mapPopupPositioner, placePopup } from "./popup-positioner.js";
//#region src/react/index.d.ts
/** The parts as one namespace: `<MapKit.Root>`, `<MapKit.Marker>`, `<MapKit.Popup>`, `<MapKit.Clusters>`, `<MapKit.Route>`. */
export declare const MapKit: {
  readonly Root: typeof MapRoot;
  readonly Marker: typeof MapMarker;
  readonly Popup: typeof MapPopup;
  readonly Clusters: typeof MapClusters;
  readonly Route: typeof MapRoute;
};
//#endregion
export { AutocompleteBindings, CAMERA_DURATION_MS, ClusterRenderContext, DEFAULT_FIT_MAX_ZOOM, DEFAULT_FIT_PADDING, DEFAULT_POPUP_OFFSET, DEFAULT_ROUTE_COLOR, DEFAULT_ROUTE_WIDTH, DEFAULT_SEARCH_DEBOUNCE_MS, LocationPickerController, MapActions, MapCamera, MapClusters, MapClustersProps, MapContextValue, MapMarker, MapMarkerProps, MapPopup, MapPopupProps, MapRoot, MapRootClassNames, MapRootProps, MapRoute, MapRouteProps, MapStatus, MapViewState, PickedLocation, ReverseStatus, UseAutocompleteOptions, UseLocationPickerOptions, WORLD_CAMERA, anchorOutside, fitTo, mapPopupPositioner, pickedBounds, placePopup, pointBounds, useAutocomplete, useLocationPicker, useMapActions, useMapContext, useMapView, useReverseGeocode };