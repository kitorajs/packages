"use client";
import { boundsCenter, boundsToPair, isPointBounds, sameLngLat } from "../core/geo.js";
import { OPENFREEMAP_STYLES, styleFor } from "../core/styles.js";
import { loadMapLibre, observeColorScheme, readColorScheme, supportsWebGL } from "../dom/index.js";
import { quietMissingNumbers } from "./style-patches.js";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/map-root.tsx
const MapContext = /* @__PURE__ */ createContext({
	map: null,
	engine: null,
	status: "loading",
	scheme: "light"
});
/** The enclosing map. Outside a `MapRoot` it reports `loading` with no map, so parts render nothing. */
function useMapContext() {
	return useContext(MapContext);
}
/** Whole world, a little north of the equator so the inhabited bands fill the frame. */
const WORLD_CAMERA = {
	center: {
		lng: 10,
		lat: 25
	},
	zoom: 1
};
/** Padding in px around a fitted box, so edge pins are not cut by the frame. */
const DEFAULT_FIT_PADDING = 48;
/** Zoom a fit to one point (or a tiny box) stops at: street level, not the engine's max. */
const DEFAULT_FIT_MAX_ZOOM = 15;
/** Camera animation length for programmatic moves, in ms. */
const CAMERA_DURATION_MS = 600;
function defaultFallback(status) {
	if (status === "loading") return null;
	return /* @__PURE__ */ jsx("div", {
		style: {
			position: "absolute",
			inset: 0,
			display: "grid",
			placeItems: "center",
			fontSize: 12,
			opacity: .7
		},
		children: status === "unsupported" ? "This browser cannot draw maps (WebGL is off)." : "The map failed to load."
	});
}
/** Every basemap style loads through this: OpenFreeMap's number comparisons on missing properties, made quiet. */
const QUIET_STYLE = (_previous, next) => quietMissingNumbers(next);
const toCamera = (map) => {
	const c = map.getCenter();
	const b = map.getBounds();
	return {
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
	};
};
/** A map. Children are its parts (markers, popups, routes, controls); they render once the engine is up. */
function MapRoot({ defaultCamera = WORLD_CAMERA, camera, onViewChange, fit, fitPadding = 48, fitMaxZoom = 15, styles = OPENFREEMAP_STYLES, scheme = "auto", loader = loadMapLibre, engineOptions, label = "Map", onMapClick, onReady, fallback = defaultFallback, className, classNames, style, children }) {
	const host = useRef(null);
	const [state, setState] = useState({
		map: null,
		engine: null,
		status: "loading"
	});
	const [pageScheme, setPageScheme] = useState("light");
	const resolved = scheme === "auto" ? pageScheme : scheme;
	const latest = useRef({
		onViewChange,
		onMapClick,
		onReady,
		styles,
		scheme,
		resolved,
		camera,
		fit,
		defaultCamera,
		engineOptions,
		label,
		loader,
		fitPadding,
		fitMaxZoom
	});
	latest.current = {
		onViewChange,
		onMapClick,
		onReady,
		styles,
		scheme,
		resolved,
		camera,
		fit,
		defaultCamera,
		engineOptions,
		label,
		loader,
		fitPadding,
		fitMaxZoom
	};
	/** The style string the live map shows, so a re-render with the same scheme does not reload it. */
	const appliedStyle = useRef(null);
	useEffect(() => {
		setPageScheme(readColorScheme());
		return observeColorScheme(setPageScheme);
	}, []);
	useEffect(() => {
		const el = host.current;
		if (!el) return;
		if (!supportsWebGL()) {
			setState({
				map: null,
				engine: null,
				status: "unsupported"
			});
			return;
		}
		let cancelled = false;
		let created = null;
		const init = latest.current;
		init.loader().then((engine) => {
			if (cancelled) return;
			const start = init.camera ?? init.defaultCamera;
			const style = styleFor(init.styles, init.scheme === "auto" ? readColorScheme() : init.scheme);
			appliedStyle.current = JSON.stringify(style);
			const map = new engine.Map({
				container: el,
				center: [start.center.lng, start.center.lat],
				zoom: start.zoom,
				attributionControl: { compact: true },
				...init.engineOptions
			});
			map.setStyle(style, { transformStyle: QUIET_STYLE });
			created = map;
			map.getCanvas().setAttribute("aria-label", init.label);
			map.on("moveend", () => latest.current.onViewChange?.(toCamera(map)));
			map.on("click", (e) => latest.current.onMapClick?.({
				lng: e.lngLat.lng,
				lat: e.lngLat.lat
			}));
			map.once("load", () => {
				if (cancelled) return;
				setState({
					map,
					engine,
					status: "ready"
				});
				latest.current.onReady?.(map);
			});
			map.setMissingStyleImageResolver((id) => {
				if (!map.hasImage(id)) map.addImage(id, {
					width: 1,
					height: 1,
					data: /* @__PURE__ */ new Uint8Array(4)
				});
			});
			map.on("error", (e) => {
				if (!map.isStyleLoaded() && !map.loaded()) console.warn("[@kitora/maps]", e.error.message);
			});
			if (init.fit) fitTo(map, init.fit, init.fitPadding, init.fitMaxZoom, 0);
		}).catch((err) => {
			if (cancelled) return;
			console.warn("[@kitora/maps] engine failed to load", err);
			setState({
				map: null,
				engine: null,
				status: "error"
			});
		});
		return () => {
			cancelled = true;
			created?.remove();
			setState({
				map: null,
				engine: null,
				status: "loading"
			});
		};
	}, []);
	const styleKey = JSON.stringify(styleFor(styles, resolved));
	useEffect(() => {
		const map = state.map;
		if (!map || appliedStyle.current === styleKey) return;
		appliedStyle.current = styleKey;
		map.setStyle(styleFor(latest.current.styles, latest.current.resolved), { transformStyle: QUIET_STYLE });
	}, [state.map, styleKey]);
	const camKey = camera ? `${camera.center.lng},${camera.center.lat},${camera.zoom}` : "";
	useEffect(() => {
		const map = state.map;
		const cam = latest.current.camera;
		if (!map || !cam) return;
		const here = map.getCenter();
		if (sameLngLat({
			lng: here.lng,
			lat: here.lat
		}, cam.center) && Math.abs(map.getZoom() - cam.zoom) < .01) return;
		map.easeTo({
			center: [cam.center.lng, cam.center.lat],
			zoom: cam.zoom,
			duration: 600
		});
	}, [state.map, camKey]);
	const fitKey = fit ? `${fit.west},${fit.south},${fit.east},${fit.north}` : "";
	useEffect(() => {
		const map = state.map;
		const box = latest.current.fit;
		if (!map || !box) return;
		fitTo(map, box, latest.current.fitPadding, latest.current.fitMaxZoom, 600);
	}, [state.map, fitKey]);
	const ctx = {
		map: state.map,
		engine: state.engine,
		status: state.status,
		scheme: resolved
	};
	return /* @__PURE__ */ jsx(MapContext.Provider, {
		value: ctx,
		children: /* @__PURE__ */ jsxs("div", {
			role: "region",
			"aria-label": label,
			"data-dk-map": "",
			"data-state": state.status,
			"data-scheme": resolved,
			className: [className, classNames?.root].filter(Boolean).join(" ") || void 0,
			style: {
				position: "relative",
				overflow: "hidden",
				...style
			},
			children: [
				/* @__PURE__ */ jsx("div", {
					ref: host,
					className: classNames?.canvas,
					style: {
						position: "absolute",
						inset: 0
					}
				}),
				state.status === "ready" ? null : fallback(state.status),
				children
			]
		})
	});
}
/** Fit `map` to `box`; a single point flies to it at `maxZoom` instead (a zero-size box has no zoom). */
function fitTo(map, box, padding, maxZoom, duration) {
	if (isPointBounds(box)) {
		const c = boundsCenter(box);
		map.easeTo({
			center: [c.lng, c.lat],
			zoom: Math.max(map.getZoom(), Math.min(maxZoom, 15)),
			duration
		});
		return;
	}
	map.fitBounds(boundsToPair(box), {
		padding,
		maxZoom,
		duration
	});
}
//#endregion
export { CAMERA_DURATION_MS, DEFAULT_FIT_MAX_ZOOM, DEFAULT_FIT_PADDING, MapRoot, WORLD_CAMERA, fitTo, useMapContext };
