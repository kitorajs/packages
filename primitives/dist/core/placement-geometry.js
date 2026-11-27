//#region src/core/placement-geometry.ts
/** The four physical sides of an anchor a popup can sit on. */
const ANCHORED_SIDES = [
	"top",
	"right",
	"bottom",
	"left"
];
/** Alignment along the anchor's edge; `center` is the absence of an alignment suffix in a placement. */
const ANCHORED_ALIGNS = [
	"start",
	"center",
	"end"
];
/** All 12 placements, side-major (the order of `ANCHORED_SIDES`, then center, start, end). */
const ANCHORED_PLACEMENTS = ANCHORED_SIDES.flatMap((side) => [
	side,
	`${side}-start`,
	`${side}-end`
]);
/** The side of a placement. */
function sideOf(placement) {
	const side = placement.split("-")[0];
	return side === "top" || side === "right" || side === "bottom" || side === "left" ? side : "bottom";
}
/** The alignment of a placement; `center` when it has none. */
function alignOf(placement) {
	return placement.endsWith("-start") ? "start" : placement.endsWith("-end") ? "end" : "center";
}
/** The placement for a side and alignment. */
function placementOf(side, align) {
	return align === "center" ? side : `${side}-${align}`;
}
/** True when the placement is aligned (`-start` / `-end`), false for a centered one. */
function isAligned(placement) {
	return placement.includes("-");
}
const OPPOSITE_SIDE = {
	top: "bottom",
	bottom: "top",
	left: "right",
	right: "left"
};
function oppositeSide(side) {
	return OPPOSITE_SIDE[side];
}
/** The placement on the opposite side with the same alignment (`top-start` → `bottom-start`). */
function oppositePlacement(placement) {
	return placementOf(oppositeSide(sideOf(placement)), alignOf(placement));
}
/** The same side with the other alignment (`top-start` → `top-end`); a centered placement is unchanged. */
function oppositeAlignPlacement(placement) {
	const align = alignOf(placement);
	return align === "center" ? placement : placementOf(sideOf(placement), align === "start" ? "end" : "start");
}
/** The axis a side lies on: top and bottom stack along y, left and right along x. */
function sideAxis(side) {
	return side === "top" || side === "bottom" ? "y" : "x";
}
/** The axis the alignment runs along: the one the side does not lie on. */
function alignAxis(side) {
	return sideAxis(side) === "y" ? "x" : "y";
}
function oppositeAxis(axis) {
	return axis === "x" ? "y" : "x";
}
function lengthOf(axis) {
	return axis === "x" ? "width" : "height";
}
/** The side of a rendered placement as `data-side` reports it: `inline-start` / `inline-end` when the caller asked logically. */
function logicalSide(requested, rendered, rtl) {
	if (requested !== "inline-start" && requested !== "inline-end") return rendered;
	if (rendered === "right") return rtl ? "inline-start" : "inline-end";
	if (rendered === "left") return rtl ? "inline-end" : "inline-start";
	return rendered;
}
/** The physical side a request means in the given writing direction. */
function physicalSide(requested, rtl) {
	if (requested === "inline-end") return rtl ? "left" : "right";
	if (requested === "inline-start") return rtl ? "right" : "left";
	return requested;
}
/** A number or a partial per-edge padding as a full per-edge padding. */
function toPadding(padding, fallback = 0) {
	if (typeof padding === "number") return {
		top: padding,
		right: padding,
		bottom: padding,
		left: padding
	};
	return {
		top: padding?.top ?? fallback,
		right: padding?.right ?? fallback,
		bottom: padding?.bottom ?? fallback,
		left: padding?.left ?? fallback
	};
}
/** Both rectangles' overlap; a zero-size rectangle at the first one's origin when they do not overlap. */
function intersectRects(a, b) {
	const left = Math.max(a.x, b.x);
	const top = Math.max(a.y, b.y);
	const right = Math.min(a.x + a.width, b.x + b.width);
	const bottom = Math.min(a.y + a.height, b.y + b.height);
	return {
		x: left,
		y: top,
		width: right - left,
		height: bottom - top
	};
}
/** How far `rect` crosses each edge of `boundary`: positive = overflowing by that many pixels, negative = room left, 0 = flush. `padding` shrinks the boundary. */
function overflowOf(rect, boundary, padding) {
	return {
		top: boundary.y - rect.y + padding.top,
		bottom: rect.y + rect.height - (boundary.y + boundary.height) + padding.bottom,
		left: boundary.x - rect.x + padding.left,
		right: rect.x + rect.width - (boundary.x + boundary.width) + padding.right
	};
}
/** Where the popup's top-left corner goes for a placement, before any offset or collision handling. */
function coordsForPlacement(anchor, floating, placement, rtl) {
	const side = sideOf(placement);
	const vertical = sideAxis(side) === "y";
	const along = alignAxis(side);
	const length = lengthOf(along);
	const commonX = anchor.x + anchor.width / 2 - floating.width / 2;
	const commonY = anchor.y + anchor.height / 2 - floating.height / 2;
	const commonAlign = anchor[length] / 2 - floating[length] / 2;
	const coords = {
		x: 0,
		y: 0
	};
	if (side === "top") Object.assign(coords, {
		x: commonX,
		y: anchor.y - floating.height
	});
	else if (side === "bottom") Object.assign(coords, {
		x: commonX,
		y: anchor.y + anchor.height
	});
	else if (side === "right") Object.assign(coords, {
		x: anchor.x + anchor.width,
		y: commonY
	});
	else Object.assign(coords, {
		x: anchor.x - floating.width,
		y: commonY
	});
	const align = alignOf(placement);
	const direction = rtl && vertical ? -1 : 1;
	if (align === "start") coords[along] -= commonAlign * direction;
	else if (align === "end") coords[along] += commonAlign * direction;
	return coords;
}
/** The two placements flip falls back to on the other axis (`direction` picks which side of the anchor comes first). */
function oppositeAxisPlacements(placement, flipAlign, direction, rtl) {
	const side = sideOf(placement);
	const start = direction === "start";
	let sides;
	if (side === "top" || side === "bottom") sides = rtl ? start ? ["right", "left"] : ["left", "right"] : start ? ["left", "right"] : ["right", "left"];
	else sides = start ? ["top", "bottom"] : ["bottom", "top"];
	const align = alignOf(placement);
	let list = sides.map((s) => placementOf(s, align));
	if (isAligned(placement) && flipAlign) list = list.concat(list.map(oppositeAlignPlacement));
	return list;
}
/** The placements flip tries after the first, in order: the opposite alignment, the opposite side, then that side's opposite alignment. */
function expandedPlacements(placement) {
	const opposite = oppositePlacement(placement);
	return [
		oppositeAlignPlacement(placement),
		opposite,
		oppositeAlignPlacement(opposite)
	];
}
/** The two edges of the popup that line up with the anchor's, the one it is nearer to first (what flip checks when it also looks across the alignment axis). */
function alignmentEdges(placement, anchor, floating, rtl) {
	const side = sideOf(placement);
	const align = alignOf(placement);
	const along = alignAxis(side);
	let main = along === "x" ? align === (rtl ? "end" : "start") ? "right" : "left" : align === "start" ? "bottom" : "top";
	if (anchor[lengthOf(along)] > floating[lengthOf(along)]) main = oppositeSide(main);
	return [main, oppositeSide(main)];
}
/** Clamp `value` into [min, max]; when the range is inverted the minimum wins first, then the maximum, like Floating UI's `clamp`. */
function clamp(min, value, max) {
	return Math.max(min, Math.min(value, max));
}
//#endregion
export { ANCHORED_ALIGNS, ANCHORED_PLACEMENTS, ANCHORED_SIDES, alignAxis, alignOf, alignmentEdges, clamp, coordsForPlacement, expandedPlacements, intersectRects, lengthOf, logicalSide, oppositeAlignPlacement, oppositeAxis, oppositeAxisPlacements, oppositePlacement, oppositeSide, overflowOf, physicalSide, placementOf, sideAxis, sideOf, toPadding };
