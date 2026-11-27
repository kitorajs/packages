import { createLockCounter } from "../core/lock-counter.js";
//#region src/dom/scroll-lock.ts
/** Set on <html> while the lock is applied: a hook for CSS and for tests. */
const SCROLL_LOCK_ATTRIBUTE = "data-scroll-locked";
const locks = /* @__PURE__ */ new WeakMap();
function lockOf(doc) {
	let lock = locks.get(doc);
	if (!lock) {
		lock = {
			counter: createLockCounter(),
			restore: null,
			unlockTimer: null
		};
		locks.set(doc, lock);
	}
	return lock;
}
/** True on iPhone, iPad (including iPadOS, which reports as a Mac with touch) and iPod. */
function isIOS(win) {
	const nav = win.navigator;
	return /iP(?:hone|ad|od)/.test(nav.platform) || nav.platform === "MacIntel" && nav.maxTouchPoints > 1;
}
/** The scrollbar's width in px: 0 for overlay scrollbars, a page that does not overflow, and engines with no layout (jsdom reports a 0 client width). */
function scrollbarWidth(doc, win) {
	const client = doc.documentElement.clientWidth;
	return client > 0 ? Math.max(0, win.innerWidth - client) : 0;
}
function supportsScrollbarGutter() {
	return typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("scrollbar-gutter", "stable");
}
/** Sets inline styles and returns the function that puts every previous value back. */
function setStyles(el, next) {
	const previous = Object.keys(next).map((name) => [
		name,
		el.style.getPropertyValue(name),
		el.style.getPropertyPriority(name)
	]);
	for (const [name, value] of Object.entries(next)) el.style.setProperty(name, value);
	return () => {
		for (const [name, value, priority] of previous) if (value === "") el.style.removeProperty(name);
		else el.style.setProperty(name, value, priority);
	};
}
function lockOverflow(doc, win) {
	const html = doc.documentElement;
	const body = doc.body;
	const gutter = scrollbarWidth(doc, win);
	const htmlOverflow = win.getComputedStyle(html).overflowY;
	const undo = [setStyles(htmlOverflow !== "visible" && htmlOverflow !== "" ? html : body, { overflow: "hidden" })];
	if (gutter > 0) {
		if (supportsScrollbarGutter()) undo.push(setStyles(html, { "scrollbar-gutter": "stable" }));
		else undo.push(setStyles(body, { "padding-right": `calc(${win.getComputedStyle(body).paddingRight} + ${gutter}px)` }));
	}
	html.setAttribute(SCROLL_LOCK_ATTRIBUTE, "");
	return () => {
		for (const fn of undo.toReversed()) fn();
		html.removeAttribute(SCROLL_LOCK_ATTRIBUTE);
	};
}
function lockIOS(doc, win) {
	const html = doc.documentElement;
	const body = doc.body;
	const { scrollX, scrollY } = win;
	const undo = setStyles(body, {
		position: "fixed",
		top: `${-scrollY}px`,
		left: `${-scrollX}px`,
		right: "0",
		width: "100%",
		overflow: "hidden"
	});
	html.setAttribute(SCROLL_LOCK_ATTRIBUTE, "");
	return () => {
		undo();
		html.removeAttribute(SCROLL_LOCK_ATTRIBUTE);
		win.scrollTo(scrollX, scrollY);
	};
}
function applyLock(doc) {
	const win = doc.defaultView;
	if (!win) return () => {};
	const overflowY = win.getComputedStyle(doc.documentElement).overflowY;
	if (overflowY === "hidden" || overflowY === "clip") return () => {};
	return isIOS(win) ? lockIOS(doc, win) : lockOverflow(doc, win);
}
/**
* Locks the page scroll of the document `reference` belongs to (default: the global document) and
* returns the release. Each call is one hold: the page stays locked until every hold is released.
*/
function lockScroll(reference) {
	const doc = reference ? reference.nodeType === 9 ? reference : reference.ownerDocument : document;
	if (!doc) return () => {};
	const lock = lockOf(doc);
	if (lock.unlockTimer !== null) {
		clearTimeout(lock.unlockTimer);
		lock.unlockTimer = null;
	}
	const hold = lock.counter.acquire();
	if (hold.first && lock.restore === null) lock.restore = applyLock(doc);
	return () => {
		if (!hold.release()) return;
		lock.unlockTimer = setTimeout(() => {
			lock.unlockTimer = null;
			if (lock.counter.count() === 0 && lock.restore) {
				lock.restore();
				lock.restore = null;
			}
		}, 0);
	};
}
/** How many holds the document has right now (the lock is applied while this is above 0, or until the pending unlock runs). */
function scrollLockCount(doc = document) {
	return lockOf(doc).counter.count();
}
//#endregion
export { SCROLL_LOCK_ATTRIBUTE, isIOS, lockScroll, scrollLockCount };
