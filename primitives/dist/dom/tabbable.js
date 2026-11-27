//#region src/dom/tabbable.ts
/** Elements that can take focus before the disabled / hidden / tabindex filters. */
const CANDIDATE_SELECTOR = [
	"a[href]",
	"area[href]",
	"button",
	"input",
	"select",
	"textarea",
	"iframe",
	"object",
	"embed",
	"summary",
	"audio[controls]",
	"video[controls]",
	"[contenteditable]:not([contenteditable='false'])",
	"[tabindex]"
].join(",");
/** Elements a browser lists as tab stops without a `tabindex` attribute although some engines report `tabIndex === -1` for them. */
const DEFAULT_STOP_SELECTOR = "audio[controls], video[controls], summary, [contenteditable]:not([contenteditable='false'])";
function isElement(node) {
	return node.nodeType === 1;
}
function isShadowRoot(node) {
	return node.nodeType === 11 && "host" in node;
}
/** The parent in the FLAT tree: a shadow root's parent is its host. */
function composedParent(node) {
	const parent = node.parentNode;
	if (parent && isShadowRoot(parent)) return parent.host;
	return parent;
}
/** Like `container.contains(node)` but looking through shadow roots: a node inside a shadow root inside `container` is contained. */
function composedContains(container, node) {
	for (let cursor = node; cursor; cursor = composedParent(cursor)) if (cursor === container) return true;
	return false;
}
function isInertOrHidden(el) {
	const win = el.ownerDocument.defaultView;
	if (!win) return true;
	for (let cursor = el; cursor; cursor = composedParent(cursor)) {
		if (!isElement(cursor)) continue;
		if (cursor.hasAttribute("inert") || cursor.hasAttribute("hidden")) return true;
		if (cursor !== el && cursor.localName === "details" && !cursor.hasAttribute("open") && !isFirstSummaryOf(el, cursor)) return true;
		const style = win.getComputedStyle(cursor);
		if (style.display === "none") return true;
		if (cursor === el && (style.visibility === "hidden" || style.visibility === "collapse")) return true;
	}
	return false;
}
/** True when `el` is the `<summary>` that labels `details` (it stays reachable while the details are closed). */
function isFirstSummaryOf(el, details) {
	return el.localName === "summary" && el.parentElement === details && details.querySelector(":scope > summary") === el;
}
function tabIndexOf(el) {
	const attr = el.getAttribute("tabindex");
	if (attr !== null) {
		const parsed = Number.parseInt(attr, 10);
		if (!Number.isNaN(parsed)) return parsed;
	}
	if (el.matches(DEFAULT_STOP_SELECTOR)) return 0;
	return el.tabIndex;
}
function isDisabled(el) {
	return el.matches(":disabled");
}
/** A radio is a stop only when it is the checked one of its group, or the group has none checked (then every radio of it is, like a browser's first-Tab behaviour). */
function isRadioStop(el) {
	if (el.type !== "radio" || el.name === "" || el.checked) return true;
	const root = el.form ?? el.getRootNode();
	return !Array.from(root.querySelectorAll("input[type=\"radio\"]")).filter((r) => r.name === el.name && r.form === el.form).some((r) => r.checked);
}
/** `inert` anywhere up the flat tree: cheap (attributes only), and the one thing `checkVisibility` does not know. */
function hasInertAncestor(el) {
	for (let cursor = el; cursor; cursor = composedParent(cursor)) if (isElement(cursor) && cursor.hasAttribute("inert")) return true;
	return false;
}
function isVisible(el) {
	if (typeof el.checkVisibility === "function") return el.checkVisibility({ visibilityProperty: true }) && !hasInertAncestor(el);
	return !isInertOrHidden(el);
}
/** True when `el` can take focus from a script or a click (tabindex -1 included), not necessarily from Tab. */
function isFocusable(el) {
	if (!isElement(el) || !el.matches(CANDIDATE_SELECTOR)) return false;
	if (isDisabled(el)) return false;
	if (el.localName === "input" && el.type === "hidden") return false;
	return isVisible(el);
}
/** True when Tab stops on `el`: focusable, `tabindex >= 0`, and not a radio its group skips. */
function isTabbable(el) {
	if (!isElement(el) || !el.matches(CANDIDATE_SELECTOR) || tabIndexOf(el) < 0) return false;
	if (!isFocusable(el)) return false;
	return !(el.localName === "input" && !isRadioStop(el));
}
function collect(root, test, out) {
	const children = Array.from(root.children);
	for (const child of children) visit(child, test, out);
}
function visit(el, test, out) {
	if (test(el)) out.push(el);
	if (el.localName === "slot") {
		const assigned = el.assignedElements({ flatten: true });
		if (assigned.length > 0) {
			for (const node of assigned) visit(node, test, out);
			return;
		}
	}
	if (el.shadowRoot) {
		collect(el.shadowRoot, test, out);
		return;
	}
	collect(el, test, out);
}
/** Every focusable element under `root` in DOM order, open shadow roots and slots followed. `root` itself is not included. */
function focusables(root) {
	const out = [];
	collect(root, isFocusable, out);
	return out;
}
/**
* Every tab stop under `root` in the order Tab visits them: positive `tabindex` ascending first, then the
* zeros in DOM order. Open shadow roots and slots are followed, closed shadow roots cannot be. `root`
* itself is not included.
*/
function tabbables(root) {
	const out = [];
	collect(root, isTabbable, out);
	const positive = out.map((el, order) => ({
		el,
		order,
		index: tabIndexOf(el)
	})).filter((s) => s.index > 0);
	if (positive.length === 0) return out;
	positive.sort((a, b) => a.index - b.index || a.order - b.order);
	return [...positive.map((s) => s.el), ...out.filter((el) => tabIndexOf(el) === 0)];
}
/**
* The tab stop after (`backwards` false) or before `from` in its document, skipping stops `skip` rejects.
* Wraps at the ends by default (null only when nothing else is a stop); with `wrap` false it stops at
* the ends and answers null there, which is what "is there a stop between here and the edge" needs.
*/
function adjacentTabbable(from, backwards, skip = () => false, wrap = true) {
	const root = from.getRootNode();
	const stops = tabbables(root instanceof Document ? root.body : isShadowRoot(root) ? root : from.ownerDocument.body);
	const at = stops.indexOf(from);
	const before = at === -1 ? stops.filter((s) => from.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_PRECEDING) : stops.slice(0, at);
	const after = at === -1 ? stops.filter((s) => from.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING) : stops.slice(at + 1);
	return (backwards ? [...before.toReversed(), ...wrap ? after.toReversed() : []] : [...after, ...wrap ? before : []]).find((el) => el !== from && !skip(el)) ?? null;
}
//#endregion
export { adjacentTabbable, composedContains, focusables, isFocusable, isTabbable, tabbables };
