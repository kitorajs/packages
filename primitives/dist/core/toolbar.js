//#region src/core/toolbar.ts
/**
* Whether an item is disabled: the toolbar, its group or the item itself says so. A disabled toolbar disables every
* button and input in it, a disabled group the ones inside it.
*/
function toolbarItemDisabled(facts) {
	return facts.toolbar || (facts.group ?? false) || facts.own;
}
/**
* Whether the arrow keys step over an item. A disabled item stays a stop of the toolbar (it can be focused and its name read)
* unless it opted out with `focusableWhenDisabled={false}`; a link can never be disabled.
*/
function toolbarItemSkipped(facts) {
	return facts.disabled && !facts.focusableWhenDisabled;
}
/**
* Whether a text field keeps `event` for itself. A field moves its own caret with the arrow keys, so the toolbar takes a key only
* when the caret has nowhere left to go in that direction: Shift (extending a selection) and a selection that is not collapsed belong
* to the field, the key that moves forward stays with the field until the caret is at the end of the text, the key that moves back until it is at the
* start, and Home and End are always the field's (they move the caret to the ends of the line). A field with no selection
* (`selectionStart` null) is not a text field for this rule: the toolbar takes the key.
*/
function textFieldKeepsKey(event, caret, options) {
	if (caret.selectionStart === null) return false;
	if (event.key === "Home" || event.key === "End") return true;
	if (event.shiftKey || caret.selectionStart !== caret.selectionEnd) return true;
	const rtl = options.dir === "rtl";
	const forward = options.orientation === "vertical" ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
	const backward = options.orientation === "vertical" ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
	if (event.key !== backward && caret.selectionStart < caret.valueLength) return true;
	if (event.key !== forward && caret.selectionStart > 0) return true;
	return false;
}
/** The orientation of a toolbar's separator: perpendicular to the toolbar, so a horizontal toolbar has vertical dividers. */
function toolbarSeparatorOrientation(orientation) {
	return orientation === "horizontal" ? "vertical" : "horizontal";
}
//#endregion
export { textFieldKeepsKey, toolbarItemDisabled, toolbarItemSkipped, toolbarSeparatorOrientation };
