import { BODY_FOCUS_TARGET, activeElementTarget, elementTarget, focusLeftBehind } from "@kitora/primitives/dom";
//#region src/react/focus.ts
/** The attribute every renderer puts on its popup; it names the entry the element belongs to. */
const OVERLAY_ID_SELECTOR = "[data-overlay-id]";
/**
* May a closing entry move focus back to its opener? Only when focus is still "left behind" by overlays:
* on nothing / the body (the content unmounted under it), inside the closing entry's own content, or
* inside another overlay that is no longer live (a parent closing with it). When the user has moved on
* (a non-modal panel closed by code while they type in the page) focus is theirs and stays where it is.
*/
function focusLeftBehind$1(content, isLive) {
	return focusLeftBehind(content, (active) => {
		const owner = active.closest(OVERLAY_ID_SELECTOR)?.getAttribute("data-overlay-id");
		return owner !== void 0 && owner !== null && !isLive(owner);
	});
}
//#endregion
export { BODY_FOCUS_TARGET, activeElementTarget, elementTarget, focusLeftBehind$1 as focusLeftBehind };
