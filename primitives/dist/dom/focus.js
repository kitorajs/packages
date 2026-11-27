//#region src/dom/focus.ts
/**
* Wraps one element as somewhere focus can go. Unavailable once it left the document (row deleted, menu
* unmounted), is disabled or sits under `inert`, so a walk over several candidates moves on to the next.
*/
function elementTarget(el) {
	return {
		isAvailable: () => el.isConnected && !el.hasAttribute("disabled") && el.closest("[inert]") === null,
		focus: () => el.focus()
	};
}
/** The element focused right now (the implicit opener when no trigger is known), or null on the server or when nothing is focused. */
function activeElementTarget() {
	if (typeof document === "undefined") return null;
	const active = document.activeElement;
	return active instanceof HTMLElement && active !== document.body ? elementTarget(active) : null;
}
/** A walk's last stop. Resolved lazily so a stack created during SSR never touches `document`. */
const BODY_FOCUS_TARGET = {
	isAvailable: () => typeof document !== "undefined" && document.body !== null,
	focus: () => document.body.focus()
};
/** The focused element, looking through open shadow roots (a shadow host reports itself as active). */
function deepActiveElement(doc) {
	let active = doc.activeElement;
	while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
	return active;
}
/**
* May a closing layer move focus back to where it came from? Only when focus is still "left behind":
* on nothing or the body (the content unmounted under it), or inside the closing content itself. When
* the user has moved on (a non-modal panel closed by code while they type in the page) focus is theirs
* and stays. `alsoLeftBehind` lets an owner add its own case, e.g. focus inside a sibling layer that is
* closing too (the overlay stack passes "inside a layer that is no longer live").
*/
function focusLeftBehind(content, alsoLeftBehind) {
	if (typeof document === "undefined") return false;
	const doc = content?.ownerDocument ?? document;
	const active = deepActiveElement(doc);
	if (active === null || active === doc.body) return true;
	if (content?.contains(active)) return true;
	return alsoLeftBehind?.(active) ?? false;
}
//#endregion
export { BODY_FOCUS_TARGET, activeElementTarget, deepActiveElement, elementTarget, focusLeftBehind };
