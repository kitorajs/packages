//#region src/core/virtual.ts
/** A layout where every row is `rowHeight` px. */
function fixedLayout(count, rowHeight) {
	const n = rowHeight > 0 ? Math.max(0, count) : 0;
	return {
		count: n,
		total: n * rowHeight,
		offsetOf: (index) => Math.max(0, Math.min(index, n)) * rowHeight,
		sizeOf: () => rowHeight,
		indexAt: (offset) => n === 0 ? -1 : Math.max(0, Math.min(n - 1, Math.floor(offset / rowHeight)))
	};
}
/**
* A layout of variable-height rows: `measured` heights where known, else
* `estimate(index)`. Built as one prefix-sum array (O(count), fine for 100k
* rows) and searched in O(log count).
*/
function measuredLayout(count, estimate, measured = /* @__PURE__ */ new Map()) {
	const n = Math.max(0, count);
	const starts = new Float64Array(n + 1);
	for (let i = 0; i < n; i++) starts[i + 1] = (starts[i] ?? 0) + Math.max(0, measured.get(i) ?? estimate(i));
	const total = starts[n] ?? 0;
	const offsetOf = (index) => starts[Math.max(0, Math.min(index, n))] ?? 0;
	return {
		count: n,
		total,
		offsetOf,
		sizeOf: (index) => offsetOf(index + 1) - offsetOf(index),
		indexAt: (offset) => {
			if (n === 0) return -1;
			let lo = 0;
			let hi = n - 1;
			while (lo < hi) {
				const mid = lo + hi + 1 >> 1;
				if ((starts[mid] ?? 0) <= offset) lo = mid;
				else hi = mid - 1;
			}
			return lo;
		}
	};
}
/** Rows above and below the viewport mounted ahead of scrolling. */
const DEFAULT_OVERSCAN = 6;
/** The largest useful scrollTop: the content's end aligned with the viewport's end. */
function maxScrollTop(total, viewport) {
	return Math.max(0, total - viewport);
}
/**
* The mounted slice of `layout` for a scroll position. A scrollTop past the
* end (a list that just shrank) is clamped, so the last rows stay mounted
* instead of an empty window.
*/
function rangeOf(layout, scrollTop, viewport, overscan = 6) {
	const { count, total } = layout;
	if (count === 0) return {
		start: 0,
		end: 0,
		before: 0,
		after: 0,
		total: 0
	};
	const top = Math.max(0, Math.min(scrollTop, maxScrollTop(total, viewport)));
	const first = layout.indexAt(top);
	const last = layout.indexAt(top + Math.max(viewport, 1) - 1);
	const start = Math.max(0, first - overscan);
	const end = Math.min(count, last + 1 + overscan);
	return {
		start,
		end,
		before: layout.offsetOf(start),
		after: total - layout.offsetOf(end),
		total
	};
}
/** The mounted slice for a scroll position, fixed row heights. */
function virtualRange({ count, rowHeight, scrollTop, viewport, overscan = 6 }) {
	return rangeOf(fixedLayout(count, rowHeight), scrollTop, viewport, overscan);
}
/** Where `scrollToIndex` puts the row: its top at the viewport's top, centred, its bottom at the viewport's bottom, or the least scroll that shows it (`auto`). */
const SCROLL_ALIGNS = [
	"start",
	"center",
	"end",
	"auto"
];
/**
* The scrollTop that shows row `index` (clamped to the rows) with `align`,
* clamped to the scrollable range. `auto` returns the current scrollTop when
* the row is already fully visible. With no rows it is 0.
*/
function scrollOffsetFor(layout, index, align, scrollTop, viewport) {
	if (layout.count === 0) return 0;
	const i = Math.max(0, Math.min(index, layout.count - 1));
	const top = layout.offsetOf(i);
	const size = layout.sizeOf(i);
	const target = align === "start" ? top : align === "end" ? top + size - viewport : align === "center" ? top + size / 2 - viewport / 2 : top < scrollTop ? top : top + size > scrollTop + viewport ? top + size - viewport : scrollTop;
	return Math.max(0, Math.min(target, maxScrollTop(layout.total, viewport)));
}
/** The scrollTop that brings row `index` fully into view, or null when it already is (fixed heights; the roving source's scroll-follow). */
function scrollToReveal(index, rowHeight, scrollTop, viewport) {
	const top = index * rowHeight;
	if (top < scrollTop) return top;
	if (top + rowHeight > scrollTop + viewport) return top + rowHeight - viewport;
	return null;
}
/**
* How far to move `scrollTop` so the rows on screen stay put when rows change height: the sum of the
* changes of rows that START above the viewport's top (`layout` is the layout BEFORE the changes).
* A row starting at or below the top only pushes content below it, so it needs no correction; at the
* very top (`scrollTop` 0) nothing is anchored, and growth below is the reader's to see.
*/
function anchorShift(layout, scrollTop, changes) {
	if (scrollTop <= 0) return 0;
	let shift = 0;
	for (const { index, from, to } of changes) if (layout.offsetOf(index) < scrollTop) shift += to - from;
	return shift;
}
//#endregion
export { DEFAULT_OVERSCAN, SCROLL_ALIGNS, anchorShift, fixedLayout, maxScrollTop, measuredLayout, rangeOf, scrollOffsetFor, scrollToReveal, virtualRange };
