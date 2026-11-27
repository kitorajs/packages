//#region src/core/geometry.ts
/** No reserved space. */
const NO_INSETS = {
	top: 0,
	right: 0,
	bottom: 0,
	left: 0
};
/** Half, for centres; named so the maths reads as intent. */
const HALF = .5;
/** The right edge of `r`. */
function rightOf(r) {
	return r.left + r.width;
}
/** The bottom edge of `r`. */
function bottomOf(r) {
	return r.top + r.height;
}
/** `value` limited to `[lo, hi]`; when the range is empty (`hi < lo`), `lo` wins, so a minimum is never broken by a maximum. */
function clamp(value, lo, hi) {
	return Math.max(lo, Math.min(value, Math.max(lo, hi)));
}
/** `r` moved by `d`. */
function translateRect(r, d) {
	return {
		left: r.left + d.x,
		top: r.top + d.y,
		width: r.width,
		height: r.height
	};
}
/** `r` shrunk by `insets`; a side never goes negative, so an over-inset desktop is an empty rect, not an inverted one. */
function insetRect(r, insets) {
	return {
		left: r.left + insets.left,
		top: r.top + insets.top,
		width: Math.max(0, r.width - insets.left - insets.right),
		height: Math.max(0, r.height - insets.top - insets.bottom)
	};
}
/** True when both rects have the same four numbers (events fire only on a real change). */
function sameRect(a, b) {
	return a.left === b.left && a.top === b.top && a.width === b.width && a.height === b.height;
}
/** `p - q`. */
function subtract(p, q) {
	return {
		x: p.x - q.x,
		y: p.y - q.y
	};
}
//#endregion
export { HALF, NO_INSETS, bottomOf, clamp, insetRect, rightOf, sameRect, subtract, translateRect };
