//#region src/core/geometry.ts
/** Make a point from `x` and `y`. */
const point = (x, y) => ({
	x,
	y
});
/** The sum `a + b`. */
const add = (a, b) => ({
	x: a.x + b.x,
	y: a.y + b.y
});
/** The difference `a - b`. */
const sub = (a, b) => ({
	x: a.x - b.x,
	y: a.y - b.y
});
/** `a` multiplied by `k`. */
const scale = (a, k) => ({
	x: a.x * k,
	y: a.y * k
});
/** The straight-line distance between `a` and `b`. */
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** `p` rotated by `angle` radians around `origin`. */
function rotateAround(p, origin, angle) {
	if (angle === 0) return p;
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);
	const dx = p.x - origin.x;
	const dy = p.y - origin.y;
	return {
		x: origin.x + dx * cos - dy * sin,
		y: origin.y + dx * sin + dy * cos
	};
}
/** The centre of box `b`. */
const center = (b) => ({
	x: b.x + b.w / 2,
	y: b.y + b.h / 2
});
/** A box from two corners in any order (a drag from `a` to `b`). */
function boxFromPoints(a, b) {
	return {
		x: Math.min(a.x, b.x),
		y: Math.min(a.y, b.y),
		w: Math.abs(a.x - b.x),
		h: Math.abs(a.y - b.y)
	};
}
/** The smallest box around `points`; a zero box at the origin when there are none. */
function boundsOfPoints(points) {
	if (points.length === 0) return {
		x: 0,
		y: 0,
		w: 0,
		h: 0
	};
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	for (const p of points) {
		minX = Math.min(minX, p.x);
		minY = Math.min(minY, p.y);
		maxX = Math.max(maxX, p.x);
		maxY = Math.max(maxY, p.y);
	}
	return {
		x: minX,
		y: minY,
		w: maxX - minX,
		h: maxY - minY
	};
}
/** The union of boxes, or null for none. */
function unionBoxes(boxes) {
	if (boxes.length === 0) return null;
	return boundsOfPoints(boxes.flatMap((b) => [point(b.x, b.y), point(b.x + b.w, b.y + b.h)]));
}
/** The four corners of `b` rotated by `angle` around its centre, clockwise from top-left. */
function corners(b, angle) {
	const c = center(b);
	return [
		point(b.x, b.y),
		point(b.x + b.w, b.y),
		point(b.x + b.w, b.y + b.h),
		point(b.x, b.y + b.h)
	].map((p) => rotateAround(p, c, angle));
}
/** The axis-aligned box around `b` once rotated by `angle` around its centre. */
const rotatedBounds = (b, angle) => angle === 0 ? b : boundsOfPoints(corners(b, angle));
/** Whether `p` lies inside `b` (edges included). */
const boxContainsPoint = (b, p) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
/** Whether `inner` lies wholly inside `outer`. */
const boxContainsBox = (outer, inner) => inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.w <= outer.x + outer.w && inner.y + inner.h <= outer.y + outer.h;
/** Whether boxes `a` and `b` overlap or touch. */
const boxesIntersect = (a, b) => a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h;
/** Distance from `p` to the segment `a`–`b`. */
function distToSegment(p, a, b) {
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const len2 = dx * dx + dy * dy;
	if (len2 === 0) return dist(p, a);
	const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
	return dist(p, {
		x: a.x + t * dx,
		y: a.y + t * dy
	});
}
/** Distance from `p` to an open polyline; Infinity for an empty one. */
function distToPolyline(p, points) {
	if (points.length === 1 && points[0]) return dist(p, points[0]);
	let best = Infinity;
	for (let i = 1; i < points.length; i++) {
		const a = points[i - 1];
		const b = points[i];
		if (a && b) best = Math.min(best, distToSegment(p, a, b));
	}
	return best;
}
/** Snap an angle (radians) to the nearest multiple of `step`. */
const snapAngle = (angle, step) => Math.round(angle / step) * step;
/** Normalise an angle to (-π, π]. */
function normalizeAngle(angle) {
	const twoPi = Math.PI * 2;
	let a = angle % twoPi;
	if (a <= -Math.PI) a += twoPi;
	if (a > Math.PI) a -= twoPi;
	return a;
}
/** Round to 2 decimals, so saved documents and exported SVG stay short. */
const round2 = (n) => Math.round(n * 100) / 100;
//#endregion
export { add, boundsOfPoints, boxContainsBox, boxContainsPoint, boxFromPoints, boxesIntersect, center, corners, dist, distToPolyline, distToSegment, normalizeAngle, point, rotateAround, rotatedBounds, round2, scale, snapAngle, sub, unionBoxes };
