//#region src/core/masonry.ts
/** Viewport widths at which a responsive `columns` map switches, in CSS pixels (Tailwind's breakpoints, `min-width`). */
const MASONRY_BREAKPOINTS = {
	sm: 640,
	md: 768,
	lg: 1024,
	xl: 1280,
	"2xl": 1536
};
/** Places items in columns: one column and top offset per height, in source order. */
function masonryLayout({ heights, columns, gap = 0, sequential = false }) {
	const count = Math.max(1, Math.floor(columns));
	const tops = Array.from({ length: count }, () => 0);
	const placements = [];
	heights.forEach((raw, i) => {
		const height = Number.isFinite(raw) && raw > 0 ? raw : 0;
		const column = sequential ? i % count : shortest(tops);
		const top = tops[column] ?? 0;
		placements.push({
			column,
			top
		});
		tops[column] = top + height + gap;
	});
	const used = tops.filter((_, column) => placements.some((p) => p.column === column));
	return {
		placements,
		columnHeights: tops,
		height: used.length === 0 ? 0 : Math.max(0, Math.max(...used) - gap)
	};
}
/** The index of the lowest value; the first one on a tie (the column nearest the inline start). */
function shortest(tops) {
	let best = 0;
	for (let i = 1; i < tops.length; i++) if ((tops[i] ?? 0) < (tops[best] ?? 0)) best = i;
	return best;
}
/**
* The column count. A number is used as is; a responsive map takes the largest breakpoint at or
* under the `viewport` width (else `base`, else 1), like Tailwind's `sm:` / `lg:`; a minimum column
* width fits as many columns of at least that width as the container's `width` holds with `gap`
* between them. Widths in CSS pixels; always at least 1.
*/
function resolveMasonryColumns(spec, width, gap = 0, viewport = width) {
	if ("minColumnWidth" in spec) {
		const min = Math.max(1, spec.minColumnWidth);
		if (!(width > 0)) return 1;
		return Math.max(1, Math.floor((width + gap) / (min + gap)));
	}
	const { columns } = spec;
	if (typeof columns === "number") return Math.max(1, Math.floor(columns));
	let picked = columns.base ?? 1;
	for (const [name, at] of Object.entries(MASONRY_BREAKPOINTS)) {
		const value = columns[name];
		if (value !== void 0 && viewport >= at) picked = value;
	}
	return Math.max(1, Math.floor(picked));
}
/** The column count before anything is measured (server render, first paint): a number as is, a map's `base`, else 1. */
function initialMasonryColumns(spec) {
	if ("minColumnWidth" in spec) return 1;
	return typeof spec.columns === "number" ? Math.max(1, Math.floor(spec.columns)) : Math.max(1, Math.floor(spec.columns.base ?? 1));
}
//#endregion
export { MASONRY_BREAKPOINTS, initialMasonryColumns, masonryLayout, resolveMasonryColumns };
