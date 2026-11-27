import { HALF, bottomOf, clamp, rightOf, translateRect } from "./geometry.js";
//#region src/core/constraints.ts
/** Room for a title, its controls and a line of content; what a window gets when it names no minimum. */
const DEFAULT_MIN_SIZE = {
	width: 160,
	height: 96
};
/** Height of the title bar the `title` keep policy keeps reachable and a collapsed window shows (W24, W45). */
const DEFAULT_TITLE_HEIGHT = 32;
/** Width of a window that must stay inside the work area under the `title` policy, so its title can still be grabbed. */
const DEFAULT_MIN_VISIBLE = 64;
/** The four numeric bounds of `limits`, with the minimum clamped to the maximum (a max smaller than a min wins). */
function sizeBounds(limits) {
	const maxW = limits.max?.width ?? Number.POSITIVE_INFINITY;
	const maxH = limits.max?.height ?? Number.POSITIVE_INFINITY;
	return {
		minW: Math.min(limits.min.width, maxW),
		maxW,
		minH: Math.min(limits.min.height, maxH),
		maxH
	};
}
/** `size` inside `limits`. */
function clampSize(size, limits) {
	const b = sizeBounds(limits);
	return {
		width: clamp(size.width, b.minW, b.maxW),
		height: clamp(size.height, b.minH, b.maxH)
	};
}
/**
* `rect` moved (never resized) so `keep` holds against `area` (W45). `full`: the
* whole rect inside, pinned to the top-left when it is larger than the area;
* `title`: the top edge between the area's top and its bottom minus a title
* bar, and at least `minVisible` px of width inside horizontally.
*/
function constrainPosition(rect, area, options) {
	if (options.keep === "none") return rect;
	if (options.keep === "full") {
		const left = clamp(rect.left, area.left, rightOf(area) - rect.width);
		const top = clamp(rect.top, area.top, bottomOf(area) - rect.height);
		return {
			...rect,
			left,
			top
		};
	}
	const visible = Math.min(options.minVisible, rect.width);
	const left = clamp(rect.left, area.left - rect.width + visible, rightOf(area) - visible);
	const top = clamp(rect.top, area.top, bottomOf(area) - options.titleHeight);
	return {
		...rect,
		left,
		top
	};
}
/**
* `rect` made to fit `area` after the desktop shrank or a saved layout came from
* a bigger screen (W47, W83): each side larger than the area shrinks to it (not
* below the window's minimum), then the position is constrained by `keep`.
*/
function fitIntoArea(rect, area, limits, options) {
	const b = sizeBounds(limits);
	const width = rect.width > area.width ? Math.max(b.minW, area.width) : rect.width;
	const height = rect.height > area.height ? Math.max(b.minH, area.height) : rect.height;
	return constrainPosition({
		...rect,
		width,
		height
	}, area, options);
}
/** `value` rounded to the nearest multiple of `step` counted from `origin`; a step ≤ 0 leaves it alone (W11). */
function quantize(value, step, origin) {
	return step > 0 ? origin + Math.round((value - origin) / step) * step : value;
}
/** The rect with its top-left on the grid (W11, W31). */
function snapRectToGrid(rect, step, origin) {
	return {
		...rect,
		left: quantize(rect.left, step, origin.x),
		top: quantize(rect.top, step, origin.y)
	};
}
/**
* The rect after dragging `edge` by `delta` from `start` (W6, W8–W11). The edge
* opposite the grip stays put (or the centre, with `fromCenter`); a side-edge
* resize under an aspect lock changes the other dimension from the top or left.
* Every limit holds at once: min, max, the area and the aspect ratio; when they
* cannot all hold, the minimum wins (a window never shrinks below it).
*/
function resizeRect(start, edge, delta, options) {
	const west = edge.includes("w");
	const east = edge.includes("e");
	const north = edge.includes("n");
	const south = edge.includes("s");
	const factor = options.fromCenter ? 2 : 1;
	const cx = start.left + start.width * HALF;
	const cy = start.top + start.height * HALF;
	let width = start.width + (east ? delta.x : west ? -delta.x : 0) * factor;
	let height = start.height + (south ? delta.y : north ? -delta.y : 0) * factor;
	if (options.grid > 0 && !options.fromCenter) {
		if (east) width = quantize(start.left + width, options.grid, options.gridOrigin.x) - start.left;
		if (west) width = rightOf(start) - quantize(rightOf(start) - width, options.grid, options.gridOrigin.x);
		if (south) height = quantize(start.top + height, options.grid, options.gridOrigin.y) - start.top;
		if (north) height = bottomOf(start) - quantize(bottomOf(start) - height, options.grid, options.gridOrigin.y);
	}
	const area = options.area;
	const availW = !area ? Number.POSITIVE_INFINITY : options.fromCenter ? 2 * Math.min(cx - area.left, rightOf(area) - cx) : west ? rightOf(start) - area.left : rightOf(area) - start.left;
	const availH = !area ? Number.POSITIVE_INFINITY : options.fromCenter ? 2 * Math.min(cy - area.top, bottomOf(area) - cy) : north ? bottomOf(start) - area.top : bottomOf(area) - start.top;
	const b = sizeBounds(options.limits);
	const wLo = b.minW;
	const wHi = Math.max(wLo, Math.min(b.maxW, availW));
	const hLo = b.minH;
	const hHi = Math.max(hLo, Math.min(b.maxH, availH));
	if (options.aspect && options.aspect.ratio > 0) {
		const ratio = options.aspect.ratio;
		const ex = options.aspect.extra?.width ?? 0;
		const ey = options.aspect.extra?.height ?? 0;
		const heightOf = (w) => (w - ex) / ratio + ey;
		const widthOf = (h) => (h - ey) * ratio + ex;
		const horizontal = east || west;
		const vertical = north || south;
		const driver = horizontal && !vertical ? "width" : vertical && !horizontal ? "height" : Math.abs(width - start.width) / start.width >= Math.abs(height - start.height) / start.height ? "width" : "height";
		const lo = Math.max(wLo, widthOf(hLo));
		const hi = Math.max(lo, Math.min(wHi, widthOf(hHi)));
		width = clamp(driver === "width" ? width : widthOf(height), lo, hi);
		height = heightOf(width);
	} else {
		width = clamp(width, wLo, wHi);
		height = clamp(height, hLo, hHi);
	}
	return {
		left: options.fromCenter ? cx - width * HALF : west ? rightOf(start) - width : start.left,
		top: options.fromCenter ? cy - height * HALF : north ? bottomOf(start) - height : start.top,
		width,
		height
	};
}
/**
* The lines `rect` may cling to: the area's four edges, and the edges of every
* other window that overlaps it on the other axis (within `threshold`), so a
* window snaps beside a neighbour, not to a window far above it — macOS's rule.
*/
function magnetLines(rect, area, others, threshold) {
	const xs = [area.left, rightOf(area)];
	const ys = [area.top, bottomOf(area)];
	for (const o of others) {
		const overlapY = rect.top < bottomOf(o) + threshold && bottomOf(rect) > o.top - threshold;
		const overlapX = rect.left < rightOf(o) + threshold && rightOf(rect) > o.left - threshold;
		if (overlapY) xs.push(o.left, rightOf(o));
		if (overlapX) ys.push(o.top, bottomOf(o));
	}
	return {
		xs,
		ys
	};
}
/** The smallest shift (≤ `threshold`) that puts `a` or `b` on one of `lines`; 0 when none is close enough. */
function nearestShift(a, b, lines, threshold) {
	let best = 0;
	let bestDistance = Number.POSITIVE_INFINITY;
	for (const line of lines) for (const edge of [a, b]) {
		const distance = Math.abs(line - edge);
		if (distance <= threshold && distance < bestDistance) {
			best = line - edge;
			bestDistance = distance;
		}
	}
	return best;
}
/** `rect` shifted so its nearest edge on each axis sits on a magnet line within `threshold` px (W29, W30). */
function magnetize(rect, lines, threshold) {
	if (threshold <= 0) return rect;
	const dx = nearestShift(rect.left, rightOf(rect), lines.xs, threshold);
	const dy = nearestShift(rect.top, bottomOf(rect), lines.ys, threshold);
	return translateRect(rect, {
		x: dx,
		y: dy
	});
}
/**
* Where a maximised or snapped window lands when the user drags it away (W23,
* W41): back to its normal `size`, placed so the pointer keeps the same relative
* x on the title bar and the same distance below the top edge (capped to the
* window's height), the way both operating systems do it.
*/
function restoreUnderPointer(from, size, pointer) {
	const ratio = from.width > 0 ? clamp((pointer.x - from.left) / from.width, 0, 1) : HALF;
	const grabY = Math.min(Math.max(0, pointer.y - from.top), size.height);
	return {
		left: pointer.x - ratio * size.width,
		top: pointer.y - grabY,
		width: size.width,
		height: size.height
	};
}
//#endregion
export { DEFAULT_MIN_SIZE, DEFAULT_MIN_VISIBLE, DEFAULT_TITLE_HEIGHT, clampSize, constrainPosition, fitIntoArea, magnetLines, magnetize, quantize, resizeRect, restoreUnderPointer, sizeBounds, snapRectToGrid };
