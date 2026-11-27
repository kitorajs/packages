//#region src/core/stack.ts
/**
* Stacks `columns` (one array of values per series, all the same length as the data) in order.
* Positive values grow up from zero and negative values grow down from zero on their own baselines,
* so a mixed stack (profit and loss) diverges from the axis instead of overlapping (d3's stackOffsetDiverging).
* A missing value takes no space and yields `null`, so the series above it stays put.
*/
function stackColumns(columns) {
	const length = columns.reduce((max, column) => Math.max(max, column.length), 0);
	const positive = Array.from({ length }, () => 0);
	const negative = Array.from({ length }, () => 0);
	return columns.map((column) => {
		const spans = [];
		for (let i = 0; i < length; i++) {
			const value = column[i];
			if (value === null || value === void 0 || !Number.isFinite(value)) spans.push(null);
			else if (value >= 0) {
				spans.push([positive[i], positive[i] + value]);
				positive[i] += value;
			} else {
				spans.push([negative[i] + value, negative[i]]);
				negative[i] += value;
			}
		}
		return spans;
	});
}
/** Rescales each row of `columns` to shares of its row total (0–1), for 100% stacks; an all-zero row stays zero. */
function normaliseColumns(columns) {
	const length = columns.reduce((max, column) => Math.max(max, column.length), 0);
	const totals = Array.from({ length }, () => 0);
	for (const column of columns) column.forEach((v, i) => {
		if (v !== null && Number.isFinite(v)) totals[i] += Math.abs(v);
	});
	return columns.map((column) => column.map((v, i) => v === null || !Number.isFinite(v) ? null : totals[i] === 0 ? 0 : v / totals[i]));
}
//#endregion
export { normaliseColumns, stackColumns };
