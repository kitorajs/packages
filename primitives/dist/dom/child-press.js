import { composedContains } from "./tabbable.js";
//#region src/dom/child-press.ts
/** Marks an app's own element whose presses are its own: a press inside it never reaches the row or card's action. */
const PRESS_OWN_ATTRIBUTE = "data-press-own";
/** Marks an element whose presses are the row's, even when it looks interactive (it carries a role or is a label). */
const PRESS_THROUGH_ATTRIBUTE = "data-press-through";
/** The elements whose presses are their own inside a pressable row or card. */
const CHILD_PRESS_SELECTOR = [
	"a[href]",
	"button",
	"input",
	"select",
	"textarea",
	"label",
	"summary",
	"[contenteditable]:not([contenteditable=false])",
	...[
		"button",
		"link",
		"checkbox",
		"radio",
		"switch",
		"menuitem",
		"menuitemcheckbox",
		"menuitemradio",
		"option",
		"tab",
		"combobox",
		"textbox",
		"searchbox",
		"slider",
		"spinbutton",
		"tooltip",
		"dialog",
		"menu",
		"listbox"
	].map((role) => `[role=${role}]`),
	`[${PRESS_OWN_ATTRIBUTE}]`
].join(", ");
function elementOf(target) {
	if (!target || typeof target.nodeType !== "number") return null;
	const node = target;
	return node.nodeType === 1 ? node : node.parentElement;
}
/** Whether a click ends a drag that selected text inside `host` (the selection is not collapsed and touches the host). */
function endsTextSelection(host) {
	const selection = host.ownerDocument.defaultView?.getSelection?.();
	if (!selection || selection.isCollapsed || selection.rangeCount === 0 || selection.toString().trim() === "") return false;
	return composedContains(host, selection.anchorNode) || composedContains(host, selection.focusNode);
}
/**
* Whether a press (click, double click, pointer down, or a key on a focused element) belongs to a child of the
* pressable host it reached (`event.currentTarget`), not to the host: see the file header. A row or card's own
* press handler returns early when it is true.
*/
function isChildPress(event) {
	const host = elementOf(event.currentTarget);
	const target = elementOf(event.target);
	if (!host || !target) return false;
	if (target === host) return isClick(event) && endsTextSelection(host);
	if (!composedContains(host, target)) return true;
	for (let el = target; el && el !== host; el = el.parentElement) {
		if (el.hasAttribute("data-press-through")) break;
		if (el.matches(CHILD_PRESS_SELECTOR)) return true;
	}
	return isClick(event) && endsTextSelection(host);
}
function isClick(event) {
	return event.type === "click" || event.type === "dblclick";
}
//#endregion
export { CHILD_PRESS_SELECTOR, PRESS_OWN_ATTRIBUTE, PRESS_THROUGH_ATTRIBUTE, isChildPress };
