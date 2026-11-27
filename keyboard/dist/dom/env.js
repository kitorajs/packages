//#region src/dom/env.ts
/** `Node.ELEMENT_NODE`, spelled out so no DOM global is read at import time. */
const ELEMENT_NODE = 1;
/** `Node.DOCUMENT_FRAGMENT_NODE`: a shadow root is one. */
const FRAGMENT_NODE = 11;
/** Marks a subtree as a named scope: while focus is inside it, the context key `scope.<name>` is true (K27, K131). Space-separated names allowed. */
const SCOPE_ATTR = "data-kb-scope";
/** Marks a landmark region; the innermost one around focus is the `focusedRegion` context key (K31). */
const REGION_ATTR = "data-kb-region";
/**
* Keys a widget owns (K92): space-separated chords (`ArrowUp ArrowDown Home End j k`),
* or `*` for every key. While focus is inside the element, the global
* dispatcher leaves those keys to the widget's own handler.
*/
const OWNS_ATTR = "data-kb-owns";
/** Marks a sticky header the focus reveal must scroll past (K80); `thead` counts without it. */
const STICKY_ATTR = "data-kb-sticky";
/** The prefix of scope context keys (`scope.editor`). */
const SCOPE_PREFIX = "scope.";
/** True when a DOM exists (a browser or jsdom), false on a server or in a worker. */
function hasDom() {
	return typeof document !== "undefined" && typeof window !== "undefined";
}
/** True for an element node from any realm (the parent page or a same-origin iframe). */
function isElementNode(value) {
	return typeof value === "object" && value !== null && "nodeType" in value && value.nodeType === ELEMENT_NODE;
}
/** The shadow host of a node inside a shadow root, else `null`. */
function shadowHost(node) {
	const root = node.getRootNode();
	if (root.nodeType !== FRAGMENT_NODE || !("host" in root)) return null;
	return isElementNode(root.host) ? root.host : null;
}
/** The parent of `node` across shadow boundaries: its slot, its parent element, else its shadow host. */
function composedParent(node) {
	return node.assignedSlot ?? node.parentElement ?? shadowHost(node);
}
/** `node` and its composed ancestors, innermost first. */
function composedAncestors(node) {
	const out = [];
	for (let at = node; at; at = composedParent(at)) out.push(at);
	return out;
}
/**
* Elements on an event's composed path, innermost first (K94): a key typed in
* an input inside an open shadow root reports the input, not the host.
*/
function eventElements(event) {
	const path = event.composedPath();
	return (path.length > 0 ? path : [event.target]).filter(isElementNode);
}
/** The focused element, descending into open shadow roots (`document.activeElement` stops at the host). */
function deepActiveElement(doc) {
	let active = doc.activeElement;
	while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
	return active;
}
/** `<input type>` values that take no typing: a key on them is a shortcut, not text (K88). */
const NON_TEXT_INPUT_TYPES = /* @__PURE__ */ new Set([
	"checkbox",
	"radio",
	"button",
	"submit",
	"reset",
	"image",
	"file",
	"range",
	"color",
	"hidden"
]);
/**
* Whether typing into `el` produces text (K88, K90): a text-like `input`, a
* `textarea`, a `select` (letters pick options), an element with
* `role="textbox"` (custom editors), or `contenteditable` other than `false`.
* Inherited `contenteditable` is the caller's walk (`isEditablePath`).
*/
function isEditableElement(el) {
	const tag = el.localName;
	if (tag === "textarea" || tag === "select") return true;
	if (tag === "input") return !NON_TEXT_INPUT_TYPES.has((el.getAttribute("type") ?? "text").toLowerCase());
	if (el.getAttribute("role") === "textbox") return true;
	const editable = el.getAttribute("contenteditable");
	return editable !== null && editable.toLowerCase() !== "false";
}
/**
* Whether the innermost element of `elements` (a composed path, innermost
* first) is a typing target (K88, K90, K94). Walks up for an inherited
* `contenteditable`: the nearest element that sets the attribute decides, so a
* `contenteditable="false"` island inside a rich-text editor counts as not
* editable.
*/
function isEditablePath(elements) {
	const [target] = elements;
	if (!target) return false;
	if (isEditableElement(target)) return true;
	for (const el of elements) {
		const editable = el.getAttribute("contenteditable");
		if (editable !== null) return editable.toLowerCase() !== "false";
	}
	return false;
}
/** Space-separated tokens of `attr` on every element of `elements`, innermost first. */
function attributeTokens(elements, attr) {
	return elements.flatMap((el) => (el.getAttribute(attr) ?? "").split(/\s+/).filter((token) => token.length > 0));
}
/** The platform the page runs on, from `navigator.platform` (feature data, not a UA sniff); `win` when unknown. For hosts building their keyboard. */
function detectPlatform(nav = typeof navigator === "undefined" ? void 0 : navigator) {
	const name = nav?.platform ?? "";
	if (/mac|iphone|ipad|ipod/i.test(name)) return "mac";
	if (/linux|x11|cros/i.test(name)) return "linux";
	return "win";
}
//#endregion
export { OWNS_ATTR, REGION_ATTR, SCOPE_ATTR, SCOPE_PREFIX, STICKY_ATTR, attributeTokens, composedAncestors, composedParent, deepActiveElement, detectPlatform, eventElements, hasDom, isEditableElement, isEditablePath, isElementNode };
