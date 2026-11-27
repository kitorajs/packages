//#region src/core/open-change.ts
/** Every reason an open change carries. */
const OPEN_CHANGE_REASONS = [
	"trigger-press",
	"trigger-hover",
	"trigger-focus",
	"outside-press",
	"escape-key",
	"close-press",
	"focus-out",
	"imperative-action",
	"disabled",
	"swipe",
	"close-watcher",
	"item-press",
	"list-navigation",
	"sibling-open",
	"cancel-open",
	"input-press",
	"input-change",
	"input-clear",
	"clear-press",
	"chip-remove-press",
	"link-press",
	"none"
];
/** The values `data-instant` takes: which kind of change must skip its transition. */
const INSTANT_TYPES = [
	"delay",
	"focus",
	"dismiss",
	"click",
	"trigger-change",
	"tracking-cursor"
];
/** The open method of a trigger activation: a pointer's type, else the keyboard when the click carries no pointer (`detail` 0). */
function openMethodOf(pointerType, clickDetail) {
	if (pointerType === "mouse" || pointerType === "touch" || pointerType === "pen") return pointerType;
	return clickDetail === 0 ? "keyboard" : "mouse";
}
/**
* The transition a change skips, as Base UI sets `data-instant`: a keyboard click (Enter or Space on a trigger,
* a press with `detail === 0`) is `click`; a popover closed by Escape or by nothing in particular, and a tooltip
* closed by a press or Escape, is `dismiss`; focus leaving a popover and focus opening a tooltip are `focus`. A menu
* is the popover's rule without the focus case: a keyboard click (on the trigger or an item) is `click`, Escape or
* nothing in particular is `dismiss`. Anything else keeps its animation (`undefined`).
*/
function instantTypeFor(kind, reason, open, keyboardClick) {
	if (kind === "menu") {
		if (keyboardClick) return "click";
		if (!open && (reason === "escape-key" || reason === null || reason === "none")) return "dismiss";
		return;
	}
	if (kind === "popover") {
		if (keyboardClick) return "click";
		if (!open && (reason === "escape-key" || reason === null || reason === "none")) return "dismiss";
		if (reason === "focus-out") return "focus";
		return;
	}
	if (kind === "tooltip") {
		if (open && reason === "trigger-focus") return "focus";
		if (!open && (reason === "trigger-press" || reason === "escape-key")) return "dismiss";
		return;
	}
}
/**
* A click on a trigger within this long (ms) of the popup opening by hover keeps it open instead of closing it: the click is the user
* confirming what the pointer just opened (Base UI's patient click, `PATIENT_CLICK_THRESHOLD`). A later click closes it, as it would a click-opened popup.
*/
const PATIENT_CLICK_THRESHOLD_MS = 500;
//#endregion
export { INSTANT_TYPES, OPEN_CHANGE_REASONS, PATIENT_CLICK_THRESHOLD_MS, instantTypeFor, openMethodOf };
