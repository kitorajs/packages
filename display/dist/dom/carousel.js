import { pageAt } from "../core/carousel.js";
import { isRtl, prefersReducedMotion } from "./motion.js";
//#region src/dom/carousel.ts
/** Scrolls `track` so the first slide of `page` sits at its start (smooth unless reduced motion). */
function scrollTrackToPage(track, page, perView) {
	const slide = track.children[page * perView];
	if (!(slide instanceof HTMLElement)) return;
	const offset = isRtl(track) ? -(track.clientWidth - (slide.offsetLeft + slide.offsetWidth)) : slide.offsetLeft;
	track.scrollTo({
		left: offset,
		behavior: prefersReducedMotion() ? "auto" : "smooth"
	});
}
/** The page `track` currently shows, for `pages` pages separated by `gap` px. */
function trackPage(track, gap, pages) {
	return pageAt(Math.abs(track.scrollLeft), track.clientWidth + gap, pages, track.scrollWidth - track.clientWidth);
}
//#endregion
export { scrollTrackToPage, trackPage };
