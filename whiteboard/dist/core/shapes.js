import { boundsOfPoints, center, distToPolyline, distToSegment, point, rotateAround, rotatedBounds } from "./geometry.js";
//#region src/core/shapes.ts
/** Every kind of shape, in toolbar order. */
const SHAPE_KINDS = [
	"rect",
	"ellipse",
	"diamond",
	"line",
	"arrow",
	"text",
	"sticky",
	"draw"
];
/** Kinds drawn as a path through `points`. */
const PATH_KINDS = [
	"line",
	"arrow",
	"draw"
];
/** Kinds that hold editable text. */
const TEXT_KINDS = [
	"text",
	"sticky",
	"rect",
	"ellipse",
	"diamond"
];
/** Every horizontal text alignment, in the order the style panel shows them. */
const TEXT_ALIGNS = [
	"start",
	"middle",
	"end"
];
/** Every stroke dash style, in the order the style panel shows them. */
const DASH_STYLES = [
	"solid",
	"dashed",
	"dotted"
];
/** The style new shapes get unless the host passes its own. */
const DEFAULT_STYLE = {
	stroke: "#1e293b",
	fill: "none",
	strokeWidth: 2,
	dash: "solid",
	opacity: 1,
	fontSize: 16,
	textColor: "#1e293b",
	align: "middle"
};
/** Sticky-note paper colours offered by the style panel. */
const STICKY_COLORS = [
	"#fef08a",
	"#fbcfe8",
	"#bfdbfe",
	"#bbf7d0",
	"#fed7aa",
	"#e9d5ff"
];
/** Whether `s` is a path shape (line, arrow or draw). */
const isPathShape = (s) => s.kind === "line" || s.kind === "arrow" || s.kind === "draw";
/** Whether kind `k` is a path kind (line, arrow or draw). */
const isPathKind = (k) => k === "line" || k === "arrow" || k === "draw";
/** Whether shape `s` can hold text (every box shape). */
const holdsText = (s) => !isPathShape(s);
/** The minimum side a box shape keeps while resizing, in world units. */
const MIN_SIZE = 4;
/** The shape's unrotated box. */
const shapeBox = (s) => ({
	x: s.x,
	y: s.y,
	w: s.w,
	h: s.h
});
/** The axis-aligned world bounds of a shape, rotation included. */
const shapeBounds = (s) => rotatedBounds(shapeBox(s), s.rotation);
/** The centre of the shape's box, which it rotates around. */
const shapeCenter = (s) => center(shapeBox(s));
/** World points of a path shape (rotation applied). */
function worldPoints(s) {
	const c = shapeCenter(s);
	return s.points.map((p) => rotateAround(point(s.x + p.x, s.y + p.y), c, s.rotation));
}
/**
* A path shape from world points: the box becomes their bounds and the points go local. Used by the
* line, arrow and draw tools, and when an endpoint is dragged.
*/
function pathFromWorld(s, world) {
	const b = boundsOfPoints(world);
	return {
		...s,
		x: b.x,
		y: b.y,
		w: b.w,
		h: b.h,
		rotation: 0,
		points: world.map((p) => point(p.x - b.x, p.y - b.y))
	};
}
/** `p` (world) in the shape's unrotated frame, so tests can treat the shape as axis-aligned. */
const toLocal = (s, p) => rotateAround(p, shapeCenter(s), -s.rotation);
/**
* Does world point `p` hit shape `s`? `tolerance` is in world units (the caller divides its pixel
* tolerance by the zoom). Filled box shapes hit inside; unfilled rects and ellipses hit near the outline
* or anywhere inside (power users click inside an empty frame to grab it), path shapes near the path.
*/
function hitShape(s, p, tolerance) {
	const local = toLocal(s, p);
	const pad = tolerance + s.style.strokeWidth / 2;
	if (isPathShape(s)) {
		const pts = s.points.map((q) => point(s.x + q.x, s.y + q.y));
		return pts.length === 2 && pts[0] && pts[1] ? distToSegment(local, pts[0], pts[1]) <= pad : distToPolyline(local, pts) <= pad;
	}
	if (s.kind === "diamond") {
		const c = shapeCenter(s);
		const hw = s.w / 2 + pad;
		const hh = s.h / 2 + pad;
		return hw > 0 && hh > 0 && Math.abs(local.x - c.x) / hw + Math.abs(local.y - c.y) / hh <= 1;
	}
	if (s.kind === "ellipse") {
		const rx = s.w / 2 + pad;
		const ry = s.h / 2 + pad;
		const c = shapeCenter(s);
		if (rx <= 0 || ry <= 0) return false;
		return ((local.x - c.x) / rx) ** 2 + ((local.y - c.y) / ry) ** 2 <= 1;
	}
	return local.x >= s.x - pad && local.x <= s.x + s.w + pad && local.y >= s.y - pad && local.y <= s.y + s.h + pad;
}
/** Next shape id: a short random suffix. Hosts swap it through the store's `createId` option. */
function defaultCreateId() {
	return `s_${Math.random().toString(36).slice(2, 10)}`;
}
/** Sticky notes default to yellow paper with dark text and no outline. */
const STICKY_STYLE = {
	fill: "#fef08a",
	stroke: "none",
	align: "start"
};
/** A shape from friendly input (defaults filled in), for seeding boards from data. */
function createShape(input, createId = defaultCreateId) {
	const style = {
		...DEFAULT_STYLE,
		...input.kind === "sticky" ? STICKY_STYLE : {},
		...input.style
	};
	const base = {
		id: input.id ?? createId(),
		rotation: input.rotation ?? 0,
		style,
		...input.text !== void 0 ? { text: input.text } : {},
		...input.groupId ? { groupId: input.groupId } : {},
		...input.locked ? { locked: true } : {}
	};
	if ("points" in input) {
		const b = boundsOfPoints(input.points);
		return {
			...base,
			kind: input.kind,
			x: b.x,
			y: b.y,
			w: b.w,
			h: b.h,
			points: input.points.map((p) => point(p.x - b.x, p.y - b.y))
		};
	}
	return {
		...base,
		kind: input.kind,
		x: input.x,
		y: input.y,
		w: input.w,
		h: input.h
	};
}
//#endregion
export { DASH_STYLES, DEFAULT_STYLE, MIN_SIZE, PATH_KINDS, SHAPE_KINDS, STICKY_COLORS, TEXT_ALIGNS, TEXT_KINDS, createShape, defaultCreateId, hitShape, holdsText, isPathKind, isPathShape, pathFromWorld, shapeBounds, shapeBox, shapeCenter, toLocal, worldPoints };
