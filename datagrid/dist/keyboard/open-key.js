/** Whether the row is registered for drag (its props carry the kit's ref), so Enter and Space are the drag's. */
function draggable(dragProps) {
	return dragProps?.ref !== void 0;
}
/** `aria-keyshortcuts` of a row that opens: `o`, plus Enter when the row has no drag. */
function openRowKeys(dragProps) {
	return draggable(dragProps) ? "o" : `Enter o`;
}
/** True when this key press opens the row: a plain `o`, or a plain Enter on a row with no drag. */
function isOpenRowKey(event, dragProps) {
	if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return false;
	if (event.key.toLowerCase() === "o") return true;
	return event.key === "Enter" && !draggable(dragProps);
}
//#endregion
export { isOpenRowKey, openRowKeys };
