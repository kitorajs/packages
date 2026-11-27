import { isElementNode } from "./node-type.js";
//#region src/dom/auto-update.ts
const OVERFLOW = /auto|scroll|overlay|hidden|clip/;
/** The element behind an anchor (the anchor itself, or a virtual anchor's context), or null. */
function anchorElement(anchor) {
	return isElement(anchor) ? anchor : anchor.contextElement ?? null;
}
const isElement = isElementNode;
/** Parent in the composed tree: through a slot to its host's tree and out of a shadow root to its host. */
function composedParent(node) {
	const slot = node.assignedSlot;
	if (slot) return slot;
	if (node.parentNode) return node.parentNode;
	const root = node.getRootNode();
	return root instanceof ShadowRoot ? root.host : null;
}
/** True for an element whose own scrollbars or clipping apply to its descendants. */
function isOverflowElement(element) {
	const { overflow, overflowX, overflowY, display } = getComputedStyle(element);
	return OVERFLOW.test(overflow + overflowY + overflowX) && display !== "inline" && display !== "contents";
}
/** Every ancestor of `node` (composed tree) that clips or scrolls, nearest first, ending with the window. */
function overflowAncestors(node) {
	const out = [];
	const win = node.ownerDocument?.defaultView ?? window;
	let current = composedParent(node);
	while (current) {
		if (isElement(current) && current !== current.ownerDocument.documentElement && isOverflowElement(current)) out.push(current);
		current = composedParent(current);
	}
	out.push(win);
	return out;
}
/** Moves `anchor` can stop fitting the box it was last measured in: the IntersectionObserver trick that reports any layout shift. */
function observeMove(element, onMove) {
	let observer = null;
	let timer;
	const root = element.ownerDocument.documentElement;
	const cleanup = () => {
		clearTimeout(timer);
		observer?.disconnect();
		observer = null;
	};
	const refresh = (skip = false, threshold = 1) => {
		cleanup();
		const measured = element.getBoundingClientRect();
		const { left, top, width, height } = measured;
		if (!skip) onMove();
		if (!width || !height) return;
		const rootMargin = `${-Math.floor(top)}px ${-Math.floor(root.clientWidth - (left + width))}px ${-Math.floor(root.clientHeight - (top + height))}px ${-Math.floor(left)}px`;
		const clamped = Math.max(0, Math.min(1, threshold)) || 1;
		let first = true;
		const handle = (entries) => {
			const ratio = entries[0]?.intersectionRatio ?? 0;
			if (ratio !== clamped) {
				if (!first) return refresh();
				if (!ratio) timer = setTimeout(() => refresh(false, 1e-7), 1e3);
				else refresh(false, ratio);
			}
			if (ratio === 1) {
				const now = element.getBoundingClientRect();
				if (now.left !== measured.left || now.top !== measured.top || now.width !== measured.width || now.height !== measured.height) refresh();
			}
			first = false;
		};
		try {
			observer = new IntersectionObserver(handle, {
				rootMargin,
				threshold: clamped,
				root: root.ownerDocument
			});
		} catch {
			observer = new IntersectionObserver(handle, {
				rootMargin,
				threshold: clamped
			});
		}
		observer.observe(element);
	};
	refresh(true);
	return cleanup;
}
/**
* Calls `update` now and on every change that can move either box, at most once per animation frame.
* Environments without `ResizeObserver` or `IntersectionObserver` (jsdom) skip those two sources.
*/
function autoUpdate(anchor, floating, update, options = {}) {
	const { ancestorScroll = true, ancestorResize = true, elementResize = typeof ResizeObserver !== "undefined", layoutShift = typeof IntersectionObserver !== "undefined" } = options;
	const context = anchorElement(anchor);
	const win = floating.ownerDocument.defaultView ?? window;
	const cleanups = [];
	let frame = 0;
	let stopped = false;
	const schedule = () => {
		if (stopped || frame) return;
		frame = requestAnimationFrame(() => {
			frame = 0;
			if (!stopped) update();
		});
	};
	if (ancestorScroll || ancestorResize) {
		const targets = /* @__PURE__ */ new Set();
		for (const node of [context, floating]) if (node) for (const ancestor of overflowAncestors(node)) targets.add(ancestor);
		if (win.visualViewport) targets.add(win.visualViewport);
		for (const target of targets) {
			if (ancestorScroll) target.addEventListener("scroll", schedule, { passive: true });
			if (ancestorResize) target.addEventListener("resize", schedule);
			cleanups.push(() => {
				target.removeEventListener("scroll", schedule);
				target.removeEventListener("resize", schedule);
			});
		}
	}
	if (layoutShift && context) cleanups.push(observeMove(context, schedule));
	if (elementResize) {
		let initial = true;
		let reobserve = 0;
		const observer = new ResizeObserver((entries) => {
			if (initial) {
				initial = false;
				return;
			}
			if (context && entries[0]?.target === context) {
				observer.unobserve(floating);
				cancelAnimationFrame(reobserve);
				reobserve = requestAnimationFrame(() => observer.observe(floating));
			}
			schedule();
		});
		if (context) observer.observe(context);
		observer.observe(floating);
		cleanups.push(() => {
			cancelAnimationFrame(reobserve);
			observer.disconnect();
		});
	}
	update();
	return () => {
		stopped = true;
		if (frame) cancelAnimationFrame(frame);
		frame = 0;
		for (const cleanup of cleanups) cleanup();
	};
}
//#endregion
export { anchorElement, autoUpdate, composedParent, isOverflowElement, overflowAncestors };
