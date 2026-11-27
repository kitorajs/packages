//#region src/aggregate.ts
/** Pluck a numeric value from a row using the column's `aggregateRead` or
*  a sensible default (`row[col.id]`). Returns null when the value isn't
*  a finite number (so the aggregator can skip it). */
function pluck(col, row) {
	const reader = col.meta?.aggregateRead;
	const raw = reader ? reader(row) : row[col.id];
	if (raw == null) return null;
	const n = Number(raw);
	return Number.isFinite(n) ? n : null;
}
/**
* Compute the footer value for one column. Returns `undefined` when the
* column has no `meta.aggregate` set so the renderer can leave the cell
* empty (or render the column id, or whatever the caller wants).
*/
function computeAggregate(col, rows) {
	const fn = col.meta?.aggregate;
	if (fn === void 0) return void 0;
	if (typeof fn === "function") return fn(rows);
	const numbers = rows.map((r) => pluck(col, r)).filter((n) => n !== null);
	switch (fn) {
		case "count": return rows.length.toLocaleString();
		case "countDistinct": {
			const set = /* @__PURE__ */ new Set();
			for (const r of rows) {
				const reader = col.meta?.aggregateRead;
				set.add(reader ? reader(r) : r[col.id]);
			}
			return set.size.toLocaleString();
		}
		case "sum": return numbers.reduce((a, b) => a + b, 0).toLocaleString();
		case "avg":
			if (numbers.length === 0) return "—";
			return (numbers.reduce((a, b) => a + b, 0) / numbers.length).toLocaleString(void 0, { maximumFractionDigits: 2 });
		case "min": return numbers.length === 0 ? "—" : Math.min(...numbers).toLocaleString();
		case "max": return numbers.length === 0 ? "—" : Math.max(...numbers).toLocaleString();
	}
}
/** True when at least one column declares an aggregator. */
function hasAggregates(columns) {
	return columns.some((c) => c.meta?.aggregate !== void 0);
}
//#endregion
export { computeAggregate, hasAggregates };
