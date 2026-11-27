//#region src/core/spotlight.ts
/** Default gap between the target's edge and the hole's edge, px. */
const DEFAULT_SPOTLIGHT_PADDING = 6;
/** Default corner radius of the hole, px. */
const DEFAULT_SPOTLIGHT_RADIUS = 8;
/** `rect` grown by `padding` on every side. */
function inflateRect(rect, padding) {
	return {
		x: rect.x - padding,
		y: rect.y - padding,
		width: rect.width + padding * 2,
		height: rect.height + padding * 2
	};
}
/** `rect` clipped to the viewport; null when nothing of it is visible. */
function clipRect(rect, viewport) {
	const x1 = Math.max(0, rect.x);
	const y1 = Math.max(0, rect.y);
	const x2 = Math.min(viewport.width, rect.x + rect.width);
	const y2 = Math.min(viewport.height, rect.y + rect.height);
	if (x2 <= x1 || y2 <= y1) return null;
	return {
		x: x1,
		y: y1,
		width: x2 - x1,
		height: y2 - y1
	};
}
/** True when the whole rect (plus `margin`) is inside the viewport, i.e. no scroll is needed to show it. */
function isRectInView(rect, viewport, margin = 0) {
	return rect.x >= margin && rect.y >= margin && rect.x + rect.width <= viewport.width - margin && rect.y + rect.height <= viewport.height - margin;
}
/** Two rects equal to the pixel; the renderer skips a state update when the target has not moved. */
function sameRect(a, b) {
	if (a === null || b === null) return a === b;
	return Math.round(a.x) === Math.round(b.x) && Math.round(a.y) === Math.round(b.y) && Math.round(a.width) === Math.round(b.width) && Math.round(a.height) === Math.round(b.height);
}
const fmt = (n) => Math.round(n * 100) / 100;
/**
* An SVG path for the backdrop: the full viewport, then the hole as a rounded
* rect, filled with `fill-rule="evenodd"` so the hole is transparent. `hole`
* null = a full backdrop (a centred step). The radius is clamped to half the
* hole's shorter side so a thin target still gets a valid path.
*/
function spotlightPath(viewport, hole, radius = 8) {
	const outer = `M0 0H${fmt(viewport.width)}V${fmt(viewport.height)}H0Z`;
	if (hole === null) return outer;
	const r = Math.max(0, Math.min(radius, hole.width / 2, hole.height / 2));
	const { x, y, width: w, height: h } = hole;
	return `${outer}${[
		`M${fmt(x + r)} ${fmt(y)}`,
		`H${fmt(x + w - r)}`,
		`A${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x + w)} ${fmt(y + r)}`,
		`V${fmt(y + h - r)}`,
		`A${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x + w - r)} ${fmt(y + h)}`,
		`H${fmt(x + r)}`,
		`A${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x)} ${fmt(y + h - r)}`,
		`V${fmt(y + r)}`,
		`A${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x + r)} ${fmt(y)}`,
		"Z"
	].join("")}`;
}
/** The anchor rect for a step with no target: a point a third of the way down the viewport's centre line. */
function centeredAnchor(viewport) {
	return {
		x: viewport.width / 2,
		y: viewport.height / 3,
		width: 0,
		height: 0
	};
}
//#endregion
export { DEFAULT_SPOTLIGHT_PADDING, DEFAULT_SPOTLIGHT_RADIUS, centeredAnchor, clipRect, inflateRect, isRectInView, sameRect, spotlightPath };
