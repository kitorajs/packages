//#region src/react/popup-positioner.ts
/** Custom properties the engine writes on the positioner element. */
const X_VAR = "--dk-map-popup-x";
const Y_VAR = "--dk-map-popup-y";
/** The map container a popup's anchor lives in (`MapRoot` renders it). */
const MAP_SELECTOR = "[data-dk-map]";
/** Top-left corner of a `floating` box of `size` placed against `anchor` (pure, for tests). */
function placePopup(anchor, size, placement) {
	const { side, align, sideOffset } = placement;
	const vertical = side === "top" || side === "bottom";
	const along = (start, length, own) => align === "start" ? start : align === "end" ? start + length - own : start + (length - own) / 2;
	if (vertical) return {
		x: along(anchor.left, anchor.width, size.width),
		y: side === "top" ? anchor.top - sideOffset - size.height : anchor.top + anchor.height + sideOffset
	};
	const y = along(anchor.top, anchor.height, size.height);
	return {
		x: side === "left" ? anchor.left - sideOffset - size.width : anchor.left + anchor.width + sideOffset,
		y
	};
}
/** True when the point `anchor` marks is outside the map's visible box. */
function anchorOutside(anchor, map) {
	return anchor.left < map.left || anchor.left > map.left + map.width || anchor.top < map.top || anchor.top > map.top + map.height;
}
/** Follows a map marker every frame; see the file header. */
const mapPopupPositioner = {
	name: "map-popup",
	supports: () => typeof requestAnimationFrame === "function",
	floatingStyle: () => ({
		position: "fixed",
		top: 0,
		left: 0,
		transform: `translate(var(${X_VAR}, 0px), var(${Y_VAR}, 0px))`
	}),
	position(anchor, floating, placement, onAnchorHidden) {
		const map = anchor.closest(MAP_SELECTOR);
		let last = null;
		let frame = 0;
		const tick = () => {
			const a = anchor.getBoundingClientRect();
			const p = placePopup(a, {
				width: floating.offsetWidth,
				height: floating.offsetHeight
			}, placement);
			floating.style.setProperty(X_VAR, `${Math.round(p.x)}px`);
			floating.style.setProperty(Y_VAR, `${Math.round(p.y)}px`);
			const hidden = map ? anchorOutside(a, map.getBoundingClientRect()) : false;
			if (hidden !== last) {
				last = hidden;
				onAnchorHidden(hidden);
			}
			frame = requestAnimationFrame(tick);
		};
		tick();
		return () => {
			cancelAnimationFrame(frame);
			floating.style.removeProperty(X_VAR);
			floating.style.removeProperty(Y_VAR);
		};
	}
};
//#endregion
export { anchorOutside, mapPopupPositioner, placePopup };
