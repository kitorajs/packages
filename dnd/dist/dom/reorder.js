//#region src/dom/reorder.ts
/** How a node was moved: the closed set `moveNode` reports, so a demo or test can show which path ran. */
const MOVE_METHODS = ["moveBefore", "insertBefore"];
function isMoveBefore(value) {
	return typeof value === "function";
}
/**
* The browser's `moveBefore`, read through `Reflect` because the TypeScript DOM
* lib may not declare it yet; null where the platform lacks it (feature
* detection, never UA sniffing).
*/
function nativeMoveBefore() {
	if (typeof Element === "undefined") return null;
	const candidate = Reflect.get(Element.prototype, "moveBefore");
	return isMoveBefore(candidate) ? candidate : null;
}
/** Whether this browser keeps node state across a reorder. */
function hasMoveBefore() {
	return nativeMoveBefore() !== null;
}
/**
* Moves `node` before `before` (null = append) inside `parent` and returns the
* method used. Focus inside `node` is kept: free with moveBefore, restored
* (without scrolling) after an insertBefore (D112).
*/
function moveNode(parent, node, before, options = {}) {
	if (node === before) return "moveBefore";
	const native = options.method === "insertBefore" ? null : nativeMoveBefore();
	if (native && node.isConnected && parent.isConnected) try {
		Reflect.apply(native, parent, [node, before]);
		return "moveBefore";
	} catch {}
	const active = node.ownerDocument.activeElement;
	const hadFocus = active instanceof HTMLElement && node.contains(active) ? active : null;
	parent.insertBefore(node, before);
	if (hadFocus && hadFocus.isConnected && node.ownerDocument.activeElement !== hadFocus) hadFocus.focus({ preventScroll: true });
	return "insertBefore";
}
/**
* Reorders `parent`'s element children to match `order` (each element must be
* a child of `parent`), moving only the nodes that are out of place; returns
* the method of the last move, or null when nothing moved.
*/
function reorderChildren(parent, order, options = {}) {
	let method = null;
	let cursor = parent.firstElementChild;
	for (const el of order) {
		if (el === cursor) {
			cursor = cursor.nextElementSibling;
			continue;
		}
		method = moveNode(parent, el, cursor, options);
	}
	return method;
}
//#endregion
export { MOVE_METHODS, hasMoveBefore, moveNode, reorderChildren };
