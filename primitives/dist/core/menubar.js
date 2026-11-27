//#region src/core/menubar.ts
/**
* Whether any menu of the bar is open after a menu opened or closed. A menu opening makes it true. One closing makes it false,
* unless it closed because the bar is moving to another menu (`sibling-open`: another menu opened; `list-navigation`: an arrow key
* walked off it), in which case the bar still has a menu open or is about to.
*/
function menubarHasSubmenuOpen(current, change) {
	if (change.open) return true;
	if (change.reason === "sibling-open" || change.reason === "list-navigation") return current;
	return false;
}
/**
* The key on a menubar trigger that opens its menu, and which end of the menu focus lands on. In a horizontal bar the arrow
* that points into the menu opens it on the first item (ArrowDown), and ArrowUp opens it on the last (APG: optional); in a
* vertical bar the inline-end arrow does (the menu opens beside the bar), mirrored in RTL.
*/
function menubarTriggerKey(event, orientation, dir = "ltr") {
	if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return null;
	if (orientation === "horizontal") {
		if (event.key === "ArrowDown") return "first";
		if (event.key === "ArrowUp") return "last";
		return null;
	}
	const inlineEnd = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
	return event.key === inlineEnd ? "first" : null;
}
/**
* Whether the pointer resting on a trigger opens its menu. Only while another menu of the bar is open (Base UI's rule: the bar walks between its menus as the pointer
* does, and never opens one from rest); `openOnHover={false}` takes a trigger out of the walk.
*/
function menubarHoverOpens(openOnHover, hasSubmenuOpen) {
	return hasSubmenuOpen && (openOnHover ?? true);
}
//#endregion
export { menubarHasSubmenuOpen, menubarHoverOpens, menubarTriggerKey };
