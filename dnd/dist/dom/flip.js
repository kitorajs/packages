import { hasDom } from "./env.js";
import { ensurePresentationStyle } from "./styles.js";
import { motionAllowed, motionTiming } from "./motion.js";
//#region src/dom/flip.ts
/** Which path `animateCommit` took: the closed set, for demos and tests. */
const COMMIT_ANIMATIONS = [
	"view-transition",
	"flip",
	"none"
];
/** The prefix of the temporary `view-transition-name`s; one counter keeps names unique across concurrent commits. */
const VIEW_TRANSITION_PREFIX = "dnd-vt-";
let viewTransitionSeq = 0;
function onScreen(r) {
	return r.top + r.height > 0 && r.top < innerHeight && r.left + r.width > 0 && r.left < innerWidth;
}
/** Records the on-screen elements' boxes (FLIP's First); off-screen ones are left out so they never animate. */
function captureLayout(elements) {
	const snapshot = /* @__PURE__ */ new Map();
	if (!hasDom()) return snapshot;
	for (const el of elements) {
		const r = el.getBoundingClientRect();
		if (onScreen(r)) snapshot.set(el, r);
	}
	return snapshot;
}
/** The FLIP offset from where an element was to where it is now. */
function flipOffset(first, last) {
	return {
		x: first.left - last.left,
		y: first.top - last.top
	};
}
/**
* Animates every element in `snapshot` that is still connected from its old
* box to its current one (Invert, Play); returns the running animations.
* Animations are WAAPI, so they leave no inline transform behind when they finish.
*/
function playFlip(snapshot, options = {}) {
	if (!motionAllowed(options.motion)) return [];
	const animations = [];
	for (const [el, first] of snapshot) {
		if (!el.isConnected || typeof el.animate !== "function") continue;
		const offset = flipOffset(first, el.getBoundingClientRect());
		if (offset.x === 0 && offset.y === 0) continue;
		const timing = motionTiming(el);
		animations.push(el.animate([{ transform: `translate(${offset.x}px, ${offset.y}px)` }, { transform: "translate(0, 0)" }], {
			duration: options.duration ?? timing.duration,
			easing: options.easing ?? timing.easing
		}));
	}
	return animations;
}
/** True when the document can run a View Transition (D75); false on a server, in jsdom and in older browsers. */
function supportsViewTransitions() {
	return hasDom() && typeof document.startViewTransition === "function";
}
function settled(animations) {
	return Promise.all(animations.map((a) => a.finished.then(noop, noop))).then(noop);
}
function noop() {}
/**
* Runs `mutate` and animates `elements` (read before and after) from their old
* layout to the new one; see the file header for the three paths. With View
* Transitions the mutation runs inside the transition's update callback, a
* task later; on the other paths it runs before this function returns.
*/
function animateCommit(elements, mutate, options = {}) {
	if (!motionAllowed(options.motion)) {
		mutate();
		return {
			animation: "none",
			finished: Promise.resolve()
		};
	}
	if (options.viewTransitions !== false && supportsViewTransitions()) {
		ensurePresentationStyle();
		const named = [];
		for (const el of captureLayout(elements()).keys()) {
			if (!(el instanceof HTMLElement) || el.style.viewTransitionName !== "") continue;
			el.style.viewTransitionName = `${VIEW_TRANSITION_PREFIX}${viewTransitionSeq++}`;
			el.style.viewTransitionClass = "dnd";
			named.push(el);
		}
		const clear = () => {
			for (const el of named) {
				el.style.viewTransitionName = "";
				el.style.viewTransitionClass = "";
			}
		};
		return {
			animation: "view-transition",
			finished: document.startViewTransition(mutate).finished.then(clear, clear)
		};
	}
	const snapshot = captureLayout(elements());
	mutate();
	return {
		animation: "flip",
		finished: settled(playFlip(snapshot, options))
	};
}
//#endregion
export { COMMIT_ANIMATIONS, animateCommit, captureLayout, flipOffset, playFlip, supportsViewTransitions };
