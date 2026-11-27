//#region src/core/navigation-menu.ts
/**
* The direction the menu moved when the active trigger changed from `from` to `to`: in a horizontal menu `right` when the new trigger is
* further right and `left` when further left, in a vertical one `down` and `up`. `null` when the triggers sit at the same place along the
* menu's axis (a menu whose triggers wrap onto a second row keeps the direction it had).
*/
function navigationActivationDirection(from, to, orientation) {
	if (orientation === "horizontal") {
		if (to.left === from.left) return null;
		return to.left > from.left ? "right" : "left";
	}
	if (to.top === from.top) return null;
	return to.top > from.top ? "down" : "up";
}
/**
* The key that opens a trigger's content and moves into it: ArrowDown in a horizontal menu, the arrow that points toward the inline end in a
* vertical one (ArrowRight, mirrored in right to left text; Base UI's is always ArrowRight).
*/
function navigationOpenKey(orientation, dir) {
	if (orientation === "horizontal") return "ArrowDown";
	return dir === "rtl" ? "ArrowLeft" : "ArrowRight";
}
/** The physical side of its trigger that content sits on, from the two boxes' centres (the longer axis of the difference wins; a tie is horizontal). */
function navigationContentSide(trigger, content) {
	const dx = content.left + content.width / 2 - (trigger.left + trigger.width / 2);
	const dy = content.top + content.height / 2 - (trigger.top + trigger.height / 2);
	if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? "right" : "left";
	return dy >= 0 ? "bottom" : "top";
}
/**
* Whether a close gives focus back to the trigger (when focus is inside the content or lost to the body): Escape, a pressed link and a
* pressed trigger do. A hover, an outside press and focus moving away on its own do not (focus is somewhere the user put it).
*/
function navigationReturnsFocus(reason) {
	return reason !== "trigger-hover" && reason !== "outside-press" && reason !== "focus-out";
}
/** The pointer rests this long over a trigger before it opens a closed menu, and leaving closes after this long (Base UI's defaults, ms). */
const NAVIGATION_MENU_DELAY = 50;
/** How long (ms) after the pointer leaves the menu closes (Base UI's default). */
const NAVIGATION_MENU_CLOSE_DELAY = 50;
//#endregion
export { NAVIGATION_MENU_CLOSE_DELAY, NAVIGATION_MENU_DELAY, navigationActivationDirection, navigationContentSide, navigationOpenKey, navigationReturnsFocus };
