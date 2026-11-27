import { isElementNode } from "../dom/env.js";
//#region src/nav/focus.ts
/** Natively tabbable elements plus explicit `tabindex`; filtered by `isTabbable` for `-1`, hidden and inert. */
const TABBABLE_SELECTOR = [
	"a[href]",
	"area[href]",
	"button:not([disabled])",
	"input:not([disabled]):not([type=hidden])",
	"select:not([disabled])",
	"textarea:not([disabled])",
	"iframe",
	"summary",
	"[contenteditable]:not([contenteditable=false])",
	"[tabindex]"
].join(",");
/** True when `value` is an element that can take focus (has `focus()` and `tabIndex`), from any realm. */
function isFocusable(value) {
	return isElementNode(value) && "focus" in value && "tabIndex" in value && "dataset" in value;
}
/** True when `el` is hidden or inert by attribute (itself or an ancestor); layout is not read, so it works in jsdom. */
function isHiddenOrInert(el) {
	return el.closest("[hidden],[inert],[aria-hidden=true]") !== null;
}
/** Focusable by Tab: matches the selector, `tabIndex >= 0`, not hidden or inert. */
function isTabbable(el) {
	return isFocusable(el) && el.matches(TABBABLE_SELECTOR) && el.tabIndex >= 0 && !isHiddenOrInert(el);
}
/** The first tabbable element inside `root` (not `root` itself), or `null`. */
function firstTabbable(root) {
	return [...root.querySelectorAll(TABBABLE_SELECTOR)].find(isTabbable) ?? null;
}
/**
* Focuses `el`, giving it `tabindex="-1"` first when it is not focusable on its
* own (a region or a list container), so focus never falls to `body`.
*/
function focusElement(el, options = {}) {
	if (!isFocusable(el)) return false;
	if (!el.matches(TABBABLE_SELECTOR) && el.getAttribute("tabindex") === null) el.tabIndex = -1;
	el.focus(options);
	return el.ownerDocument.activeElement === el;
}
//#endregion
export { TABBABLE_SELECTOR, firstTabbable, focusElement, isFocusable, isHiddenOrInert, isTabbable };
