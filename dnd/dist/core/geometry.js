//#region src/core/geometry.ts
/** The origin, and the "no offset" transform. */
const ORIGIN = {
	x: 0,
	y: 0
};
/** Half, for midpoints; named so the collision maths reads as intent. */
const HALF = .5;
/** True when `p` is inside `r`; the right and bottom edges are exclusive, so adjacent rects never both contain a point. */
function containsPoint(r, p) {
	return p.x >= r.left && p.x < r.left + r.width && p.y >= r.top && p.y < r.top + r.height;
}
/** The centre of `r`. */
function rectCenter(r) {
	return {
		x: r.left + r.width * HALF,
		y: r.top + r.height * HALF
	};
}
/** The four corners of `r`, top-left clockwise; closest-corners collision compares them pairwise. */
function rectCorners(r) {
	const right = r.left + r.width;
	const bottom = r.top + r.height;
	return [
		{
			x: r.left,
			y: r.top
		},
		{
			x: right,
			y: r.top
		},
		{
			x: right,
			y: bottom
		},
		{
			x: r.left,
			y: bottom
		}
	];
}
/** Euclidean distance between two points. */
function distance(a, b) {
	return Math.hypot(a.x - b.x, a.y - b.y);
}
/** `r` moved by `offset`. */
function translateRect(r, offset) {
	return {
		left: r.left + offset.x,
		top: r.top + offset.y,
		width: r.width,
		height: r.height
	};
}
/** Area of the overlap of `a` and `b` (0 when they do not touch). */
function intersectionArea(a, b) {
	const w = Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left);
	const h = Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top);
	return w > 0 && h > 0 ? w * h : 0;
}
/** A zero-size rect at `p`: the dragged "rect" when the source has no measured box (a file, a scripted drag). */
function pointRect(p) {
	return {
		left: p.x,
		top: p.y,
		width: 0,
		height: 0
	};
}
/** `a - b`, component-wise. */
function subtract(a, b) {
	return {
		x: a.x - b.x,
		y: a.y - b.y
	};
}
/** `a + b`, component-wise. */
function add(a, b) {
	return {
		x: a.x + b.x,
		y: a.y + b.y
	};
}
//#endregion
export { ORIGIN, add, containsPoint, distance, intersectionArea, pointRect, rectCenter, rectCorners, subtract, translateRect };
