//#region src/core/dialog.ts
/**
* The table: `true` traps, locks, hides and shields; `"trap-focus"` only traps; `false` does none of it and
* lets focus leave (which dismisses). Pinned by `__tests__/dialog.test.ts`.
*/
function layerBehavior(modal) {
	return {
		trapFocus: modal !== false,
		lockScroll: modal === true,
		inertOutside: modal === true,
		shield: modal === true,
		preserveTabOrder: modal === false,
		focusOutDismisses: modal === false
	};
}
/**
* Does this gesture dismiss? Escape always reaches the layer's `onOpenChange`; an outside press and a
* focus-out are refused when the host set `disablePointerDismissal` (an alert dialog always does). Whether the
* layer is the one the gesture belongs to is the dismiss-layer model's decision, made before this one.
*/
function acceptsDismissal(reason, disablePointerDismissal) {
	return reason === "escape-key" || !disablePointerDismissal;
}
/**
* The default initial focus of a dialog: by touch the popup itself (so the on-screen keyboard does not pop up
* for a first text field), otherwise its first tab stop.
*/
function defaultInitialFocus(method) {
	return method === "touch" ? "popup" : "first";
}
/**
* Which presses outside a layer dismiss it. A NON-modal layer (`modal` false): every one. A modal layer: only a
* press on its own backdrop or shield, or on something that holds the popup (the viewport, the page body).
* A press on anything else that is not in the popup (a menu, a popover or a toast that was opened from inside
* the dialog and lives in a portal of its own) is that thing's business, never a dismissal of the dialog: inside by the React tree, or by being a node added to the body while the dialog was open.
*/
function outsidePressDismisses(modal, facts) {
	if (modal === false) return true;
	return facts.onBackdrop || facts.containsPopup && !facts.isPortalNode;
}
//#endregion
export { acceptsDismissal, defaultInitialFocus, layerBehavior, outsidePressDismisses };
