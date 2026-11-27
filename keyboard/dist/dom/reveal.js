import { STICKY_ATTR } from "./env.js";
//#region src/dom/reveal.ts
/**
* How far to scroll the container (positive = down) so `item` is fully visible
* inside `view` minus the obstructions; 0 when it already is. When the item is
* taller than the free space its top wins.
*/
function revealOffset(item, view, obstruction) {
	const freeTop = view.top + obstruction.top;
	const freeBottom = view.bottom - obstruction.bottom;
	if (item.top < freeTop) return item.top - freeTop;
	if (item.bottom > freeBottom) return Math.min(item.bottom - freeBottom, item.top - freeTop);
	return 0;
}
/** True when `el` scrolls vertically. */
function scrollsY(el) {
	const overflow = getComputedStyle(el).overflowY;
	return (overflow === "auto" || overflow === "scroll" || overflow === "overlay") && el.scrollHeight > el.clientHeight;
}
/** The nearest vertically scrolling ancestor, else the document's scrolling element. */
function scrollContainer(el) {
	for (let at = el.parentElement; at; at = at.parentElement) if (scrollsY(at)) return at;
	return el.ownerDocument.scrollingElement;
}
/** The space the container's sticky bars cover at its top and bottom, excluding any bar that holds `item`. */
function obstructionIn(container, item, view) {
	let top = 0;
	let bottom = 0;
	for (const bar of container.querySelectorAll(`[${STICKY_ATTR}], thead`)) {
		if (bar.contains(item) || getComputedStyle(bar).position !== "sticky") continue;
		const rect = bar.getBoundingClientRect();
		if ((rect.top + rect.bottom) / 2 < (view.top + view.bottom) / 2) top = Math.max(top, rect.bottom - view.top);
		else bottom = Math.max(bottom, view.bottom - rect.top);
	}
	return {
		top,
		bottom
	};
}
/** Scrolls `el`'s container so `el` is visible below / above its sticky bars (K80). Returns the px scrolled. */
function revealElement(el) {
	const container = scrollContainer(el);
	if (!container) return 0;
	const doc = el.ownerDocument;
	const isPage = container === doc.scrollingElement;
	const box = container.getBoundingClientRect();
	const view = isPage ? {
		top: 0,
		bottom: doc.defaultView?.innerHeight ?? box.bottom
	} : {
		top: box.top,
		bottom: box.top + container.clientHeight
	};
	const rect = el.getBoundingClientRect();
	const delta = revealOffset({
		top: rect.top,
		bottom: rect.bottom
	}, view, obstructionIn(container, el, view));
	if (delta !== 0) container.scrollTop += delta;
	return delta;
}
//#endregion
export { revealElement, revealOffset };
