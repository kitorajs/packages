//#region src/dom/focus-guards.ts
/** The marker attribute every focus guard carries, so other code can recognise it. */
const FOCUS_GUARD_ATTRIBUTE = "data-focus-guard";
/** Visually hidden, still focusable (`display:none` would not take focus). */
const FOCUS_GUARD_STYLE = {
	border: "0",
	clip: "rect(0 0 0 0)",
	height: "1px",
	margin: "-1px",
	overflow: "hidden",
	padding: "0",
	position: "fixed",
	whiteSpace: "nowrap",
	width: "1px",
	top: "0",
	left: "0"
};
/** True when `el` is a focus guard of any region. */
function isFocusGuard(el) {
	return el?.hasAttribute("data-focus-guard") ?? false;
}
/** Creates one guard in `doc`. `onFocus` runs when focus lands on it; `relatedTarget` is where focus came from. */
function createFocusGuard(doc, onFocus) {
	const guard = doc.createElement("span");
	guard.setAttribute(FOCUS_GUARD_ATTRIBUTE, "");
	guard.setAttribute("tabindex", "0");
	guard.setAttribute("aria-hidden", "true");
	Object.assign(guard.style, FOCUS_GUARD_STYLE);
	guard.addEventListener("focus", onFocus);
	return guard;
}
//#endregion
export { FOCUS_GUARD_ATTRIBUTE, FOCUS_GUARD_STYLE, createFocusGuard, isFocusGuard };
