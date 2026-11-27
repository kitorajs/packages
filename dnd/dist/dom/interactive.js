import { NO_DRAG_ATTR } from "./env.js";
//#region src/dom/interactive.ts
/**
* Elements that own their own pointer behaviour. `button` is here because a
* button inside a card (delete, menu) must click, not drag; a draggable that
* is itself a button is excluded by the boundary rule above.
*/
const INTERACTIVE_SELECTOR = [
	"input",
	"textarea",
	"select",
	"option",
	"button",
	"label",
	"a[href]",
	"[contenteditable]:not([contenteditable='false'])",
	"[role='textbox']",
	"[role='slider']",
	"[role='spinbutton']",
	`[${NO_DRAG_ATTR}]`
].join(",");
/**
* True when a press whose composed path is `path` (innermost first) hits an
* interactive element strictly inside `boundary` (the draggable or its handle).
* Elements outside the boundary never count.
*/
function pressHitsInteractive(path, boundary) {
	for (const el of path) {
		if (el === boundary) return false;
		if (el.matches(INTERACTIVE_SELECTOR)) return true;
	}
	return false;
}
//#endregion
export { INTERACTIVE_SELECTOR, pressHitsInteractive };
