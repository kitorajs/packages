//#region src/dom/index.ts
/** Prefix of every BroadcastChannel name, so a collab room never collides with an app's own channel. */
const BROADCAST_PREFIX = "kitora-collab:";
/** {@link CollabTransport} over a real BroadcastChannel (same shape as the form kit's tab-sync channel). */
var BroadcastTransport = class {
	#bc;
	#handlers = /* @__PURE__ */ new Set();
	#open = true;
	constructor(name) {
		this.#bc = new BroadcastChannel(name);
		this.#bc.addEventListener("message", (event) => {
			for (const h of this.#handlers) h(event.data);
		});
	}
	send(data) {
		if (this.#open) this.#bc.postMessage(data);
	}
	subscribe(handler) {
		this.#handlers.add(handler);
		return () => this.#handlers.delete(handler);
	}
	close() {
		if (!this.#open) return;
		this.#open = false;
		this.#handlers.clear();
		this.#bc.close();
	}
};
/** A {@link CollabTransport} over a BroadcastChannel named {@link BROADCAST_PREFIX} + `room`; null where BroadcastChannel does not exist (SSR, old browsers). */
function broadcastTransport(room) {
	return typeof BroadcastChannel === "undefined" ? null : new BroadcastTransport(BROADCAST_PREFIX + room);
}
/** Input events that count as activity. Canonical list. */
const ACTIVITY_EVENTS = [
	"pointerdown",
	"pointermove",
	"keydown",
	"wheel",
	"focusin"
];
/** Report input inside `target` (default: the document) and page visibility to `presence`. Returns the unbind. */
function trackActivity(presence, target) {
	if (typeof document === "undefined") return () => {};
	const on = target ?? document;
	const active = () => presence.markActive();
	const visibility = () => presence.setHidden(document.visibilityState === "hidden");
	for (const type of ACTIVITY_EVENTS) on.addEventListener(type, active, { passive: true });
	document.addEventListener("visibilitychange", visibility);
	visibility();
	return () => {
		for (const type of ACTIVITY_EVENTS) on.removeEventListener(type, active);
		document.removeEventListener("visibilitychange", visibility);
	};
}
/** Say goodbye when the page is hidden for good (tab closed, navigated away) instead of lingering until the peers' timeout; come back if it is restored from the back/forward cache. Returns the unbind. */
function leaveOnPageHide(presence) {
	if (typeof window === "undefined") return () => {};
	const hide = () => presence.leave();
	const show = (event) => {
		if (event.persisted) presence.rejoin();
	};
	window.addEventListener("pagehide", hide);
	window.addEventListener("pageshow", show);
	return () => {
		window.removeEventListener("pagehide", hide);
		window.removeEventListener("pageshow", show);
	};
}
/** Where a client pointer is inside `el`, counting `el`'s scroll; null when outside it. */
function pointInElement(el, clientX, clientY) {
	const rect = el.getBoundingClientRect();
	const x = clientX - rect.left;
	const y = clientY - rect.top;
	if (x < 0 || y < 0 || x > rect.width || y > rect.height) return null;
	return {
		x: x + el.scrollLeft,
		y: y + el.scrollTop
	};
}
/** True when the user asked for less motion: cursors then jump instead of gliding. */
function prefersReducedMotion() {
	return typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
//#endregion
export { ACTIVITY_EVENTS, BROADCAST_PREFIX, broadcastTransport, leaveOnPageHide, pointInElement, prefersReducedMotion, trackActivity };
