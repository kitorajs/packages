//#region src/core/placement.ts
/** Where the popup goes relative to its anchor. */
const POPUP_PLACEMENTS = [
	"bottom-start",
	"bottom-end",
	"right-start",
	"top-start"
];
/** Gap between anchor and popup, and the minimum distance kept from the viewport edge (px). */
const GAP = 4;
const EDGE = 8;
/** A submenu's first item lines up with its parent item: pull it up by the popup's padding plus border. */
const SUBMENU_LIFT = 5;
/** The smallest max-height a flipped popup is given, so a cramped viewport still shows a few rows (px). */
const MIN_MAX_HEIGHT = 120;
/** The default positioner: flips above when there is no room below, clamps to the viewport edges, and opens submenus to the right (or left when that does not fit). */
const placePopup = ({ anchor: a, width: w, height: h, viewportWidth: vw, viewportHeight: vh, placement }) => {
	const clampX = (x) => Math.max(EDGE, Math.min(x, vw - w - EDGE));
	if (placement === "right-start") {
		const left = a.right + GAP + w <= vw - EDGE ? a.right + GAP - 2 : Math.max(EDGE, a.left - GAP - w + 2);
		return {
			top: Math.max(EDGE, Math.min(a.top - SUBMENU_LIFT, vh - h - EDGE)),
			left,
			maxHeight: vh - 16
		};
	}
	const below = vh - a.bottom - GAP - EDGE;
	const above = a.top - GAP - EDGE;
	const wantAbove = placement === "top-start" ? above >= h || above > below : below < h && above > below;
	const maxHeight = Math.max(MIN_MAX_HEIGHT, wantAbove ? above : below);
	const height = Math.min(h, maxHeight);
	return {
		top: wantAbove ? a.top - GAP - height : a.bottom + GAP,
		left: clampX(placement === "bottom-end" ? a.right - w : a.left),
		maxHeight
	};
};
//#endregion
export { POPUP_PLACEMENTS, placePopup };
