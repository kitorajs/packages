//#region src/core/virtual.ts
/** `offsets[i]` is the top of row `i`; the last entry is the total height (length = rows + 1). */
function rowOffsets(count, heightOf) {
	const offsets = new Float64Array(count + 1);
	for (let i = 0; i < count; i++) offsets[i + 1] = (offsets[i] ?? 0) + heightOf(i);
	return offsets;
}
/** The first row whose bottom is below `y` (the row at that pixel); `count` when `y` is past the end. */
function rowAt(offsets, y) {
	const count = offsets.length - 1;
	let lo = 0;
	let hi = count;
	while (lo < hi) {
		const mid = lo + hi >>> 1;
		if ((offsets[mid + 1] ?? 0) <= y) lo = mid + 1;
		else hi = mid;
	}
	return lo;
}
/**
* The rows visible between `scrollTop` and `scrollTop + viewport` (both in the
* list's own coordinates: subtract where the list starts inside its scroller),
* widened by `overscan` rows each way. Indexes are absolute, so a rendered row
* keeps its real position for `aria-posinset`, the dnd index and keyboard moves.
*/
function virtualWindow(offsets, scrollTop, viewport, overscan) {
	const count = offsets.length - 1;
	const total = offsets[count] ?? 0;
	if (count === 0) return {
		start: 0,
		end: 0,
		before: 0,
		after: 0
	};
	const top = Math.max(0, Math.min(scrollTop, total));
	const first = Math.min(rowAt(offsets, top), count - 1);
	const last = Math.min(rowAt(offsets, top + Math.max(0, viewport)), count - 1);
	const start = Math.max(0, first - overscan);
	const end = Math.min(count, last + 1 + overscan);
	return {
		start,
		end,
		before: offsets[start] ?? 0,
		after: total - (offsets[end] ?? total)
	};
}
/** The scrollTop (list coordinates) that brings row `index` fully into a `viewport`-tall view, or null when it already is. */
function scrollToRow(offsets, index, scrollTop, viewport) {
	const top = offsets[index];
	const bottom = offsets[index + 1];
	if (top === void 0 || bottom === void 0) return null;
	if (top < scrollTop) return top;
	if (bottom > scrollTop + viewport) return bottom - viewport;
	return null;
}
//#endregion
export { rowAt, rowOffsets, scrollToRow, virtualWindow };
