//#region src/dom/scroll-metrics.ts
/** Read `element`'s metrics now. */
function readScrollMetrics(element) {
	return {
		top: element.scrollTop,
		left: element.scrollLeft,
		height: element.clientHeight,
		width: element.clientWidth,
		scrollHeight: element.scrollHeight,
		scrollWidth: element.scrollWidth
	};
}
/**
* Call `onChange` with `element`'s metrics now, on every scroll, and whenever it is resized. Returns the
* function that stops it. Without `ResizeObserver` (old browsers, a test) only scrolls are followed.
*/
function observeScrollMetrics(element, onChange) {
	const read = () => onChange(readScrollMetrics(element));
	read();
	element.addEventListener("scroll", read, { passive: true });
	const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(read);
	observer?.observe(element);
	return () => {
		element.removeEventListener("scroll", read);
		observer?.disconnect();
	};
}
//#endregion
export { observeScrollMetrics, readScrollMetrics };
