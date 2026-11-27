//#region src/core/bars-list.ts
/** Sorts (unless `sort` is false), cuts to `limit`, and sizes each bar against `max` or the largest value. */
function buildBarsListModel(options, adapters) {
	const format = options.formatValue ?? adapters.formats.number;
	const all = options.data.map((row, i) => {
		const raw = options.value(row);
		return {
			row,
			i,
			label: options.label(row),
			value: Number.isFinite(raw) && raw > 0 ? raw : 0,
			color: options.color ? options.color(row, i) : adapters.palette.series(0)
		};
	});
	const ordered = options.sort ?? true ? all.toSorted((a, b) => b.value - a.value) : all;
	const limit = options.limit !== void 0 && options.limit >= 0 ? Math.floor(options.limit) : ordered.length;
	const shown = ordered.slice(0, limit);
	const largest = ordered.reduce((m, r) => Math.max(m, r.value), 0);
	const max = options.max !== void 0 && Number.isFinite(options.max) && options.max > 0 ? options.max : largest;
	const rows = shown.map((r) => ({
		key: `${r.label}-${r.i}`,
		row: r.row,
		label: r.label,
		value: r.value,
		share: max > 0 ? Math.min(1, r.value / max) : 0,
		color: r.color,
		text: format(r.value)
	}));
	const leftOut = ordered.length - shown.length;
	const table = {
		columns: ["", "Value"],
		rows: rows.map((r) => [r.label, r.text])
	};
	const listed = rows.slice(0, 3).map((r) => `${r.label} ${r.text}`);
	return {
		rows,
		leftOut,
		max,
		table,
		summary: rows.length ? `${options.title}. ${rows.length} ${rows.length === 1 ? "row" : "rows"}${options.sort ?? true ? ", largest first" : ""}: ${listed.join(", ")}${rows.length > 3 ? ", …" : ""}.${leftOut ? ` ${leftOut} more not shown.` : ""}` : `${options.title}. No data.`
	};
}
//#endregion
export { buildBarsListModel };
