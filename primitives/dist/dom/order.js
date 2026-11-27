//#region src/dom/order.ts
/** A `sort` comparator: negative when `a` comes before `b` in the document. */
function compareDocumentOrder(a, b) {
	if (a === b) return 0;
	return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}
//#endregion
export { compareDocumentOrder };
