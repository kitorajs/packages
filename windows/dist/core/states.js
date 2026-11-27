import { STATE_RANK } from "./vocabulary.js";
//#region src/core/states.ts
/** The state every window starts in, with nothing to restore. */
const NORMAL_STATE = {
	state: "normal",
	restoreStack: []
};
/** Everything allowed: the default for a window that names no capabilities. */
const ALL_CAPABILITIES = {
	movable: true,
	resizable: true,
	closable: true,
	minimizable: true,
	maximizable: true
};
/**
* True when a window with `caps` may enter `target`. Snapping resizes, so it
* needs `resizable`; maximise and fullscreen need `maximizable`; minimise needs
* `minimizable`. Entering the state it is already in is not a transition.
*/
function canEnter(current, target, caps) {
	if (current === target && target !== "snapped") return false;
	switch (target) {
		case "minimized": return caps.minimizable;
		case "snapped": return caps.resizable;
		case "maximized":
		case "fullscreen": return caps.maximizable;
	}
}
/** `core` after entering `target` (the caller checked `canEnter`). Snapped → snapped keeps the stack (a different zone). */
function enterState(core, target) {
	const rank = STATE_RANK[target];
	const kept = core.restoreStack.filter((s) => STATE_RANK[s] < rank);
	return {
		state: target,
		restoreStack: core.state !== "normal" && STATE_RANK[core.state] < rank ? [...kept, core.state] : kept
	};
}
/** `core` after one `restore`: the top of the restore stack, else `normal`; null when already normal (nothing to do). */
function restoreState(core) {
	if (core.state === "normal") return null;
	const previous = core.restoreStack.at(-1);
	return previous === void 0 ? NORMAL_STATE : {
		state: previous,
		restoreStack: core.restoreStack.slice(0, -1)
	};
}
//#endregion
export { ALL_CAPABILITIES, NORMAL_STATE, canEnter, enterState, restoreState };
