import { firstAvailableTarget, tabMove } from "../core/focus.js";
import { afterCapture } from "./event-phase.js";
import { createFocusGuard, isFocusGuard } from "./focus-guards.js";
import { adjacentTabbable, composedContains, isTabbable, tabbables } from "./tabbable.js";
import { isElementNode } from "./node-type.js";
import { deepActiveElement, elementTarget, focusLeftBehind } from "./focus.js";
//#region src/dom/focus-trap.ts
function isTarget(value) {
	return "isAvailable" in value;
}
function isHtmlElement(value) {
	return isElementNode(value) && "focus" in value;
}
/** Returning focus never scrolls the page to the opener: the user may have scrolled on purpose while the layer was open. */
function quietTarget(el) {
	return {
		isAvailable: elementTarget(el).isAvailable,
		focus: () => el.focus({ preventScroll: true })
	};
}
/** Whether a region clips and scrolls its content (it is taller or wider than its box, and its overflow is not visible). */
function scrolls(el) {
	if (el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth) return false;
	const style = el.ownerDocument.defaultView?.getComputedStyle(el);
	return style != null && style.overflowY !== "visible" && style.overflowX !== "visible";
}
/**
* Whether `el` shows without scrolling any region between it and `container` (the container included). A layout-free
* environment has no overflow, so the answer there is yes and nothing changes.
*/
function visibleWithoutScrolling(el, container) {
	const box = el.getBoundingClientRect();
	for (let node = el.parentElement; node; node = node.parentElement) {
		if (scrolls(node)) {
			const room = node.getBoundingClientRect();
			if (box.top < room.top - 1 || box.bottom > room.bottom + 1 || box.left < room.left - 1 || box.right > room.right + 1) return false;
		}
		if (node === container) break;
	}
	return true;
}
/** Containers with a live trap: a release that finds its container trapped again (a quick reopen) leaves focus to the new trap. */
const trapped = /* @__PURE__ */ new WeakSet();
/** Starts a trap and focuses inside it. */
function trapFocus(options) {
	const { container } = options;
	const doc = container.ownerDocument;
	const trap = options.trap ?? true;
	const isActive = options.isActive ?? (() => true);
	const contains = options.contains ?? ((node) => composedContains(container, node));
	const previouslyFocused = deepActiveElement(doc);
	let lastFocusedInside = null;
	let released = false;
	const addedTabIndex = !container.hasAttribute("tabindex");
	if (addedTabIndex) container.setAttribute("tabindex", "-1");
	const stops = () => tabbables(container);
	function focusStop(which) {
		const list = stops();
		((which === "first" ? list[0] : list.at(-1)) ?? container).focus();
	}
	/** A paused trap's guard is a dead stop: hop over it in the direction Tab was going (judged by where focus came from). */
	function passThrough(guard, event) {
		const from = event.relatedTarget;
		const backwards = from != null && from.nodeType > 0 && (guard.compareDocumentPosition(from) & 4) !== 0;
		adjacentTabbable(guard, backwards, isFocusGuard)?.focus();
	}
	const guards = [];
	if (trap && container.parentNode) {
		const before = createFocusGuard(doc, (event) => {
			if (isActive()) focusStop("last");
			else passThrough(before, event);
		});
		const after = createFocusGuard(doc, (event) => {
			if (isActive()) focusStop("first");
			else passThrough(after, event);
		});
		container.before(before);
		container.after(after);
		guards.push(before, after);
	}
	function onKeyDown(event) {
		if (event.key !== "Tab" || event.defaultPrevented || !trap || !isActive()) return;
		const active = deepActiveElement(doc);
		if (!active || !composedContains(container, active)) return;
		const list = stops();
		const move = tabMove({
			count: list.length,
			index: list.indexOf(active),
			backwards: event.shiftKey
		});
		if (move === "native") return;
		event.preventDefault();
		if (move === "container") container.focus();
		else focusStop(move);
	}
	function onFocusIn(event) {
		const target = event.target;
		if (!isHtmlElement(target)) return;
		if (contains(target)) {
			if (composedContains(container, target) && isTabbable(target)) lastFocusedInside = target;
			return;
		}
		if (!trap || !isActive() || isFocusGuard(target) || options.accepts?.(target)) return;
		afterCapture(event, () => {
			if (released || !isActive() || options.acceptsEvent?.(event)) return;
			(lastFocusedInside?.isConnected ? lastFocusedInside : stops()[0] ?? container).focus();
		});
	}
	doc.addEventListener("keydown", onKeyDown);
	doc.addEventListener("focusin", onFocusIn, true);
	const initial = options.initialFocus;
	if (initial !== false && !composedContains(container, previouslyFocused)) {
		const resolved = typeof initial === "function" ? initial() : initial;
		if (resolved !== false) {
			const first = stops()[0];
			const target = isHtmlElement(resolved) ? resolved : first && visibleWithoutScrolling(first, container) ? first : container;
			target.focus({ preventScroll: target === container });
		}
	}
	function resolveReturn() {
		const wanted = options.returnFocus;
		if (wanted === false) return null;
		const picked = typeof wanted === "function" ? wanted() : wanted;
		if (picked === false) return null;
		const fallback = isHtmlElement(previouslyFocused) ? quietTarget(previouslyFocused) : null;
		const last = options.returnFocusFallback?.();
		const lastTarget = last ? isTarget(last) ? last : quietTarget(last) : null;
		if (!picked) return firstAvailableTarget([fallback, lastTarget]);
		return firstAvailableTarget([
			isTarget(picked) ? picked : quietTarget(picked),
			fallback,
			lastTarget
		]);
	}
	trapped.add(container);
	return { release: () => {
		if (released) return;
		released = true;
		trapped.delete(container);
		doc.removeEventListener("keydown", onKeyDown);
		doc.removeEventListener("focusin", onFocusIn, true);
		for (const guard of guards) guard.remove();
		if (addedTabIndex) container.removeAttribute("tabindex");
		queueMicrotask(() => {
			if (trapped.has(container)) return;
			const target = resolveReturn();
			if (target && focusLeftBehind(container)) target.focus();
		});
	} };
}
//#endregion
export { trapFocus, visibleWithoutScrolling };
