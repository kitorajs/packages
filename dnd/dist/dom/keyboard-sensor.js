import { A11Y_POLICIES, isMember } from "../core/vocabulary.js";
import { NO_KEYS } from "../core/types.js";
import { A11Y_POLICY_ATTR, DRAGGABLE_ATTR, DROPPABLE_ATTR, HANDLE_FOR_ATTR, KEYBOARD_MODES, KEYBOARD_MODE_ATTR, KEYBOARD_STEP_ATTR, draggableById, eventElements, hasDom, isRtl, isVisibleTarget, ownedBy } from "./env.js";
import { pressHitsInteractive } from "./interactive.js";
//#region src/dom/keyboard-sensor.ts
/** Keys that pick up and drop. */
const GRAB_KEYS = [" ", "Enter"];
/** The key that cancels. */
const CANCEL_KEY = "Escape";
/** The key that moves between containers (grab-arrow) or targets (clipboard) while holding. */
const TAB_KEY = "Tab";
/** With Ctrl or Cmd: picks up (cut) and drops (paste) under the clipboard policy (D110). */
const CUT_KEY = "x";
/** With Ctrl or Cmd: drops (paste) the held item under the clipboard policy (D110). */
const PASTE_KEY = "v";
/** Default px of one nudge in `depth` / `free` mode when the surface sets no `data-dnd-step`. */
const DEFAULT_KEYBOARD_STEP = 8;
/** Shift multiplies a `free` nudge by this, for long moves across a canvas. */
const FAST_NUDGE_FACTOR = 4;
/** Arrow key → step through the targets (+1 next, -1 previous) before the RTL mirror. */
const ARROW_STEPS = {
	ArrowDown: 1,
	ArrowRight: 1,
	ArrowUp: -1,
	ArrowLeft: -1
};
/** While holding: jump to the first (-1) or last (+1) stop of the current list. */
const END_KEYS = {
	Home: -1,
	End: 1
};
/** Horizontal arrows mirror under `dir="rtl"`. */
const HORIZONTAL_ARROWS = ["ArrowLeft", "ArrowRight"];
/** True for a key event inside a text field or during IME composition (D147): those keys belong to the field. */
function isTyping(e) {
	if (e.isComposing) return true;
	const t = e.target;
	return t instanceof Element && t.matches("input, textarea, select, [contenteditable]:not([contenteditable='false'])");
}
/**
* Leaf drop targets in document order: a target that contains other targets
* is stepped through by its children. With `engineId`, only that engine's
* targets (a page can hold several engines). With `accepts` (the drag's
* `SensorContext.accepts`), only targets that take the held item: a refusing
* target is no stop at all (an arrow onto it would be a press that does
* nothing, e.g. the outliner row's own group), and a target whose children
* all refuse is a leaf again.
*/
function keyboardStops(root, engineId, accepts) {
	return leafTargets(root, engineId, accepts).flatMap((el) => el.getAttribute("data-dnd-droppable") ?? []);
}
function leafTargets(root, engineId, accepts) {
	const stop = (el) => (engineId === void 0 || ownedBy(el, engineId)) && (accepts === void 0 || accepts(el.getAttribute("data-dnd-droppable") ?? ""));
	return [...root.querySelectorAll(`[${DROPPABLE_ATTR}]`)].filter((el) => stop(el) && ![...el.querySelectorAll(`[data-dnd-droppable]`)].some(stop));
}
/** The draggable a grab key on `el` picks up: its own draggable, or the one an external handle (D17) names. */
function keyboardSource(el, engineId) {
	const first = el.closest(`[${DRAGGABLE_ATTR}], [${HANDLE_FOR_ATTR}]`);
	const forId = first && !first.hasAttribute("data-dnd-draggable") ? first.getAttribute(HANDLE_FOR_ATTR) : null;
	const source = forId ? draggableById(el.ownerDocument, forId, engineId) : first;
	return source && ownedBy(source, engineId) ? source : null;
}
/** The element whose own role a key on `target` answers to: an in-item handle, an external handle, or the draggable. */
function keyBoundary(target, source) {
	return target.closest(`[data-dnd-handle], [data-dnd-handle-for]`) ?? source;
}
/** The policy of the surface `el` sits in (see the file header). */
function policyOf(el, fallback = "grab-arrow") {
	const value = el.closest(`[${A11Y_POLICY_ATTR}]`)?.getAttribute(A11Y_POLICY_ATTR);
	return value && isMember(A11Y_POLICIES, value) ? value : fallback;
}
/** The arrow mode and nudge size of the surface `el` sits in. */
function keyboardModeOf(el) {
	const host = el.closest(`[${KEYBOARD_MODE_ATTR}]`);
	const value = host?.getAttribute("data-dnd-keyboard") ?? "";
	const step = Number(host?.getAttribute(KEYBOARD_STEP_ATTR));
	return {
		mode: isMember(KEYBOARD_MODES, value) ? value : "step",
		step: Number.isFinite(step) && step > 0 ? step : 8
	};
}
/** The container a stop belongs to, for Tab between containers: its nearest enclosing target, else its parent element. */
function groupOf(el) {
	return el.parentElement?.closest(`[data-dnd-droppable]`) ?? el.parentElement;
}
function centerOf(el) {
	const r = el.getBoundingClientRect();
	return {
		x: r.left + r.width / 2,
		y: r.top + r.height / 2
	};
}
/** Scrolls `el` into view if it is not (D70); true when anything scrolled. */
function reveal(el) {
	if (typeof el.scrollIntoView !== "function") return false;
	const before = el.getBoundingClientRect();
	el.scrollIntoView({
		block: "nearest",
		inline: "nearest"
	});
	const after = el.getBoundingClientRect();
	return before.top !== after.top || before.left !== after.left;
}
/** The index in `all` of the visible element nearest to `from` (ties go forward); -1 when none is visible. */
function nearestVisible(all, from) {
	for (let d = 0; d < all.length; d++) {
		const ahead = all[from + d];
		if (ahead && isVisibleTarget(ahead)) return from + d;
		const behind = all[from - d];
		if (behind && isVisibleTarget(behind)) return from - d;
	}
	return -1;
}
const isCommand = (e, key) => (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === key;
/** The keyboard sensor; see the file header. */
function keyboardSensor(options = {}) {
	return { attach(ctx) {
		if (!hasDom()) return () => {};
		const root = options.root ?? document;
		/** Per drag: the surface's rules, read once at pickup. */
		/** `atId` is the stop's target id: in a virtual list (D46) the stop may not be mounted, so `at` can be null while `atId` is known. */
		let drag = null;
		/** The leaf targets that take the held item, live (a step may have collapsed or opened something). */
		const allStops = () => leafTargets(root, ctx.engineId, (id) => ctx.accepts(id));
		/** Steers to `el` at `position`, scrolled into view and measured in the scrolled layout, plus the depth nudge. */
		const steerTo = (el, position) => {
			const id = el.getAttribute(DROPPABLE_ATTR);
			if (!drag || id === null) return;
			drag.at = el;
			drag.atId = id;
			if (reveal(el)) ctx.remeasure();
			const point = ctx.pointFor(id, position);
			if (point) ctx.move({
				x: point.x + drag.nudge.x,
				y: point.y + drag.nudge.y
			}, NO_KEYS);
		};
		/**
		* In a virtual list (D46): steers to the index `pick` chooses from the
		* current one, revealed and stood in for while unmounted. False when the
		* stop is not in a virtual list or the pick leaves it (the DOM steps take over).
		*/
		const stepVirtual = (pick, position) => {
			if (!drag?.atId) return false;
			const here = ctx.virtualAt(drag.atId);
			if (!here) return false;
			const next = pick(here.index, here.count);
			if (next < 0 || next >= here.count) return false;
			const id = ctx.revealVirtual(here.container, next);
			if (id === null) return false;
			ctx.remeasure();
			drag.atId = id;
			drag.at = leafOrTarget(id);
			const point = ctx.pointFor(id, position);
			if (point) ctx.move({
				x: point.x + drag.nudge.x,
				y: point.y + drag.nudge.y
			}, NO_KEYS);
			return true;
		};
		/** The current stop's element, re-read: a virtual row may have mounted (or been recycled) since the last step. */
		const refreshAt = () => {
			if (drag?.atId) drag.at = leafOrTarget(drag.atId) ?? drag.at;
		};
		/** Steps `dir` visible stops from the current one. */
		const step = (dir) => {
			if (!drag) return;
			refreshAt();
			if (stepVirtual((i) => i + dir, dir > 0 ? "after" : "before")) return;
			const all = allStops();
			const here = drag.at ? all.indexOf(drag.at) : -1;
			if (here < 0) {
				const first = all[nearestVisible(all, 0)];
				if (first) steerTo(first, dir > 0 ? "after" : "before");
				return;
			}
			for (let i = here + dir; i >= 0 && i < all.length; i += dir) {
				const next = all[i];
				if (next && isVisibleTarget(next)) return steerTo(next, dir > 0 ? "after" : "before");
			}
		};
		/** Home / End while holding: the first or last stop of the current list, by index in a virtual list. */
		const jumpEnd = (dir) => {
			if (!drag) return;
			refreshAt();
			const position = dir > 0 ? "after" : "before";
			if (stepVirtual((_, count) => dir > 0 ? count - 1 : 0, position)) return;
			const group = drag.at ? groupOf(drag.at) : null;
			const stops = allStops().filter((el) => groupOf(el) === group && isVisibleTarget(el));
			const el = dir > 0 ? stops.at(-1) : stops[0];
			if (el) steerTo(el, position);
		};
		/** Jumps to the first visible stop of the next (or previous) container (grab-arrow Tab). */
		const jumpGroup = (dir) => {
			if (!drag) return;
			const all = allStops().filter((el) => el === drag?.at || isVisibleTarget(el));
			const here = drag.at ? all.indexOf(drag.at) : -1;
			const group = drag.at ? groupOf(drag.at) : null;
			const groups = [];
			for (const el of all) if (!groups.includes(groupOf(el))) groups.push(groupOf(el));
			const target = groups[groups.indexOf(group) + dir];
			if (here < 0 || target === void 0) return;
			const first = all.find((el) => groupOf(el) === target);
			if (first) steerTo(first, "before");
		};
		/** Moves the pointer by `delta` (depth / free modes); undone when the drop it projects did not change. */
		const nudge = (delta) => {
			const state = ctx.getState();
			if (!drag || !state.pointer) return;
			const before = JSON.stringify(state.projection);
			const target = {
				x: state.pointer.x + delta.x,
				y: state.pointer.y + delta.y
			};
			ctx.move(target, NO_KEYS);
			const after = ctx.getState();
			if (drag.mode === "depth" && JSON.stringify(after.projection) === before) {
				ctx.move(state.pointer, NO_KEYS);
				return;
			}
			drag.nudge = {
				x: drag.nudge.x + delta.x,
				y: drag.nudge.y + delta.y
			};
		};
		/** Drops; when the target under the drag is hidden now, on the nearest visible stop first (D152). */
		const drop = () => {
			const over = ctx.getState().over;
			const overEl = over ? leafOrTarget(over.id) : null;
			const unmountedVirtual = over !== null && overEl === null && ctx.virtualAt(over.id) !== null;
			if (drag && drag.mode !== "free" && !unmountedVirtual && (!overEl || !isVisibleTarget(overEl))) {
				const all = allStops();
				const here = drag.at ? all.indexOf(drag.at) : -1;
				const i = nearestVisible(all, Math.max(0, here));
				const el = all[i];
				if (el) steerTo(el, i < here ? "after" : "before");
			}
			drag = null;
			ctx.release();
		};
		const leafOrTarget = (id) => {
			for (const el of root.querySelectorAll(`[${DROPPABLE_ATTR}]`)) if (el.getAttribute("data-dnd-droppable") === id && ownedBy(el, ctx.engineId)) return el;
			return null;
		};
		const pickUp = (event, source, id, policy) => {
			event.preventDefault();
			if (!ctx.press({
				id,
				pointer: ctx.pointFor(id) ?? centerOf(source),
				kind: "keyboard"
			})) return;
			const { mode, step: px } = keyboardModeOf(source);
			const at = leafOrTarget(id);
			drag = {
				policy,
				mode,
				step: px,
				rtl: isRtl(source),
				at,
				atId: at ? id : null,
				nudge: {
					x: 0,
					y: 0
				}
			};
		};
		const onKey = (event) => {
			if (!(event instanceof KeyboardEvent) || isTyping(event)) return;
			const phase = ctx.getState().phase;
			if (phase === "idle") {
				drag = null;
				const target = event.target instanceof Element ? event.target : null;
				const source = target ? keyboardSource(target, ctx.engineId) : null;
				const id = source?.getAttribute(DRAGGABLE_ATTR);
				if (!target || !source || !id) return;
				const boundary = keyBoundary(target, source);
				if (pressHitsInteractive(eventElements(event), boundary)) return;
				const policy = policyOf(source, options.policy);
				if (policy === "menu" || policy === "none") return;
				if (GRAB_KEYS.includes(event.key) || policy === "clipboard" && isCommand(event, "x")) pickUp(event, source, id, policy);
				return;
			}
			if (phase !== "dragging" || ctx.getState().source?.kind !== "keyboard") return;
			if (!drag) return;
			if (event.key === "Escape") {
				event.preventDefault();
				drag = null;
				ctx.cancel("escape");
				return;
			}
			if (GRAB_KEYS.includes(event.key) || drag.policy === "clipboard" && isCommand(event, "v")) {
				event.preventDefault();
				drop();
				return;
			}
			if (event.key === "Tab") {
				event.preventDefault();
				if (drag.mode === "free") return;
				const dir = event.shiftKey ? -1 : 1;
				if (drag.policy === "clipboard") step(dir);
				else jumpGroup(dir);
				return;
			}
			const end = END_KEYS[event.key];
			if (end !== void 0 && drag.policy !== "clipboard" && drag.mode === "step") {
				event.preventDefault();
				jumpEnd(end);
				return;
			}
			const base = ARROW_STEPS[event.key];
			if (base === void 0 || drag.policy === "clipboard") return;
			event.preventDefault();
			const horizontal = HORIZONTAL_ARROWS.includes(event.key);
			if (drag.mode === "free") {
				const px = drag.step * (event.shiftKey ? 4 : 1) * base;
				nudge(horizontal ? {
					x: px,
					y: 0
				} : {
					x: 0,
					y: px
				});
				return;
			}
			const dir = drag.rtl && horizontal ? base === 1 ? -1 : 1 : base;
			if (drag.mode === "depth" && horizontal) {
				nudge({
					x: (event.key === "ArrowRight" ? 1 : -1) * drag.step,
					y: 0
				});
				return;
			}
			step(dir);
		};
		root.addEventListener("keydown", onKey, true);
		return () => root.removeEventListener("keydown", onKey, true);
	} };
}
//#endregion
export { CANCEL_KEY, CUT_KEY, DEFAULT_KEYBOARD_STEP, FAST_NUDGE_FACTOR, GRAB_KEYS, PASTE_KEY, TAB_KEY, keyboardModeOf, keyboardSensor, keyboardStops, policyOf };
