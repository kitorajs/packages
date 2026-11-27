//#region src/react/transition-status.ts
/** State to attributes for `transitionStatus`: `data-starting-style` / `data-ending-style`. */
const transitionStatusMapping = { transitionStatus(value) {
	if (value === "starting") return { "data-starting-style": "" };
	if (value === "ending") return { "data-ending-style": "" };
	return null;
} };
/** The transition status of a presence state. */
function transitionStatusOfPresence(state) {
	return state === "starting" ? "starting" : state === "ending" ? "ending" : void 0;
}
//#endregion
export { transitionStatusMapping, transitionStatusOfPresence };
