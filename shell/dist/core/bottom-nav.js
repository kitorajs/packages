//#region src/core/bottom-nav.ts
/** The bar's height above the safe area, px: one 56 px row of items (each at least 48 px tall) plus its 1 px top border. */
const BOTTOM_NAV_HEIGHT_PX = 57;
/** How far the page must move in one direction before the bar hides or comes back, px: absorbs jitter and momentum bounce. */
const BOTTOM_NAV_SCROLL_THRESHOLD_PX = 8;
/**
* The bar's next state for one scroll step: shown while focused, at the top and at the end; hidden once the page has moved down by more
* than `threshold` since the anchor, shown again once it has moved up by more than it; otherwise unchanged (and the anchor kept, so
* slow scrolling still adds up).
*/
function nextBottomNavScroll({ hidden, anchor, top, maxTop, focused, threshold = 8 }) {
	if (focused || top <= 0 || top >= maxTop - 1) return {
		hidden: false,
		anchor: top
	};
	const delta = top - anchor;
	if (delta > threshold) return {
		hidden: true,
		anchor: top
	};
	if (delta < -threshold) return {
		hidden: false,
		anchor: top
	};
	return {
		hidden,
		anchor
	};
}
//#endregion
export { BOTTOM_NAV_HEIGHT_PX, BOTTOM_NAV_SCROLL_THRESHOLD_PX, nextBottomNavScroll };
