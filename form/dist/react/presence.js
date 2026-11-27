"use client";
import { createContext } from "react";
//#region src/react/presence.ts
/** Phases of an animated branch, mirrored on its host as `data-state`. Canonical list. */
const PRESENCE_STATES = {
	entered: "entered",
	exiting: "exiting"
};
/** The attribute CSS selects on: `[data-state="exiting"] > * { animation: … }`. */
const PRESENCE_ATTR = "data-state";
/** Upper bound of an exit (ms): an animation that never finishes (an infinite one, a bug) cannot keep values held forever. */
const EXIT_TIMEOUT_MS = 1e3;
/** The enclosing animated branch's frame (null outside one), read by the fields inside it. */
const PresenceContext = /* @__PURE__ */ createContext(null);
/**
* Resolve when the exit animations under `host` finish, or after `timeoutMs`.
* Waits one frame first so the `exiting` styles apply and their animations
* exist. Without the Web Animations API (an old browser, jsdom) it resolves on
* that frame: no animation can be observed, so none is waited for.
*/
function waitForExit(host, timeoutMs) {
	return new Promise((resolve) => {
		const timer = setTimeout(resolve, timeoutMs);
		const done = () => {
			clearTimeout(timer);
			resolve();
		};
		(typeof requestAnimationFrame === "function" ? requestAnimationFrame : (cb) => setTimeout(cb, 0))(() => {
			const animations = typeof host.getAnimations === "function" ? host.getAnimations({ subtree: true }) : [];
			if (animations.length === 0) return done();
			Promise.allSettled(animations.map((a) => a.finished)).then(done, done);
		});
	});
}
//#endregion
export { EXIT_TIMEOUT_MS, PRESENCE_ATTR, PRESENCE_STATES, PresenceContext, waitForExit };
