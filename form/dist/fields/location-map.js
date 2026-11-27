"use client";
import { normalizeLatLng } from "../core/catalog/geo.js";
import { useEffect, useRef } from "react";
import { jsx } from "react/jsx-runtime";
import { Map, Marker, NavigationControl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
//#region src/fields/location-map.tsx
/** Same point (within storage precision)? Avoids flying the camera to where it already is. */
const samePoint = (a, b) => a !== null && b !== null && a.lat === b.lat && a.lng === b.lng;
/** Place or move the pin (created lazily, so an empty field shows none) and report drags. */
function placeMarker(refs, p) {
	if (!refs.marker.current) {
		const mk = new Marker({ draggable: refs.draggable() });
		mk.on("dragend", () => {
			const at = mk.getLngLat();
			const next = normalizeLatLng({
				lat: at.lat,
				lng: at.lng
			});
			refs.shown.current = next;
			refs.onPick(next);
		});
		refs.marker.current = mk;
	}
	refs.marker.current.setLngLat([p.lng, p.lat]).addTo(refs.map);
}
/** The user chose `p` on the map (click or Enter): show it and report it. */
function pickAt(refs, p) {
	const next = normalizeLatLng(p);
	refs.shown.current = next;
	placeMarker(refs, next);
	refs.onPick(next);
}
/** The map. Default export so `React.lazy` can load it. */
function LocationMap({ value, fallbackCenter, zoom, emptyZoom, styleUrl, disabled, label, onPick }) {
	const host = useRef(null);
	const refs = useRef(null);
	const latest = useRef({
		value,
		fallbackCenter,
		zoom,
		emptyZoom,
		styleUrl,
		label,
		disabled,
		onPick
	});
	latest.current = {
		value,
		fallbackCenter,
		zoom,
		emptyZoom,
		styleUrl,
		label,
		disabled,
		onPick
	};
	useEffect(() => {
		const el = host.current;
		if (!el) return;
		const init = latest.current;
		const start = init.value ?? init.fallbackCenter;
		const map = new Map({
			container: el,
			style: init.styleUrl,
			center: [start.lng, start.lat],
			zoom: init.value ? init.zoom : init.emptyZoom,
			attributionControl: { compact: true }
		});
		map.addControl(new NavigationControl({ showCompass: false }), "top-right");
		const r = {
			map,
			marker: { current: null },
			shown: { current: null },
			draggable: () => !latest.current.disabled,
			onPick: (p) => latest.current.onPick(p)
		};
		map.on("click", (e) => {
			if (!latest.current.disabled) pickAt(r, {
				lat: e.lngLat.lat,
				lng: e.lngLat.lng
			});
		});
		const canvas = map.getCanvas();
		canvas.setAttribute("aria-label", init.label);
		const onKey = (e) => {
			if (e.key !== "Enter" || latest.current.disabled) return;
			e.preventDefault();
			const c = map.getCenter();
			pickAt(r, {
				lat: c.lat,
				lng: c.lng
			});
		};
		canvas.addEventListener("keydown", onKey);
		if (init.value) {
			r.shown.current = init.value;
			placeMarker(r, init.value);
		}
		refs.current = r;
		return () => {
			canvas.removeEventListener("keydown", onKey);
			refs.current = null;
			map.remove();
		};
	}, []);
	useEffect(() => {
		const r = refs.current;
		if (!r || samePoint(value, r.shown.current)) return;
		r.shown.current = value;
		if (value) {
			placeMarker(r, value);
			r.map.flyTo({
				center: [value.lng, value.lat],
				zoom: Math.max(r.map.getZoom(), zoom)
			});
		} else {
			r.marker.current?.remove();
			r.marker.current = null;
		}
	}, [value, zoom]);
	useEffect(() => {
		refs.current?.map.setStyle(styleUrl);
	}, [styleUrl]);
	useEffect(() => {
		refs.current?.marker.current?.setDraggable(!disabled);
	}, [disabled]);
	useEffect(() => {
		refs.current?.map.getCanvas().setAttribute("aria-label", label);
	}, [label]);
	return /* @__PURE__ */ jsx("div", {
		ref: host,
		className: "h-56 w-full overflow-hidden rounded-lg border border-input",
		"data-location-map": ""
	});
}
//#endregion
export { LocationMap as default };
