//#region src/react/scroll-into-own-scroller.ts
/**
* Brings `el` into view inside its nearest scrolling ancestor, the way `scrollIntoView({ block: "nearest" })` would,
* but never scrolls the page: `scrollIntoView` scrolls every scrollable ancestor up to the window, so a component
* below the fold that brings its active row into view on mount made the whole page jump to it.
*/
function scrollIntoOwnScroller(el, behavior = "auto") {
	for (let node = el.parentElement; node && node !== el.ownerDocument.body && node !== el.ownerDocument.documentElement; node = node.parentElement) {
		const overflow = getComputedStyle(node).overflowY;
		if (overflow !== "auto" && overflow !== "scroll" || node.scrollHeight <= node.clientHeight) continue;
		const row = el.getBoundingClientRect();
		const box = node.getBoundingClientRect();
		const delta = row.top < box.top ? row.top - box.top : row.bottom > box.bottom ? row.bottom - box.bottom : 0;
		if (delta !== 0) node.scrollBy({
			top: delta,
			behavior
		});
		return;
	}
}
//#endregion
export { scrollIntoOwnScroller };
