//#region src/dom/focus-visible.ts
/**
* Whether `element` matches `:focus-visible` as the focus-opened popups (tooltip, preview card) read it: a pointer press that focuses the
* trigger must not open a tooltip, a keyboard arrival must. jsdom matches `:focus-visible` only without `:focus`
* and a browser too old for the selector throws; both count as visible, so a test environment behaves like the
* keyboard case. No element counts as visible too.
*/
function matchesFocusVisible(element) {
	if (!element) return true;
	if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return true;
	try {
		return element.matches(":focus-visible");
	} catch {
		return true;
	}
}
//#endregion
export { matchesFocusVisible };
