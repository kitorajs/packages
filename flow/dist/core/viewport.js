//#region src/core/viewport.ts
/** Zoom limits; the canvas props can narrow them. */
const MIN_ZOOM = .2;
/** Largest zoom the canvas allows by default. */
const MAX_ZOOM = 2.5;
/** One zoom-in / zoom-out step (buttons and +/- keys). */
const ZOOM_STEP = 1.2;
/** Empty screen space fit view leaves around the graph, in pixels. */
const FIT_PADDING = 48;
/** Zoom limits from `MIN_ZOOM` and `MAX_ZOOM`. */
const DEFAULT_ZOOM_LIMITS = {
	minZoom: MIN_ZOOM,
	maxZoom: MAX_ZOOM
};
/** Clamps `zoom` into `limits`. */
function clampZoom(zoom, limits = DEFAULT_ZOOM_LIMITS) {
	return Math.min(limits.maxZoom, Math.max(limits.minZoom, zoom));
}
/** Converts a screen point (relative to the pane) to flow coordinates. */
function screenToFlow(p, v) {
	return {
		x: (p.x - v.x) / v.zoom,
		y: (p.y - v.y) / v.zoom
	};
}
/** Converts a flow point to screen coordinates relative to the pane. */
function flowToScreen(p, v) {
	return {
		x: p.x * v.zoom + v.x,
		y: p.y * v.zoom + v.y
	};
}
/** Zooms to `zoom` keeping the flow point under the screen point `anchor` fixed (cursor-anchored zoom). */
function zoomAt(v, zoom, anchor, limits = DEFAULT_ZOOM_LIMITS) {
	const next = clampZoom(zoom, limits);
	const world = screenToFlow(anchor, v);
	return {
		zoom: next,
		x: anchor.x - world.x * next,
		y: anchor.y - world.y * next
	};
}
/** The viewport that shows `bounds` centred in a `width × height` screen, never past `maxZoom`. */
function fitBounds(bounds, width, height, limits = DEFAULT_ZOOM_LIMITS, padding = 48) {
	const availW = Math.max(1, width - padding * 2);
	const availH = Math.max(1, height - padding * 2);
	const zoom = clampZoom(Math.min(availW / Math.max(1, bounds.width), availH / Math.max(1, bounds.height), 1), limits);
	return {
		zoom,
		x: width / 2 - (bounds.x + bounds.width / 2) * zoom,
		y: height / 2 - (bounds.y + bounds.height / 2) * zoom
	};
}
/** The flow-space rect a `width × height` screen currently shows. */
function visibleRect(v, width, height) {
	const a = screenToFlow({
		x: 0,
		y: 0
	}, v);
	return {
		x: a.x,
		y: a.y,
		width: width / v.zoom,
		height: height / v.zoom
	};
}
/** Pans so the flow point `p` sits at the centre of the screen. */
function centerOn(v, p, width, height) {
	return {
		zoom: v.zoom,
		x: width / 2 - p.x * v.zoom,
		y: height / 2 - p.y * v.zoom
	};
}
//#endregion
export { DEFAULT_ZOOM_LIMITS, FIT_PADDING, MAX_ZOOM, MIN_ZOOM, ZOOM_STEP, centerOn, clampZoom, fitBounds, flowToScreen, screenToFlow, visibleRect, zoomAt };
