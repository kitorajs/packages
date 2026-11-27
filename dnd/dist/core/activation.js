import { distance } from "./geometry.js";
//#region src/core/activation.ts
/** Mouse and pen: a few px, so a click on a draggable row is not a drag. */
const MOUSE_ACTIVATION_DISTANCE_PX = 3;
/** Touch: long-press length. Long enough that a swipe scrolls, short enough to feel direct (the field's common 200–300 ms). */
const TOUCH_ACTIVATION_DELAY_MS = 250;
/** Touch: finger jitter allowed during the hold before it counts as a scroll. */
const TOUCH_ACTIVATION_TOLERANCE_PX = 5;
/** Starts on press: keyboard, scripted and native drags have already decided they are drags. */
const IMMEDIATE = {
	kind: "distance",
	distance: 0
};
/**
* The defaults: a short delay on touch only, a small distance for
* mouse and pen, immediate for the rest. A handle that sets
* `touch-action: none` may opt into immediate touch drags per surface.
*/
const DEFAULT_ACTIVATION = {
	mouse: {
		kind: "distance",
		distance: 3
	},
	pen: {
		kind: "distance",
		distance: 3
	},
	touch: {
		kind: "delay",
		delay: 250,
		tolerance: 5
	},
	keyboard: IMMEDIATE,
	script: IMMEDIATE,
	native: IMMEDIATE
};
/** `DEFAULT_ACTIVATION` with the caller's per-kind overrides on top. */
function resolveActivation(overrides) {
	return {
		...DEFAULT_ACTIVATION,
		...overrides
	};
}
/** The verdict for a press that started at `start`, is now at `current`, and has been held `elapsedMs`. */
function checkActivation(constraint, start, current, elapsedMs) {
	const moved = distance(start, current);
	if (constraint.kind === "distance") return moved >= constraint.distance ? "activate" : "pending";
	if (moved > constraint.tolerance) return "abort";
	return elapsedMs >= constraint.delay ? "activate" : "pending";
}
//#endregion
export { DEFAULT_ACTIVATION, IMMEDIATE, MOUSE_ACTIVATION_DISTANCE_PX, TOUCH_ACTIVATION_DELAY_MS, TOUCH_ACTIVATION_TOLERANCE_PX, checkActivation, resolveActivation };
