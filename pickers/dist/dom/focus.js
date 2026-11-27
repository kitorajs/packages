//#region src/dom/focus.ts
/** Focuses the first element under `root` matching `selector`; returns whether one was found. */
function focusIn(root, selector) {
	const el = root?.querySelector(selector);
	if (!(el instanceof HTMLElement)) return false;
	el.focus({ preventScroll: true });
	return true;
}
//#endregion
export { focusIn };
