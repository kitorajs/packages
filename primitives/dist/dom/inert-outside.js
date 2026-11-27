//#region src/dom/inert-outside.ts
/** Regions that stay usable and announced while a modal is open, whatever the host passes: live regions. */
const LIVE_SELECTOR = "[aria-live]";
/** Elements that are never content: marking them does nothing for focus or the accessibility tree. */
const SKIPPED_TAGS = /* @__PURE__ */ new Set([
	"SCRIPT",
	"STYLE",
	"LINK",
	"TEMPLATE"
]);
/** How many open modals currently hold each element inert (only elements this module made inert). */
const holds = /* @__PURE__ */ new WeakMap();
function isShadowRoot(node) {
	return node.nodeType === 11 && "host" in node;
}
function isElement(node) {
	return node.nodeType === 1;
}
function hold(el, marked) {
	const count = holds.get(el) ?? 0;
	if (count === 0 && el.hasAttribute("inert")) return;
	holds.set(el, count + 1);
	if (count === 0) el.setAttribute("inert", "");
	marked.push(el);
}
function release(el) {
	const count = (holds.get(el) ?? 1) - 1;
	if (count > 0) {
		holds.set(el, count);
		return;
	}
	holds.delete(el);
	el.removeAttribute("inert");
}
/** Mark `el`, or, when it holds a kept region, descend and mark its other children. */
function markSibling(el, keepSelector, marked) {
	if (SKIPPED_TAGS.has(el.tagName)) return;
	if (el.matches(keepSelector)) return;
	if (el.querySelector(keepSelector) === null) {
		hold(el, marked);
		return;
	}
	for (const child of Array.from(el.children)) markSibling(child, keepSelector, marked);
}
/**
* Make every element outside `inside` inert, from `inside` up to its document's body, crossing shadow
* roots to their hosts. Returns the undo.
*/
function inertOutside(inside, options = {}) {
	const keepSelector = options.keep ? `${options.keep}, ${LIVE_SELECTOR}` : LIVE_SELECTOR;
	const marked = [];
	const body = inside.ownerDocument.body;
	let node = inside;
	while (node !== body) {
		const parent = node.parentNode;
		if (parent === null) break;
		for (const sibling of Array.from(parent.children)) if (sibling !== node) markSibling(sibling, keepSelector, marked);
		const next = isShadowRoot(parent) ? parent.host : parent;
		if (!isElement(next)) break;
		node = next;
	}
	let undone = false;
	return () => {
		if (undone) return;
		undone = true;
		for (const el of marked) release(el);
	};
}
//#endregion
export { inertOutside };
