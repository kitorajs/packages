//#region src/core/stepper.ts
/** Every visual state a step can be in, as {@link stepStates} resolves it. */
const STEP_STATES = [
	"complete",
	"current",
	"upcoming",
	"error",
	"disabled"
];
/** The directions a stepper lays its steps out in. */
const STEPPER_ORIENTATIONS = ["horizontal", "vertical"];
/**
* `linear`: a step can be opened once every step before it is complete (and you
* can always go back); `free`: any step that is not disabled.
*/
const STEPPER_NAVIGATION = ["linear", "free"];
/** The state of each of `count` steps. Precedence: error, finished, then current, disabled, complete, upcoming. */
function stepStates(count, active, flags = {}) {
	return Array.from({ length: Math.max(0, count) }, (_, i) => {
		if (flags.errors?.has(i)) return "error";
		if (flags.finished) return "complete";
		if (i === active) return "current";
		if (flags.disabled?.has(i)) return "disabled";
		return (flags.completed ? flags.completed.has(i) : i < active) ? "complete" : "upcoming";
	});
}
/** Whether step `index` may be opened from `active` under `navigation`. */
function canSelectStep(index, active, states, navigation) {
	const state = states[index];
	if (state === void 0 || state === "disabled") return false;
	if (index === active || navigation === "free" || index < active) return true;
	return states.slice(0, index).every((s) => s === "complete" || s === "disabled");
}
//#endregion
export { STEPPER_NAVIGATION, STEPPER_ORIENTATIONS, STEP_STATES, canSelectStep, stepStates };
