"use client";
import { normalizeLngLat } from "../core/geo.js";
import { clusterPoints } from "../core/cluster.js";
import { toLineFeature } from "../core/route.js";
import { fitTo, useMapContext } from "./map-root.js";
import { mapPopupPositioner } from "./popup-positioner.js";
import { useEffect, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { createPortal } from "react-dom";
import { AnchoredPopover, EnsureOverlayUi } from "@kitora/overlay";
//#region src/react/parts.tsx
/** The settled camera and visible box, updated after every pan or zoom. `null` before the map is up. */
function useMapView() {
	const { map } = useMapContext();
	const [view, setView] = useState(null);
	useEffect(() => {
		if (!map) return;
		const read = () => {
			const c = map.getCenter();
			const b = map.getBounds();
			setView({
				center: {
					lng: c.lng,
					lat: c.lat
				},
				zoom: map.getZoom(),
				bounds: {
					west: b.getWest(),
					south: b.getSouth(),
					east: b.getEast(),
					north: b.getNorth()
				}
			});
		};
		read();
		map.on("moveend", read);
		return () => {
			map.off("moveend", read);
		};
	}, [map]);
	return view;
}
/** Camera commands (zoom, fly, fit, reset north) for the enclosing map; use it in custom controls and app code. */
function useMapActions() {
	const { map } = useMapContext();
	return {
		zoomIn: () => map?.zoomIn({ duration: 300 }),
		zoomOut: () => map?.zoomOut({ duration: 300 }),
		flyTo: (p, zoom) => map?.flyTo({
			center: [p.lng, p.lat],
			zoom: zoom ?? Math.max(map.getZoom(), 12),
			duration: 1200
		}),
		fitBounds: (box, o) => {
			if (map) fitTo(map, box, o?.padding ?? 48, o?.maxZoom ?? 15, 600);
		},
		resetNorth: () => map?.resetNorthPitch({ duration: 300 })
	};
}
/** React content pinned to a point. Interactive content (a button) carries its own label and handlers. */
function MapMarker({ lngLat, anchor = "bottom", offset, draggable = false, onDrag, onDragEnd, zIndex, className, style, data, children }) {
	const { map, engine } = useMapContext();
	const [marker, setMarker] = useState(null);
	const latest = useRef({
		onDrag,
		onDragEnd,
		lngLat
	});
	latest.current = {
		onDrag,
		onDragEnd,
		lngLat
	};
	const offsetX = offset?.[0];
	const offsetY = offset?.[1];
	useEffect(() => {
		if (!map || !engine) return;
		const el = document.createElement("div");
		const mk = new engine.Marker({
			element: el,
			anchor,
			offset: offsetX !== void 0 && offsetY !== void 0 ? [offsetX, offsetY] : void 0
		});
		mk.setLngLat([latest.current.lngLat.lng, latest.current.lngLat.lat]).addTo(map);
		const read = () => {
			const p = mk.getLngLat();
			return normalizeLngLat({
				lng: p.lng,
				lat: p.lat
			});
		};
		mk.on("drag", () => latest.current.onDrag?.(read()));
		mk.on("dragend", () => latest.current.onDragEnd?.(read()));
		setMarker(mk);
		return () => {
			mk.remove();
			setMarker(null);
		};
	}, [
		map,
		engine,
		anchor,
		offsetX,
		offsetY
	]);
	useEffect(() => {
		marker?.setLngLat([lngLat.lng, lngLat.lat]);
	}, [
		marker,
		lngLat.lng,
		lngLat.lat
	]);
	useEffect(() => {
		marker?.setDraggable(draggable);
	}, [marker, draggable]);
	useEffect(() => {
		if (marker) marker.getElement().style.zIndex = zIndex === void 0 ? "" : String(zIndex);
	}, [marker, zIndex]);
	if (!marker) return null;
	return createPortal(/* @__PURE__ */ jsx("div", {
		"data-dk-marker": "",
		"data-draggable": draggable ? "" : void 0,
		className,
		style,
		...data,
		children
	}), marker.getElement());
}
/** Default lift above the point: a 32 px pin plus a 4 px gap. */
const DEFAULT_POPUP_OFFSET = 36;
/** The zero-size anchor marker paints above every other marker. */
const POPUP_Z = 10;
/** A zero-size box: the engine moves it with the map, the overlay kit places the popup against it. */
const ANCHOR_STYLE = {
	display: "block",
	width: 0,
	height: 0
};
/**
* A floating panel over a point. It is an overlay-kit `AnchoredPopover` (one entry on
* the shared overlay stack: Escape goes to the top entry only, focus returns
* along the opener chain, it nests under any dialog it opens in), anchored to
* a zero-size engine marker at `lngLat`. Its positioner follows the marker on
* every frame of a pan or zoom and hides the popup while its point is outside
* the map. Only the bare map closes it on a
* click (a click on a marker selects that marker instead), so the overlay's own
* outside-press dismissal is off. The anchor-only path renders no Base UI focus guards, and by
* default the popup does not take focus.
*/
function MapPopup({ lngLat, onClose, closeOnMapClick = true, offset = 36, positioner = mapPopupPositioner, label, className, initialFocus = false, children }) {
	const { map } = useMapContext();
	const close = useRef(onClose);
	close.current = onClose;
	const [anchor, setAnchor] = useState(null);
	useEffect(() => {
		if (!map || !closeOnMapClick) return;
		const onClick = (e) => {
			const t = e.originalEvent.target;
			if (t instanceof Element && t.closest("[data-dk-marker]")) return;
			close.current?.();
		};
		map.on("click", onClick);
		return () => {
			map.off("click", onClick);
		};
	}, [map, closeOnMapClick]);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(MapMarker, {
		lngLat,
		anchor: "bottom",
		zIndex: POPUP_Z,
		data: { "data-dk-popup-anchor": "" },
		children: /* @__PURE__ */ jsx("span", {
			ref: setAnchor,
			"aria-hidden": true,
			style: ANCHOR_STYLE
		})
	}), anchor ? /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(AnchoredPopover, {
		anchor,
		open: true,
		initialFocus,
		onOpenChange: (next) => {
			if (!next) close.current?.();
		},
		side: "top",
		sideOffset: offset,
		positioner,
		name: label,
		dismiss: { outside: false },
		className,
		children
	}) }) : null] });
}
/** Zoom steps the clustering snaps to, so a smooth zoom does not re-cluster on every fraction. */
const CLUSTER_ZOOM_STEP = .5;
/** Items as pins that merge into counted bubbles when they would overlap. */
function MapClusters({ items, renderPoint, renderCluster, zIndexOf, radius, maxZoom }) {
	const view = useMapView();
	const actions = useMapActions();
	if (!view) return null;
	const zoom = Math.floor(view.zoom / CLUSTER_ZOOM_STEP) * CLUSTER_ZOOM_STEP;
	const groups = clusterPoints(items, zoom, {
		radius,
		maxZoom
	});
	return /* @__PURE__ */ jsx(Fragment, { children: groups.map((g) => {
		const only = g.members.length === 1 ? g.members[0] : void 0;
		return only ? /* @__PURE__ */ jsx(MapMarker, {
			lngLat: g.center,
			zIndex: zIndexOf?.(only),
			children: renderPoint(only)
		}, g.id) : /* @__PURE__ */ jsx(MapMarker, {
			lngLat: g.center,
			anchor: "center",
			children: renderCluster(g, { expand: () => actions.fitBounds(g.bounds, { maxZoom: Math.min(15, view.zoom + 4) }) })
		}, g.id);
	}) });
}
/** Line colour of a route when `color` is not set (blue). */
const DEFAULT_ROUTE_COLOR = "#2563eb";
/** Line width of a route in px when `width` is not set. */
const DEFAULT_ROUTE_WIDTH = 4;
const DASH = [1.5, 1.5];
/** A polyline drawn by the engine (a GeoJSON source plus line layers), re-added after every basemap swap. */
function MapRoute({ id, path, color = DEFAULT_ROUTE_COLOR, width = 4, opacity = 1, dashed = false, casing = "#ffffff" }) {
	const { map } = useMapContext();
	const pathRef = useRef(path);
	pathRef.current = path;
	const sourceId = `dk-route-${id}`;
	const lineId = `${sourceId}-line`;
	const casingId = `${sourceId}-casing`;
	useEffect(() => {
		if (!map) return;
		const install = () => {
			if (!map.getSource(sourceId)) map.addSource(sourceId, {
				type: "geojson",
				data: toLineFeature(pathRef.current)
			});
			if (casing !== false && !map.getLayer(casingId)) map.addLayer({
				id: casingId,
				type: "line",
				source: sourceId,
				layout: {
					"line-join": "round",
					"line-cap": "round"
				},
				paint: {
					"line-color": casing,
					"line-width": width + 6,
					"line-opacity": opacity
				}
			});
			if (!map.getLayer(lineId)) map.addLayer({
				id: lineId,
				type: "line",
				source: sourceId,
				layout: {
					"line-join": "round",
					"line-cap": "round"
				},
				paint: {
					"line-color": color,
					"line-width": width,
					"line-opacity": opacity,
					...dashed ? { "line-dasharray": DASH } : {}
				}
			});
		};
		if (map.isStyleLoaded()) install();
		map.on("style.load", install);
		return () => {
			map.off("style.load", install);
			if (!map.style) return;
			if (map.getLayer(lineId)) map.removeLayer(lineId);
			if (map.getLayer(casingId)) map.removeLayer(casingId);
			if (map.getSource(sourceId)) map.removeSource(sourceId);
		};
	}, [
		map,
		sourceId,
		lineId,
		casingId,
		color,
		width,
		opacity,
		dashed,
		casing
	]);
	useEffect(() => {
		map?.getSource(sourceId)?.setData(toLineFeature(path));
	}, [
		map,
		sourceId,
		path
	]);
	return null;
}
//#endregion
export { DEFAULT_POPUP_OFFSET, DEFAULT_ROUTE_COLOR, DEFAULT_ROUTE_WIDTH, MapClusters, MapMarker, MapPopup, MapRoute, useMapActions, useMapView };
