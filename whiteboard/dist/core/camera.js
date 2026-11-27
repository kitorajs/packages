import { point } from "./geometry.js";
//#region src/core/camera.ts
/** The starting camera: no pan, zoom 1. */
const DEFAULT_CAMERA = {
	x: 0,
	y: 0,
	zoom: 1
};
/** Zoom limits used when none are given: 10% to 800%. */
const DEFAULT_ZOOM_LIMITS = {
	min: .1,
	max: 8
};
/** Zoom factor per button press / keyboard step. */
const ZOOM_STEP = 1.2;
/** Convert a screen point (pixels) to a world point under camera `c`. */
const screenToWorld = (c, p) => point((p.x - c.x) / c.zoom, (p.y - c.y) / c.zoom);
/** Convert a world point to a screen point (pixels) under camera `c`. */
const worldToScreen = (c, p) => point(p.x * c.zoom + c.x, p.y * c.zoom + c.y);
/** Clamp `zoom` into `limits`. */
const clampZoom = (zoom, limits = DEFAULT_ZOOM_LIMITS) => Math.min(limits.max, Math.max(limits.min, zoom));
/** Zoom to `zoom` keeping the world point under screen point `at` fixed. */
function zoomAt(c, at, zoom, limits = DEFAULT_ZOOM_LIMITS) {
	const z = clampZoom(zoom, limits);
	const world = screenToWorld(c, at);
	return {
		zoom: z,
		x: at.x - world.x * z,
		y: at.y - world.y * z
	};
}
/** Move the camera by `dx`, `dy` screen pixels. */
const panBy = (c, dx, dy) => ({
	...c,
	x: c.x + dx,
	y: c.y + dy
});
/** A camera that shows `bounds` centred in a `viewport`-sized screen with `padding` pixels around. */
function fitBounds(bounds, viewport, padding = 48, limits = DEFAULT_ZOOM_LIMITS) {
	const w = Math.max(1, bounds.w);
	const h = Math.max(1, bounds.h);
	const zoom = clampZoom(Math.min((viewport.w - padding * 2) / w, (viewport.h - padding * 2) / h, 1), limits);
	return {
		zoom,
		x: viewport.w / 2 - (bounds.x + w / 2) * zoom,
		y: viewport.h / 2 - (bounds.y + h / 2) * zoom
	};
}
/** A camera that puts world point `p` at the centre of the viewport, keeping the zoom. */
const centerOn = (c, p, viewport) => ({
	...c,
	x: viewport.w / 2 - p.x * c.zoom,
	y: viewport.h / 2 - p.y * c.zoom
});
/** The world box the viewport currently shows. */
function visibleWorld(c, viewport) {
	const tl = screenToWorld(c, point(0, 0));
	return {
		x: tl.x,
		y: tl.y,
		w: viewport.w / c.zoom,
		h: viewport.h / c.zoom
	};
}
//#endregion
export { DEFAULT_CAMERA, DEFAULT_ZOOM_LIMITS, ZOOM_STEP, centerOn, clampZoom, fitBounds, panBy, screenToWorld, visibleWorld, worldToScreen, zoomAt };
