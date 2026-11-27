import { add, boxFromPoints, center, point, rotateAround, snapAngle, sub, unionBoxes } from "./geometry.js";
import { isPathShape, pathFromWorld, shapeBounds, shapeCenter, worldPoints } from "./shapes.js";
//#region src/core/transform.ts
/** The eight resize handles, by compass point. */
const RESIZE_HANDLES = [
	"nw",
	"n",
	"ne",
	"e",
	"se",
	"s",
	"sw",
	"w"
];
/** Unit direction of each handle from the box centre. */
const HANDLE_DIR = {
	nw: point(-1, -1),
	n: point(0, -1),
	ne: point(1, -1),
	e: point(1, 0),
	se: point(1, 1),
	s: point(0, 1),
	sw: point(-1, 1),
	w: point(-1, 0)
};
/** CSS cursor per handle for an unrotated box. */
const HANDLE_CURSOR = {
	nw: "nwse-resize",
	se: "nwse-resize",
	ne: "nesw-resize",
	sw: "nesw-resize",
	n: "ns-resize",
	s: "ns-resize",
	e: "ew-resize",
	w: "ew-resize"
};
/** Rotation snaps to this step while Shift is held. */
const ROTATE_SNAP = Math.PI / 12;
/** World position of a handle on a box rotated by `rotation`. */
function handlePoint(box, rotation, handle) {
	const c = center(box);
	const d = HANDLE_DIR[handle];
	return rotateAround(point(c.x + d.x * box.w / 2, c.y + d.y * box.h / 2), c, rotation);
}
/** The axis-aligned bounds of several shapes, or null for none. */
const selectionBounds = (shapes) => unionBoxes(shapes.map(shapeBounds));
/** Translate shapes by `delta`. */
const moveShapes = (shapes, delta) => shapes.map((s) => ({
	...s,
	x: s.x + delta.x,
	y: s.y + delta.y
}));
/** Lock a drag delta to its dominant axis (Shift while moving). */
const constrainAxis = (d) => Math.abs(d.x) >= Math.abs(d.y) ? point(d.x, 0) : point(0, d.y);
/**
* The new unrotated box when `handle` of `box` is dragged to `local` (pointer already in the box's
* unrotated frame). The opposite side stays put; sides never cross (they stop at MIN_SIZE). With
* `keepAspect` a corner scales both sides by the larger factor.
*/
function resizeBox(box, handle, local, keepAspect) {
	const d = HANDLE_DIR[handle];
	let left = box.x;
	let right = box.x + box.w;
	let top = box.y;
	let bottom = box.y + box.h;
	if (d.x === 1) right = Math.max(local.x, left + 4);
	if (d.x === -1) left = Math.min(local.x, right - 4);
	if (d.y === 1) bottom = Math.max(local.y, top + 4);
	if (d.y === -1) top = Math.min(local.y, bottom - 4);
	if (keepAspect && box.w > 0 && box.h > 0) {
		const k = d.x !== 0 && d.y !== 0 ? Math.max((right - left) / box.w, (bottom - top) / box.h) : d.x !== 0 ? (right - left) / box.w : (bottom - top) / box.h;
		const w = box.w * k;
		const h = box.h * k;
		if (d.x === 1) right = left + w;
		else if (d.x === -1) left = right - w;
		else {
			const cx = box.x + box.w / 2;
			left = cx - w / 2;
			right = cx + w / 2;
		}
		if (d.y === 1) bottom = top + h;
		else if (d.y === -1) top = bottom - h;
		else {
			const cy = box.y + box.h / 2;
			top = cy - h / 2;
			bottom = cy + h / 2;
		}
	}
	return {
		x: left,
		y: top,
		w: right - left,
		h: bottom - top
	};
}
const safeRatio = (next, prev) => prev === 0 ? 1 : next / prev;
function scalePoints(s, sx, sy) {
	return isPathShape(s) ? {
		...s,
		points: s.points.map((p) => point(p.x * sx, p.y * sy))
	} : s;
}
/**
* Resize one shape by a handle, honouring its rotation: the pointer is taken into the shape's frame,
* the box resized there, and the new centre placed so the opposite handle does not move on screen.
*/
function resizeShape(s, handle, pointer, keepAspect) {
	const c0 = shapeCenter(s);
	const local = rotateAround(pointer, c0, -s.rotation);
	const nb = resizeBox({
		x: s.x,
		y: s.y,
		w: s.w,
		h: s.h
	}, handle, local, keepAspect);
	const c = rotateAround(center(nb), c0, s.rotation);
	return scalePoints({
		...s,
		x: c.x - nb.w / 2,
		y: c.y - nb.h / 2,
		w: nb.w,
		h: nb.h
	}, safeRatio(nb.w, s.w), safeRatio(nb.h, s.h));
}
/** Resize a selection by its axis-aligned bounds: every shape's centre and size scale with the box. */
function resizeSelection(shapes, handle, pointer, keepAspect) {
	const only = shapes[0];
	if (shapes.length === 1 && only) return [resizeShape(only, handle, pointer, keepAspect)];
	const g = selectionBounds(shapes);
	if (!g) return [...shapes];
	const ng = resizeBox(g, handle, pointer, keepAspect);
	const sx = safeRatio(ng.w, g.w);
	const sy = safeRatio(ng.h, g.h);
	return shapes.map((s) => {
		const c = shapeCenter(s);
		const nc = point(ng.x + (c.x - g.x) * sx, ng.y + (c.y - g.y) * sy);
		const w = s.w * sx;
		const h = s.h * sy;
		return scalePoints({
			...s,
			x: nc.x - w / 2,
			y: nc.y - h / 2,
			w,
			h
		}, sx, sy);
	});
}
/** Rotate shapes around `pivot` by `delta` radians: centres orbit, each shape turns by the same amount. */
function rotateShapes(shapes, pivot, delta) {
	return shapes.map((s) => {
		const c = rotateAround(shapeCenter(s), pivot, delta);
		return {
			...s,
			x: c.x - s.w / 2,
			y: c.y - s.h / 2,
			rotation: s.rotation + delta
		};
	});
}
/** The rotation delta for a rotate drag from `start` to `pointer` around `pivot`, snapped with Shift. */
function rotationDelta(pivot, start, pointer, base, snap) {
	const raw = Math.atan2(pointer.y - pivot.y, pointer.x - pivot.x) - Math.atan2(start.y - pivot.y, start.x - pivot.x);
	return snap ? snapAngle(base + raw, ROTATE_SNAP) - base : raw;
}
/** Move endpoint `index` (0 = start, last = end) of a line or arrow to world point `to`. */
function moveEndpoint(s, index, to) {
	const pts = worldPoints(s).map((p, i) => i === index ? to : p);
	return pathFromWorld(s, pts);
}
/** Snap `p` around `origin` to the nearest 45° ray (Shift while drawing a line). */
function snapToAngle(origin, p) {
	const d = sub(p, origin);
	const len = Math.hypot(d.x, d.y);
	const a = snapAngle(Math.atan2(d.y, d.x), Math.PI / 4);
	return add(origin, point(Math.cos(a) * len, Math.sin(a) * len));
}
/** The box a box tool draws from `origin` to `p`; with `square` (Shift) the box is square. */
function dragBox(origin, p, square) {
	if (!square) return boxFromPoints(origin, p);
	const side = Math.max(Math.abs(p.x - origin.x), Math.abs(p.y - origin.y));
	return boxFromPoints(origin, point(origin.x + Math.sign(p.x - origin.x || 1) * side, origin.y + Math.sign(p.y - origin.y || 1) * side));
}
//#endregion
export { HANDLE_CURSOR, HANDLE_DIR, RESIZE_HANDLES, ROTATE_SNAP, constrainAxis, dragBox, handlePoint, moveEndpoint, moveShapes, resizeBox, resizeSelection, resizeShape, rotateShapes, rotationDelta, selectionBounds, snapToAngle };
