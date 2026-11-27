import { containsPoint, distance, intersectionArea, rectCenter, rectCorners } from "./geometry.js";
//#region src/core/collision.ts
const byValueAscending = (a, b) => a.value - b.value;
const byValueDescending = (a, b) => b.value - a.value;
/**
* Targets containing the pointer, smallest first (D51, the default). Smallest
* first puts the innermost of nested targets ahead, and the value is the area
* so a caller can see why.
*/
const pointerWithin = ({ pointer, targets }) => targets.filter((t) => containsPoint(t.rect, pointer)).map((t) => ({
	id: t.id,
	value: t.rect.width * t.rect.height
})).toSorted(byValueAscending);
/** How far a point lies outside `r` (0 inside): the gap `pointerNear` measures. */
function outsideDistance(r, p) {
	const dx = Math.max(r.left - p.x, 0, p.x - (r.left + r.width));
	const dy = Math.max(r.top - p.y, 0, p.y - (r.top + r.height));
	return Math.hypot(dx, dy);
}
/**
* `pointerWithin`, plus a slack for the gaps between items: targets
* within `slack` px of the pointer that are smaller than the innermost target
* under it (or any, when it is under none) count first, nearest first. A list with `gap-1` then never drops to "over nothing" while
* the pointer crosses between two rows (no flicker of the opened gap), yet a
* pointer clearly outside the list still hits nothing, so a drop there still
* goes home (D62). The sortable presets use it with the list's gap.
*/
function pointerNear(slack) {
	return (input) => {
		const inside = pointerWithin(input);
		if (slack <= 0) return inside;
		const insideIds = new Set(inside.map((h) => h.id));
		const innermost = input.targets.find((t) => t.id === inside[0]?.id);
		const area = (r) => r.width * r.height;
		return [...input.targets.filter((t) => !insideIds.has(t.id) && (!innermost || area(t.rect) < area(innermost.rect))).map((t) => ({
			id: t.id,
			value: outsideDistance(t.rect, input.pointer)
		})).filter((c) => c.value <= slack).toSorted(byValueAscending), ...inside];
	};
}
/**
* Targets the dragged box overlaps, by overlap ratio (overlap area / target
* target area), largest first (D52). Good for free canvases and grids where the
* pointer may sit outside the box being dragged.
*/
const rectIntersection = ({ dragRect, targets }) => targets.map((t) => {
	const area = t.rect.width * t.rect.height;
	return {
		id: t.id,
		value: area > 0 ? intersectionArea(dragRect, t.rect) / area : 0
	};
}).filter((c) => c.value > 0).toSorted(byValueDescending);
/** Every target, by distance from the dragged box's centre to its centre, nearest first (D52). Never empty while targets exist. */
const closestCenter = ({ dragRect, targets }) => {
	const center = rectCenter(dragRect);
	return targets.map((t) => ({
		id: t.id,
		value: distance(center, rectCenter(t.rect))
	})).toSorted(byValueAscending);
};
/** Every target, by the summed distance of matching corners, nearest first (D52): steadier than centres for items of mixed size. */
const closestCorners = ({ dragRect, targets }) => {
	const dragCorners = rectCorners(dragRect);
	return targets.map((t) => {
		const corners = rectCorners(t.rect);
		const value = dragCorners.reduce((sum, c, i) => {
			const other = corners[i];
			return other ? sum + distance(c, other) : sum;
		}, 0);
		return {
			id: t.id,
			value
		};
	}).toSorted(byValueAscending);
};
/**
* Wraps a detector so a target behind the direction of motion cannot steal the
* drag from the current one (D53). While moving down, a hit whose centre is
* above the dragged box's centre is dropped unless it is the current target;
* same per axis. If that empties the list the base result stands, so the bias
* only ever removes flicker, never all targets.
*/
function directionBiased(base) {
	return (input) => {
		const hits = base(input);
		const center = rectCenter(input.dragRect);
		const rects = new Map(input.targets.map((t) => [t.id, t.rect]));
		const ahead = (hit) => {
			if (hit.id === input.previous) return true;
			const rect = rects.get(hit.id);
			if (!rect) return true;
			const c = rectCenter(rect);
			const okX = input.direction.x === 0 || Math.sign(c.x - center.x) !== -input.direction.x;
			const okY = input.direction.y === 0 || Math.sign(c.y - center.y) !== -input.direction.y;
			return okX && okY;
		};
		const biased = hits.filter(ahead);
		return biased.length > 0 ? biased : hits;
	};
}
/** The edge of `rect` nearest `point`, among `edges` (D55). Ties go to the earlier edge in `edges`. */
function closestEdge(rect, point, edges) {
	const gap = (edge) => {
		switch (edge) {
			case "top": return Math.abs(point.y - rect.top);
			case "bottom": return Math.abs(rect.top + rect.height - point.y);
			case "left": return Math.abs(point.x - rect.left);
			case "right": return Math.abs(rect.left + rect.width - point.x);
		}
	};
	let best = null;
	let bestGap = Number.POSITIVE_INFINITY;
	for (const edge of edges) {
		const g = gap(edge);
		if (g < bestGap) {
			best = edge;
			bestGap = g;
		}
	}
	return best;
}
/** Largest legal `insideBand`: half the box on each side of the middle is the whole box. */
const MAX_INSIDE_BAND = .5;
/**
* The drop position `point` means on an item target's `rect`. Pure maths: the
* fraction along the axis, then the band. Out-of-range bands clamp to [0, 0.5].
*/
function positionInRect(rect, point, options) {
	const horizontal = options.axis === "x";
	const size = horizontal ? rect.width : rect.height;
	const offset = horizontal ? point.x - rect.left : point.y - rect.top;
	const raw = size > 0 ? offset / size : 0;
	const fraction = horizontal && options.direction === "rtl" ? 1 - raw : raw;
	const band = Math.min(MAX_INSIDE_BAND, Math.max(0, options.insideBand ?? 0));
	if (band > 0 && Math.abs(fraction - .5) <= band) return "inside";
	return fraction < .5 ? "before" : "after";
}
//#endregion
export { MAX_INSIDE_BAND, closestCenter, closestCorners, closestEdge, directionBiased, pointerNear, pointerWithin, positionInRect, rectIntersection };
