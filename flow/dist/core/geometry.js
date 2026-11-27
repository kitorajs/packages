import { DEFAULT_NODE_SIZE } from "./model.js";
//#region src/core/geometry.ts
/** The node's box in flow coordinates: fixed size, else measured, else the default. */
function nodeRect(node, sizes) {
	const measured = sizes[node.id];
	return {
		x: node.position.x,
		y: node.position.y,
		width: node.width ?? measured?.width ?? DEFAULT_NODE_SIZE.width,
		height: node.height ?? measured?.height ?? DEFAULT_NODE_SIZE.height
	};
}
/** The side a port sits on: its own `side`, else `left` for inputs and `right` for outputs. */
function portSide(port) {
	return port.side ?? (port.kind === "in" ? "left" : "right");
}
/** Position of a port along its side, 0..1: its own `offset`, else spread evenly among the side's ports. */
function portOffset(node, port) {
	if (port.offset !== void 0) return port.offset;
	const side = portSide(port);
	const onSide = (node.ports ?? []).filter((p) => portSide(p) === side && p.offset === void 0);
	return (onSide.findIndex((p) => p.id === port.id) + 1) / (onSide.length + 1);
}
/** Where an edge meets a port, in flow coordinates. */
function portPoint(node, port, sizes) {
	const r = nodeRect(node, sizes);
	const t = portOffset(node, port);
	switch (portSide(port)) {
		case "left": return {
			x: r.x,
			y: r.y + r.height * t
		};
		case "right": return {
			x: r.x + r.width,
			y: r.y + r.height * t
		};
		case "top": return {
			x: r.x + r.width * t,
			y: r.y
		};
		case "bottom": return {
			x: r.x + r.width * t,
			y: r.y + r.height
		};
	}
}
/** Unit vector pointing away from the node on a side. */
function sideVector(side) {
	switch (side) {
		case "left": return {
			x: -1,
			y: 0
		};
		case "right": return {
			x: 1,
			y: 0
		};
		case "top": return {
			x: 0,
			y: -1
		};
		case "bottom": return {
			x: 0,
			y: 1
		};
	}
}
/** The centre point of a rect. */
function center(r) {
	return {
		x: r.x + r.width / 2,
		y: r.y + r.height / 2
	};
}
/** Whether two rects overlap; rects that only touch do not. */
function rectsIntersect(a, b) {
	return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}
/** Normalises a drag from `a` to `b` (any direction) into a rect. */
function rectFromPoints(a, b) {
	return {
		x: Math.min(a.x, b.x),
		y: Math.min(a.y, b.y),
		width: Math.abs(a.x - b.x),
		height: Math.abs(a.y - b.y)
	};
}
/** Smallest rect holding every input rect, or undefined for none. */
function boundsOf(rects) {
	if (rects.length === 0) return void 0;
	let minX = Infinity;
	let minY = Infinity;
	let maxX = -Infinity;
	let maxY = -Infinity;
	for (const r of rects) {
		minX = Math.min(minX, r.x);
		minY = Math.min(minY, r.y);
		maxX = Math.max(maxX, r.x + r.width);
		maxY = Math.max(maxY, r.y + r.height);
	}
	return {
		x: minX,
		y: minY,
		width: maxX - minX,
		height: maxY - minY
	};
}
/** How far a bezier's control points reach out of their ports, at least. */
const BEZIER_MIN_REACH = 28;
/** How far a step edge runs straight out of a port before its first turn. */
const STEP_STUB = 18;
/** Corner radius of step edges. */
const STEP_RADIUS = 6;
/** The SVG path of an edge from `s` leaving through `sSide` to `t` entering through `tSide`. */
function edgePath(kind, s, sSide, t, tSide) {
	if (kind === "straight") return {
		d: `M${s.x},${s.y} L${t.x},${t.y}`,
		label: {
			x: (s.x + t.x) / 2,
			y: (s.y + t.y) / 2
		}
	};
	if (kind === "bezier") {
		const reach = Math.max(BEZIER_MIN_REACH, Math.hypot(t.x - s.x, t.y - s.y) * .4);
		const sv = sideVector(sSide);
		const tv = sideVector(tSide);
		const c1 = {
			x: s.x + sv.x * reach,
			y: s.y + sv.y * reach
		};
		const c2 = {
			x: t.x + tv.x * reach,
			y: t.y + tv.y * reach
		};
		const label = {
			x: (s.x + 3 * c1.x + 3 * c2.x + t.x) / 8,
			y: (s.y + 3 * c1.y + 3 * c2.y + t.y) / 8
		};
		return {
			d: `M${s.x},${s.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${t.x},${t.y}`,
			label
		};
	}
	const points = stepPoints(s, sSide, t, tSide);
	return {
		d: roundedPolyline(points, STEP_RADIUS),
		label: polylineMidpoint(points)
	};
}
/** Orthogonal route: a stub out of each port, then one or two elbows between the stubs. */
function stepPoints(s, sSide, t, tSide) {
	const sv = sideVector(sSide);
	const tv = sideVector(tSide);
	const a = {
		x: s.x + sv.x * STEP_STUB,
		y: s.y + sv.y * STEP_STUB
	};
	const b = {
		x: t.x + tv.x * STEP_STUB,
		y: t.y + tv.y * STEP_STUB
	};
	return dedupe([
		s,
		a,
		...sv.x !== 0 ? (sv.x > 0 ? b.x >= a.x : b.x <= a.x) ? [{
			x: (a.x + b.x) / 2,
			y: a.y
		}, {
			x: (a.x + b.x) / 2,
			y: b.y
		}] : [{
			x: a.x,
			y: (a.y + b.y) / 2
		}, {
			x: b.x,
			y: (a.y + b.y) / 2
		}] : (sv.y > 0 ? b.y >= a.y : b.y <= a.y) ? [{
			x: a.x,
			y: (a.y + b.y) / 2
		}, {
			x: b.x,
			y: (a.y + b.y) / 2
		}] : [{
			x: (a.x + b.x) / 2,
			y: a.y
		}, {
			x: (a.x + b.x) / 2,
			y: b.y
		}],
		b,
		t
	]);
}
function dedupe(points) {
	const out = [];
	for (const p of points) {
		const last = out[out.length - 1];
		if (!last || Math.abs(last.x - p.x) > .01 || Math.abs(last.y - p.y) > .01) out.push(p);
	}
	return out;
}
function roundedPolyline(points, radius) {
	const first = points[0];
	if (!first) return "";
	let d = `M${first.x},${first.y}`;
	for (let i = 1; i < points.length - 1; i++) {
		const prev = points[i - 1];
		const cur = points[i];
		const next = points[i + 1];
		if (!prev || !cur || !next) continue;
		const r = Math.min(radius, Math.hypot(cur.x - prev.x, cur.y - prev.y) / 2, Math.hypot(next.x - cur.x, next.y - cur.y) / 2);
		const p1 = towards(cur, prev, r);
		const p2 = towards(cur, next, r);
		d += ` L${p1.x},${p1.y} Q${cur.x},${cur.y} ${p2.x},${p2.y}`;
	}
	const last = points[points.length - 1];
	if (last && points.length > 1) d += ` L${last.x},${last.y}`;
	return d;
}
function towards(from, to, distance) {
	const len = Math.hypot(to.x - from.x, to.y - from.y);
	if (len === 0) return from;
	return {
		x: from.x + (to.x - from.x) / len * distance,
		y: from.y + (to.y - from.y) / len * distance
	};
}
function polylineMidpoint(points) {
	let total = 0;
	for (let i = 1; i < points.length; i++) total += dist(points[i - 1], points[i]);
	let walked = 0;
	for (let i = 1; i < points.length; i++) {
		const a = points[i - 1];
		const b = points[i];
		if (!a || !b) continue;
		const len = dist(a, b);
		if (walked + len >= total / 2 && len > 0) {
			const k = (total / 2 - walked) / len;
			return {
				x: a.x + (b.x - a.x) * k,
				y: a.y + (b.y - a.y) * k
			};
		}
		walked += len;
	}
	return points[0] ?? {
		x: 0,
		y: 0
	};
}
function dist(a, b) {
	return a && b ? Math.hypot(b.x - a.x, b.y - a.y) : 0;
}
//#endregion
export { boundsOf, center, edgePath, nodeRect, portOffset, portPoint, portSide, rectFromPoints, rectsIntersect, sideVector, stepPoints };
