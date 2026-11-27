//#region src/core/arrange.ts
/** Offset between cascaded windows: one title bar, so each title stays visible. */
const CASCADE_STEP = 32;
/**
* The rect of the `index`-th cascaded window of `size` in `area`. Slots run
* diagonally from the area's top-left (top-right when `direction` is `rtl`,
* W108) and wrap to the first slot when the next one would leave the area, so
* a long cascade never walks off the desktop.
*/
function cascadeRect(index, size, area, step = 32, direction = "ltr") {
	const room = Math.min(area.width - size.width, area.height - size.height);
	const slot = index % (step > 0 && room > 0 ? Math.floor(room / step) + 1 : 1);
	return {
		left: direction === "rtl" ? area.left + area.width - size.width - slot * step : area.left + slot * step,
		top: area.top + slot * step,
		width: size.width,
		height: size.height
	};
}
/** Splits `length` into `parts` integer spans that cover it exactly (rounded edges, so no gap or overlap). */
function spans(start, length, parts) {
	return Array.from({ length: parts }, (_, i) => {
		const a = Math.round(start + i * length / parts);
		return {
			start: a,
			size: Math.round(start + (i + 1) * length / parts) - a
		};
	});
}
/**
* `count` rects tiling `area` (W71). `columns`: side by side; `rows`: stacked;
* `grid`: ⌈√n⌉ columns, filled row by row, with the last row's windows widened
* to fill it, so the area is always covered with no hole.
*/
function tileRects(count, area, mode) {
	if (count <= 0) return [];
	if (mode === "columns") return spans(area.left, area.width, count).map((c) => ({
		left: c.start,
		top: area.top,
		width: c.size,
		height: area.height
	}));
	if (mode === "rows") return spans(area.top, area.height, count).map((r) => ({
		left: area.left,
		top: r.start,
		width: area.width,
		height: r.size
	}));
	const columns = Math.ceil(Math.sqrt(count));
	const rows = Math.ceil(count / columns);
	const out = [];
	for (const [rowIndex, row] of spans(area.top, area.height, rows).entries()) {
		const inRow = Math.min(columns, count - rowIndex * columns);
		for (const cell of spans(area.left, area.width, inRow)) out.push({
			left: cell.start,
			top: row.start,
			width: cell.size,
			height: row.size
		});
	}
	return out;
}
//#endregion
export { CASCADE_STEP, cascadeRect, tileRects };
