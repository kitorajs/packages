//#region src/core/pagination.ts
/** A non-negative whole number from a caller's count (fractions floor, negatives and NaN become 0). */
function count(value, fallback) {
	const n = value ?? fallback;
	return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : fallback;
}
/** `[from, to]` inclusive; empty when `to < from`. */
function range(from, to) {
	const out = [];
	for (let i = from; i <= to; i++) out.push(i);
	return out;
}
/**
* `page` limited to `1..totalPages` (at least 1 when the total is unknown or 0). A non-finite or fractional page is
* floored, NaN reads as 1: a controlled pager fed a stale page after the list shrank lands on the last page instead
* of an empty one.
*/
function clampPage(page, totalPages) {
	return Math.min(Math.max(1, Number.isNaN(page) ? 1 : Math.floor(page)), Number.isFinite(totalPages) ? Math.max(1, Math.floor(totalPages)) : Number.POSITIVE_INFINITY);
}
/** How many pages `totalItems` fill at `pageSize` per page (0 items is 0 pages; a size below 1 counts as 1). */
function pageCount(totalItems, pageSize) {
	if (!Number.isFinite(totalItems)) return Number.POSITIVE_INFINITY;
	return Math.ceil(Math.max(0, totalItems) / Math.max(1, Math.floor(pageSize)));
}
/** The number of items {@link paginationRange} returns once the total is larger than it (the pager's fixed width). */
function paginationWidth(siblingCount = 1, boundaryCount = 1) {
	return 2 * count(boundaryCount, 1) + 2 * count(siblingCount, 1) + 3;
}
/**
* The items a pager draws, in order. Examples with the defaults (one sibling, one boundary page):
*   page 1 of 50  → 1 2 3 4 5 … 50
*   page 25 of 50 → 1 … 24 25 26 … 50
*   page 50 of 50 → 1 … 46 47 48 49 50
*   page 4 of 7   → 1 2 3 4 5 6 7 (fits, no ellipsis)
*   page 3 of ∞   → 1 2 3 4 5 6 7 …
*/
function paginationRange({ page, totalPages, siblingCount, boundaryCount }) {
	const s = count(siblingCount, 1);
	const b = count(boundaryCount, 1);
	const width = 2 * b + 2 * s + 3;
	if (!Number.isFinite(totalPages)) {
		if (Number.isNaN(totalPages)) return [];
		const current = clampPage(page, totalPages);
		const around = Math.max(2, Math.floor(width / 2));
		const start = Math.max(1, current - around);
		const out = [];
		if (start > 1) out.push(1);
		if (start > 2) out.push("ellipsis-start");
		out.push(...range(start, start + width - 1), "ellipsis-end");
		return out;
	}
	const total = Math.max(0, Math.floor(totalPages));
	if (total <= width) return range(1, total);
	const current = clampPage(page, total);
	const siblingsStart = Math.max(Math.min(current - s, total - b - 2 * s - 1), b + 2);
	const siblingsEnd = Math.min(Math.max(current + s, b + 2 * s + 2), total - b - 1);
	const out = range(1, b);
	if (siblingsStart > b + 2) out.push("ellipsis-start");
	else if (b + 1 < total - b) out.push(b + 1);
	out.push(...range(siblingsStart, siblingsEnd));
	if (siblingsEnd < total - b - 1) out.push("ellipsis-end");
	else if (total - b > b) out.push(total - b);
	out.push(...range(Math.max(total - b + 1, b + 1), total));
	return out;
}
//#endregion
export { clampPage, pageCount, paginationRange, paginationWidth };
