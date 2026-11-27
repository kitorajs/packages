//#region src/dom/node-type.ts
/** A DOM node from any realm. */
function isNodeLike(value) {
	return typeof value === "object" && value !== null && typeof value.nodeType === "number";
}
/** An element from any realm. */
function isElementNode(value) {
	return isNodeLike(value) && value.nodeType === 1;
}
/** An element that can take focus and carries an inline style (HTML or SVG), from any realm. */
function isFocusableElementNode(value) {
	return isElementNode(value) && "focus" in value && "style" in value;
}
/** An HTML element from any realm (SVG and MathML elements are not). */
function isHtmlElementNode(value) {
	return isElementNode(value) && value.namespaceURI === "http://www.w3.org/1999/xhtml";
}
/** A mouse or pointer event from any realm (a keyboard event carries no `button`). */
function isMouseEventLike(value) {
	return typeof value === "object" && value !== null && typeof value.button === "number" && typeof value.clientX === "number";
}
/** The innermost element an event came from, looking into open shadow roots (`event.target` is retargeted to the host). */
function eventTargetElement(event) {
	const first = event.composedPath()[0] ?? event.target;
	return isElementNode(first) ? first : null;
}
//#endregion
export { eventTargetElement, isElementNode, isFocusableElementNode, isHtmlElementNode, isMouseEventLike, isNodeLike };
