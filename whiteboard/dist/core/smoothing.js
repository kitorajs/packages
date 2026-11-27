import { distToSegment, point, round2 } from "./geometry.js";
//#region src/core/smoothing.ts
/** Live smoothing weight: 0 = raw input, closer to 1 = heavier lag and smoother line. */
const DEFAULT_STREAMLINE = .45;
/** RDP tolerance in world units when a stroke ends. */
const DEFAULT_SIMPLIFY_TOLERANCE = .6;
/** The next live point: `input` pulled towards the previous point by `streamline`. */
function streamlinePoint(prev, input, streamline = DEFAULT_STREAMLINE) {
	if (!prev) return input;
	const k = 1 - Math.max(0, Math.min(.95, streamline));
	return point(prev.x + (input.x - prev.x) * k, prev.y + (input.y - prev.y) * k);
}
/** Ramer–Douglas–Peucker: drop points closer than `tolerance` to the line through their neighbours. */
function simplify(points, tolerance = DEFAULT_SIMPLIFY_TOLERANCE) {
	if (points.length <= 2) return [...points];
	const keep = new Uint8Array(points.length);
	keep[0] = 1;
	keep[points.length - 1] = 1;
	const stack = [[0, points.length - 1]];
	while (stack.length > 0) {
		const range = stack.pop();
		if (!range) break;
		const [from, to] = range;
		const a = points[from];
		const b = points[to];
		if (!a || !b) continue;
		let worst = -1;
		let worstAt = -1;
		for (let i = from + 1; i < to; i++) {
			const p = points[i];
			if (!p) continue;
			const d = distToSegment(p, a, b);
			if (d > worst) {
				worst = d;
				worstAt = i;
			}
		}
		if (worst > tolerance && worstAt > 0) {
			keep[worstAt] = 1;
			stack.push([from, worstAt], [worstAt, to]);
		}
	}
	return points.filter((_, i) => keep[i] === 1);
}
const fmt = (p) => `${round2(p.x)} ${round2(p.y)}`;
/**
* An SVG path `d` through `points`: straight for one or two points, quadratic curves through the
* midpoints otherwise. A single point becomes a dot (a zero-length segment, drawn by a round cap).
*/
function smoothPath(points) {
	const first = points[0];
	if (!first) return "";
	if (points.length === 1) return `M ${fmt(first)} L ${fmt(first)}`;
	if (points.length === 2 && points[1]) return `M ${fmt(first)} L ${fmt(points[1])}`;
	let d = `M ${fmt(first)}`;
	for (let i = 1; i < points.length - 1; i++) {
		const p = points[i];
		const q = points[i + 1];
		if (!p || !q) continue;
		d += ` Q ${fmt(p)} ${fmt(point((p.x + q.x) / 2, (p.y + q.y) / 2))}`;
	}
	const last = points.at(-1);
	return last ? `${d} L ${fmt(last)}` : d;
}
//#endregion
export { DEFAULT_SIMPLIFY_TOLERANCE, DEFAULT_STREAMLINE, simplify, smoothPath, streamlinePoint };
