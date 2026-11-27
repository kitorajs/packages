//#region src/dom/measure.ts
/** Inner size of `el` along `orientation` in CSS px (content box). */
function sizeAlong(el, orientation) {
	const rect = el.getBoundingClientRect();
	return orientation === "horizontal" ? rect.width : rect.height;
}
/**
* Calls `onSize(px)` with `el`'s size along `orientation` now and whenever it
* changes. Returns the disposer. Without ResizeObserver (old jsdom) it reports
* once and never again.
*/
function observeSize(el, orientation, onSize) {
	onSize(sizeAlong(el, orientation));
	const view = el.ownerDocument.defaultView;
	if (!view || typeof view.ResizeObserver !== "function") return () => {};
	const observer = new view.ResizeObserver((entries) => {
		for (const entry of entries) {
			const box = entry.contentRect;
			onSize(orientation === "horizontal" ? box.width : box.height);
		}
	});
	observer.observe(el);
	return () => observer.disconnect();
}
/** Calls `onBox(width, height)` with `el`'s size whenever it changes (DK88's `resized` event); never for a zero box. Returns the disposer. */
function observeBox(el, onBox) {
	const view = el.ownerDocument.defaultView;
	if (!view || typeof view.ResizeObserver !== "function") return () => {};
	const observer = new view.ResizeObserver((entries) => {
		for (const entry of entries) {
			const { width, height } = entry.contentRect;
			if (width > 0 && height > 0) onBox(width, height);
		}
	});
	observer.observe(el);
	return () => observer.disconnect();
}
//#endregion
export { observeBox, observeSize, sizeAlong };
