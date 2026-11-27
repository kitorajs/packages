//#region src/core/carousel.ts
/** Pages for `count` slides shown `perView` at a time, stepping one page = `perView` slides. */
function pageCount(count, perView) {
	if (count <= 0) return 0;
	return Math.max(1, Math.ceil(count / Math.max(1, Math.floor(perView))));
}
/** The page `delta` steps from `page`; wraps with `loop`, else clamps to the ends. */
function stepPage(page, delta, pages, loop) {
	if (pages <= 0) return 0;
	const next = page + delta;
	if (loop) return (next % pages + pages) % pages;
	return Math.min(Math.max(next, 0), pages - 1);
}
/**
* The page a scroll position shows: the nearest of the page start offsets.
* `scrollStart` is the logical start (positive in RTL too). The last page snaps
* to the end of the track, so a scroll within a pixel of the max is the last page.
*/
function pageAt(scrollStart, pageWidth, pages, maxScroll) {
	if (pages <= 1 || pageWidth <= 0) return 0;
	if (maxScroll > 0 && scrollStart >= maxScroll - 1) return pages - 1;
	return Math.min(Math.max(Math.round(scrollStart / pageWidth), 0), pages - 1);
}
//#endregion
export { pageAt, pageCount, stepPage };
