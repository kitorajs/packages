//#region src/dom/coords.ts
/**
* Viewport px per CSS px of `rendered` against `layout`. `offsetWidth` ignores
* transforms and `getBoundingClientRect` includes them, so their ratio is the
* scale; an element with no layout size (hidden, or jsdom) counts as unscaled.
*/
function ratio(rendered, layout) {
	return layout > 0 && rendered > 0 ? rendered / layout : 1;
}
/** Reads the desktop's frame: one `getBoundingClientRect` plus cached box metrics. */
function measureDesktop(el) {
	const box = el.getBoundingClientRect();
	return {
		rect: {
			left: box.left,
			top: box.top,
			width: box.width,
			height: box.height
		},
		scaleX: ratio(box.width, el.offsetWidth),
		scaleY: ratio(box.height, el.offsetHeight),
		borderLeft: el.clientLeft,
		borderTop: el.clientTop,
		scrollLeft: el.scrollLeft,
		scrollTop: el.scrollTop
	};
}
/** A client point in desktop coordinates. */
function toDesktopPoint(frame, clientX, clientY) {
	return {
		x: (clientX - frame.rect.left) / frame.scaleX - frame.borderLeft + frame.scrollLeft,
		y: (clientY - frame.rect.top) / frame.scaleY - frame.borderTop + frame.scrollTop
	};
}
/** The desktop's bounds in its own coordinates (W46): its padding box, origin at the top-left. */
function desktopBounds(el) {
	return {
		left: 0,
		top: 0,
		width: el.clientWidth,
		height: el.clientHeight
	};
}
//#endregion
export { desktopBounds, measureDesktop, toDesktopPoint };
