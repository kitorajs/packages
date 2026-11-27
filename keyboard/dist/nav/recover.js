import { isElementNode } from "../dom/env.js";
import { TABBABLE_SELECTOR, firstTabbable, focusElement, isFocusable, isHiddenOrInert } from "./focus.js";
//#region src/nav/recover.ts
/** Focuses `item` itself when it can take focus, else its first tabbable; false when neither. */
function focusItem(item) {
	if (isHiddenOrInert(item)) return false;
	if (isFocusable(item) && item.matches(TABBABLE_SELECTOR)) {
		item.focus();
		return item.ownerDocument.activeElement === item;
	}
	const inner = firstTabbable(item);
	if (!inner) return false;
	inner.focus();
	return item.ownerDocument.activeElement === inner;
}
/**
* Where focus goes once a child of `level.ancestor` was removed: the sibling at the
* removed child's index, then later siblings, then earlier ones (pure over the
* DOM, exported for tests). Returns the element focused, or `null`.
*/
function recoverWithin(level) {
	const kids = [...level.ancestor.children];
	const start = Math.min(level.index, kids.length - 1);
	for (let i = start; i < kids.length; i++) {
		const kid = kids[i];
		if (kid && focusItem(kid)) return level.ancestor.ownerDocument.activeElement;
	}
	for (let i = start - 1; i >= 0; i--) {
		const kid = kids[i];
		if (kid && focusItem(kid)) return level.ancestor.ownerDocument.activeElement;
	}
	return null;
}
/** Starts the watcher; see the file header. */
function recoverFocus(options = {}) {
	const doc = options.document ?? document;
	const root = options.root ?? doc.body;
	let focused = null;
	let levels = [];
	const onFocusIn = (event) => {
		const target = event.target;
		if (!isElementNode(target) || !root.contains(target)) return;
		focused = target;
		levels = [];
		for (let child = target, parent = target.parentElement; parent && root.contains(parent); child = parent, parent = parent.parentElement) levels.push({
			ancestor: parent,
			index: [...parent.children].indexOf(child)
		});
	};
	const dropped = () => {
		const active = doc.activeElement;
		return active === null || active === doc.body || !active.isConnected;
	};
	const observer = new MutationObserver(() => {
		if (!focused || focused.isConnected || !dropped()) return;
		const removed = focused;
		focused = null;
		const level = levels.find((l) => l.ancestor.isConnected);
		if (!level) return;
		const to = recoverWithin(level) ?? (focusItem(level.ancestor) ? doc.activeElement : null) ?? (focusElement(level.ancestor) ? level.ancestor : null);
		if (to) options.onRecover?.({
			removed,
			focused: to
		});
	});
	observer.observe(root, {
		childList: true,
		subtree: true
	});
	doc.addEventListener("focusin", onFocusIn, true);
	return { detach() {
		observer.disconnect();
		doc.removeEventListener("focusin", onFocusIn, true);
	} };
}
//#endregion
export { recoverFocus, recoverWithin };
