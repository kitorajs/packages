"use client";
import { normalizeLngLat, sameLngLat } from "../core/geo.js";
import { useReverseGeocode } from "./geocoding.js";
import { useState } from "react";
//#region src/react/location-picker.ts
/** A zero-size box at a point; fitting to it flies to the point. */
const pointBounds = (p) => ({
	west: p.lng,
	east: p.lng,
	south: p.lat,
	north: p.lat
});
/** Where the map should look for a picked location: the place's extent when it has one, else the point. */
function pickedBounds(picked) {
	return picked.place?.bounds ?? pointBounds(picked.point);
}
/** Headless location picker: keeps the picked point, fits the map on a search pick and names dropped pins by reverse lookup. */
function useLocationPicker({ geocoder, value, defaultValue = null, onChange, reverseDebounceMs }) {
	const [inner, setInner] = useState(defaultValue);
	const current = value === void 0 ? inner : value;
	const [fit, setFit] = useState(() => current ? pickedBounds(current) : null);
	const reverse = useReverseGeocode(geocoder, current && !current.place ? current.point : null, reverseDebounceMs);
	const commit = (next) => {
		if (value === void 0) setInner(next);
		onChange?.(next);
	};
	return {
		value: current,
		fit,
		reverse,
		pick: (place) => {
			const next = {
				point: normalizeLngLat(place.location),
				place
			};
			commit(next);
			setFit(pickedBounds(next));
		},
		drop: (p) => {
			if (current && sameLngLat(current.point, p)) return;
			commit({
				point: normalizeLngLat(p),
				place: null
			});
		},
		clear: () => commit(null)
	};
}
//#endregion
export { pickedBounds, pointBounds, useLocationPicker };
