//#region src/core/tour.ts
/** Where a tour is in its life. `completed` = reached the end; `skipped` = closed early (Skip, Escape, ×). */
const TOUR_STATUSES = [
	"idle",
	"running",
	"completed",
	"skipped"
];
/** Sides a step's popover can sit on, relative to its target. */
const TOUR_SIDES = [
	"top",
	"bottom",
	"left",
	"right"
];
/** How a step's popover lines up along its side of the target. */
const TOUR_ALIGNS = [
	"start",
	"center",
	"end"
];
/**
* What a step does when its target is not on the page after the wait:
* `center` shows it as a centred card with no spotlight hole; `skip` moves on.
*/
const MISSING_TARGET_POLICIES = ["center", "skip"];
/** What makes a step advance by itself: nothing (the Next button) or a click on its target. */
const ADVANCE_TRIGGERS = ["button", "target-click"];
/** The state of a tour that has not started: idle at the first step. */
const INITIAL_TOUR_STATE = {
	status: "idle",
	index: 0
};
/** True when the step applies to this context (no `when` = always). */
function stepApplies(step, context) {
	return step.when ? step.when(context) : true;
}
/** First index at or after `from` (moving by `dir`) whose step applies; -1 when none. */
function findApplicable(steps, from, dir, context) {
	for (let i = from; i >= 0 && i < steps.length; i += dir) {
		const step = steps[i];
		if (step && stepApplies(step, context)) return i;
	}
	return -1;
}
/**
* The tour reducer. Pure: the same state, action, steps and context always give
* the same next state. Actions that make no sense in the current status return
* the state unchanged (Next on an idle tour), so a double click never corrupts it.
*/
function tourReducer(state, action, steps, context) {
	switch (action.type) {
		case "start": {
			const first = findApplicable(steps, Math.max(0, action.index ?? 0), 1, context);
			return first === -1 ? {
				status: "completed",
				index: 0
			} : {
				status: "running",
				index: first
			};
		}
		case "next": {
			if (state.status !== "running") return state;
			const next = findApplicable(steps, state.index + 1, 1, context);
			return next === -1 ? {
				status: "completed",
				index: state.index
			} : {
				status: "running",
				index: next
			};
		}
		case "back": {
			if (state.status !== "running") return state;
			const prev = findApplicable(steps, state.index - 1, -1, context);
			return prev === -1 ? state : {
				status: "running",
				index: prev
			};
		}
		case "goTo": {
			if (action.index < 0 || action.index >= steps.length) return state;
			const step = steps[action.index];
			if (!step || !stepApplies(step, context)) return state;
			return {
				status: "running",
				index: action.index
			};
		}
		case "skip": return state.status === "running" ? {
			status: "skipped",
			index: state.index
		} : state;
		case "complete": return state.status === "running" ? {
			status: "completed",
			index: state.index
		} : state;
		case "reset": return INITIAL_TOUR_STATE;
		case "restore": return action.state;
	}
}
/** Progress among the steps that apply to this context. */
function tourProgress(state, steps, context) {
	const applicable = steps.flatMap((s, i) => stepApplies(s, context) ? [i] : []);
	const total = applicable.length;
	const position = state.status === "running" ? applicable.indexOf(state.index) + 1 : 0;
	return {
		current: position,
		total,
		isFirst: position === 1,
		isLast: position === total && total > 0,
		fraction: total === 0 ? 0 : position / total
	};
}
/** True when a saved state can be resumed: it was left mid-way, on a step that still exists and applies. */
function canResume(state, steps, context) {
	const step = steps[state.index];
	return state.status === "running" && step !== void 0 && stepApplies(step, context);
}
/** Version of the saved shape; bump on an incompatible change and old values read as nothing saved. */
const TOUR_SNAPSHOT_VERSION = 1;
/** The saved form of a tour's state. The step id is kept so a reordered tour resumes on the same step. */
function serializeTour(state, steps) {
	return JSON.stringify({
		v: 1,
		status: state.status,
		step: steps[state.index]?.id ?? null
	});
}
function isStatus(value) {
	return TOUR_STATUSES.some((s) => s === value);
}
/** The state saved by `serializeTour`, or null when nothing (valid) is saved or its step no longer exists. */
function parseTour(text, steps) {
	if (text === null) return null;
	let value;
	try {
		value = JSON.parse(text);
	} catch {
		return null;
	}
	if (typeof value !== "object" || value === null || !("v" in value) || value.v !== 1) return null;
	if (!("status" in value) || !isStatus(value.status) || !("step" in value)) return null;
	const id = value.step;
	const index = steps.findIndex((s) => s.id === id);
	if (index === -1) return value.status === "running" ? null : {
		status: value.status,
		index: 0
	};
	return {
		status: value.status,
		index
	};
}
//#endregion
export { ADVANCE_TRIGGERS, INITIAL_TOUR_STATE, MISSING_TARGET_POLICIES, TOUR_ALIGNS, TOUR_SIDES, TOUR_SNAPSHOT_VERSION, TOUR_STATUSES, canResume, findApplicable, parseTour, serializeTour, stepApplies, tourProgress, tourReducer };
