import { sameRect } from "../core/spotlight.js";
//#region src/dom/target.ts
/** The attribute the default resolver looks for: `<button data-tour="new-project">`. */
const TOUR_TARGET_ATTRIBUTE = "data-tour";
/** `{ "data-tour": key }`, to spread on a target element. */
function tourTarget(key) {
	return { [TOUR_TARGET_ATTRIBUTE]: key };
}
/** The default resolver: `[data-tour="<key>"]` first, then the key as a CSS selector; null on the server or for an invalid selector. */
const defaultTargetResolver = (key) => {
	if (typeof document === "undefined") return null;
	const byAttribute = document.querySelector(`[${TOUR_TARGET_ATTRIBUTE}="${CSS.escape(key)}"]`);
	if (byAttribute) return byAttribute;
	try {
		return document.querySelector(key);
	} catch {
		return null;
	}
};
/** A rendered, visible element (not `display: none`, not zero-size). */
function isVisibleTarget(el) {
	const rect = el.getBoundingClientRect();
	return rect.width > 0 || rect.height > 0;
}
/**
* Resolves `key`, waiting up to `timeoutMs` for it to appear (a route that is
* still loading, a panel that animates in). Resolves to null on timeout or abort.
*/
function waitForTarget(key, resolve, timeoutMs, signal) {
	const found = () => {
		const el = resolve(key);
		return el && isVisibleTarget(el) ? el : null;
	};
	const now = found();
	if (now || timeoutMs <= 0) return Promise.resolve(now);
	return new Promise((done) => {
		let frame = 0;
		const finish = (el) => {
			observer.disconnect();
			clearTimeout(timer);
			cancelAnimationFrame(frame);
			signal?.removeEventListener("abort", abort);
			done(el);
		};
		const check = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() => {
				const el = found();
				if (el) finish(el);
			});
		};
		const abort = () => finish(null);
		const observer = new MutationObserver(check);
		observer.observe(document.body, {
			childList: true,
			subtree: true,
			attributes: true
		});
		const timer = setTimeout(() => finish(found()), timeoutMs);
		signal?.addEventListener("abort", abort);
		check();
	});
}
/** The window's inner size in px; zero on the server. */
function viewportSize() {
	return typeof window === "undefined" ? {
		width: 0,
		height: 0
	} : {
		width: window.innerWidth,
		height: window.innerHeight
	};
}
/** Copies a `DOMRect` into a plain `Rect`. */
function toRect(r) {
	return {
		x: r.x,
		y: r.y,
		width: r.width,
		height: r.height
	};
}
/**
* Calls `onChange` with the element's viewport rect whenever it moves or
* resizes (scrolling, layout shifts, animations). One rAF loop that reads one
* rect per frame and reports only real changes; returns the cleanup.
*/
function observeRect(el, onChange) {
	let last = null;
	let frame = 0;
	const tick = () => {
		const rect = toRect(el.getBoundingClientRect());
		if (!sameRect(rect, last)) {
			last = rect;
			onChange(rect);
		}
		frame = requestAnimationFrame(tick);
	};
	tick();
	return () => cancelAnimationFrame(frame);
}
/** True when the user asked the system for less motion. */
function prefersReducedMotion() {
	return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
/**
* Scrolls `el` to the middle of its scroll container when it is not fully in
* view (margin `margin`). Smooth unless reduced motion is on. Returns whether it scrolled.
*/
function revealTarget(el, margin = 24) {
	const rect = el.getBoundingClientRect();
	const view = viewportSize();
	if (rect.top >= margin && rect.left >= 0 && rect.bottom <= view.height - margin && rect.right <= view.width) return false;
	el.scrollIntoView({
		block: "center",
		inline: "nearest",
		behavior: prefersReducedMotion() ? "auto" : "smooth"
	});
	return true;
}
//#endregion
export { TOUR_TARGET_ATTRIBUTE, defaultTargetResolver, isVisibleTarget, observeRect, prefersReducedMotion, revealTarget, toRect, tourTarget, viewportSize, waitForTarget };
