//#region src/dom/page-portals.ts
/** Records the nodes that are the page right now. */
function capturePagePortals(doc) {
	return new WeakSet(Array.from(doc.body.children));
}
/**
* Is `node` under a top-level body node that was not there when `pages` was taken? Crosses shadow roots to their
* hosts. A node outside the body, or with no snapshot, is not in a later portal.
*/
function isInLaterPortal(node, pages) {
	if (!pages) return false;
	const body = node.ownerDocument?.body;
	if (!body) return false;
	let top = node;
	while (top && top.parentNode !== body) top = top.parentNode ?? top.host ?? null;
	return top !== null && top.nodeType === 1 && !pages.has(top);
}
//#endregion
export { capturePagePortals, isInLaterPortal };
