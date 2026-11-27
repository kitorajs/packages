//#region src/dom/geometry.ts
/** Height of the column-letter header row, px. */
const HEADER_HEIGHT = 24;
/** Width of the row-number gutter, px (fits "10000"). */
const GUTTER_WIDTH = 48;
/** Extra rows and columns rendered past each edge, so fast scrolling never shows blank strips. */
const OVERSCAN_ROWS = 6;
/** Extra columns rendered past each edge, so fast scrolling never shows blank strips. */
const OVERSCAN_COLS = 2;
/** `lefts[c]` is column c's left edge from the first column; `lefts[cols]` is the total width. */
function columnLefts(widths) {
	const out = [0];
	let x = 0;
	for (const w of widths) {
		x += w;
		out.push(x);
	}
	return out;
}
/** The column whose span contains `x` (clamped to the sheet). */
function columnAt(lefts, x) {
	let lo = 0;
	let hi = lefts.length - 2;
	if (hi < 0) return 0;
	while (lo < hi) {
		const mid = lo + hi + 1 >> 1;
		if ((lefts[mid] ?? 0) <= x) lo = mid;
		else hi = mid - 1;
	}
	return lo;
}
/** Whether two viewports cover the same rows and columns. */
function sameViewport(a, b) {
	return a.r0 === b.r0 && a.r1 === b.r1 && a.c0 === b.c0 && a.c1 === b.c1;
}
/**
* Rows and columns of the scrolling (non-frozen) area on screen for a scroll position,
* widened by the overscan. Frozen rows/columns are always rendered, so they are excluded.
*/
function visibleWindow(opts) {
	const { scrollTop, scrollLeft, width, height, rowHeight, rows, lefts, freezeRows, freezeCols } = opts;
	const cols = lefts.length - 1;
	const frozenH = freezeRows * rowHeight;
	const frozenW = lefts[freezeCols] ?? 0;
	const bodyH = Math.max(0, height - 24 - frozenH);
	return {
		r0: Math.max(freezeRows, freezeRows + Math.floor(scrollTop / rowHeight) - 6),
		r1: Math.min(rows - 1, freezeRows + Math.ceil((scrollTop + bodyH) / rowHeight) + 6),
		c0: Math.max(freezeCols, columnAt(lefts, scrollLeft + frozenW) - 2),
		c1: Math.min(cols - 1, columnAt(lefts, scrollLeft + Math.max(0, width - 48)) + 2)
	};
}
//#endregion
export { GUTTER_WIDTH, HEADER_HEIGHT, OVERSCAN_COLS, OVERSCAN_ROWS, columnAt, columnLefts, sameViewport, visibleWindow };
