//#region src/core/tabs.ts
/** Where the newly selected tab lies relative to the previously selected one. */
const TAB_ACTIVATION_DIRECTIONS = [
	"left",
	"right",
	"up",
	"down",
	"none"
];
/**
* The direction of a selection change: `left` / `right` along a horizontal list, `up` / `down` along a vertical one,
* by where the two tabs sit on screen (so a reordered or RTL list reports what the user sees); `none` when nothing
* was selected before or after, or the tabs share a position. A tab that is not on screen yet falls back to
* comparing the two values when both are numbers or both are strings.
*/
function tabActivationDirection({ from, to, fromCorner, toCorner, orientation }) {
	if (from == null || to == null) return "none";
	const horizontal = orientation === "horizontal";
	if (fromCorner == null || toCorner == null) {
		if (fromCorner !== toCorner && (typeof from === "number" || typeof from === "string") && typeof from === typeof to) {
			const later = to > from;
			if (horizontal) return later ? "right" : "left";
			return later ? "down" : "up";
		}
		return "none";
	}
	if (horizontal) {
		if (toCorner.left < fromCorner.left) return "left";
		if (toCorner.left > fromCorner.left) return "right";
	} else {
		if (toCorner.top < fromCorner.top) return "up";
		if (toCorner.top > fromCorner.top) return "down";
	}
	return "none";
}
/**
* The selection to switch to when the selected tab is disabled or has been removed: the first enabled tab in
* document order, or `null` when every tab is disabled. Returns `undefined` for "keep the selection": nothing is
* registered yet, the value is controlled, a selection of `null` stays `null`, a disabled tab the caller named in
* `defaultValue` stays selected, or the replacement is the selection already.
*/
function tabSelectionFallback(tabs, { value, controlled, explicitDefault, defaultValue }) {
	if (controlled || tabs.length === 0) return void 0;
	const selected = tabs.find((tab) => tab.value === value);
	const selectionIsDisabled = selected?.disabled === true;
	const selectionIsMissing = selected == null && value !== null;
	if (explicitDefault && selectionIsDisabled && value === defaultValue) return void 0;
	if (!selectionIsDisabled && !selectionIsMissing) return void 0;
	const fallback = tabs.find((tab) => !tab.disabled)?.value ?? null;
	return fallback === value ? void 0 : { value: fallback };
}
/**
* The active tab's position inside the list for the indicator: its distance from each edge of the list's
* scrollable area and its size, undone for any scale an ancestor applies (a scaled dialog) and counting how far
* the list has scrolled.
*/
function activeTabBox({ tab, list, tabSize, listSize, listScroll, tabOffset }) {
	const scaleX = listSize.width > 0 ? list.width / listSize.width : 1;
	const scaleY = listSize.height > 0 ? list.height / listSize.height : 1;
	let left;
	let top;
	if (Math.abs(scaleX) > Number.EPSILON && Math.abs(scaleY) > Number.EPSILON) {
		left = (tab.left - list.left) / scaleX + listScroll.left - listScroll.clientLeft;
		top = (tab.top - list.top) / scaleY + listScroll.top - listScroll.clientTop;
	} else {
		left = tabOffset.left;
		top = tabOffset.top;
	}
	const { width, height } = tabSize;
	return {
		left,
		right: listScroll.width - left - width,
		top,
		bottom: listScroll.height - top - height,
		width,
		height
	};
}
/** Whether the indicator has a size worth showing (not before the layout has settled). */
function isIndicatorVisible(box) {
	return box.width > 0 && box.height > 0;
}
/**
* Whether focus on a tab selects it. Automatic activation selects on keyboard focus, touch focus and focus from the
* main mouse button; a press with another button focuses without selecting.
*/
function shouldActivateOnFocus({ activateOnFocus, pressing, mainButton }) {
	return activateOnFocus && (!pressing || mainButton);
}
//#endregion
export { TAB_ACTIVATION_DIRECTIONS, activeTabBox, isIndicatorVisible, shouldActivateOnFocus, tabActivationDirection, tabSelectionFallback };
