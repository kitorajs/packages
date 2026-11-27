import { listIndex, listMove } from "./roving/nav.js";
//#region src/core/menu.ts
/** What an item does when activated: run an action, toggle a checkbox, pick a radio. */
const MENU_ITEM_KINDS = [
	"item",
	"checkbox",
	"radio"
];
/** The ARIA role for an item kind: `menuitem`, `menuitemcheckbox` or `menuitemradio`. */
function menuItemRole(kind) {
	return kind === "checkbox" ? "menuitemcheckbox" : kind === "radio" ? "menuitemradio" : "menuitem";
}
/**
* Whether activating an item closes its menu (and every menu above it). An action closes; a checkbox or a radio
* stays open so several can be set in one visit. `closeOnClick` overrides the default for any kind.
*/
function closesOnActivate(kind, closeOnClick) {
	return closeOnClick ?? kind === "item";
}
/** How long the pointer rests on a submenu trigger before the submenu opens (Base UI's `delay`). */
const MENU_SUBMENU_DELAY_MS = 100;
/** How long the pointer rests on a menu's own trigger (`openOnHover`) before the menu opens (Base UI's `delay`, 100 ms). */
const MENU_TRIGGER_HOVER_DELAY_MS = 100;
/** A mouse press on the trigger released over an item this soon after opening does not activate it (a click, not a drag). */
const MENU_MOUSEUP_DELAY_MS = 200;
/** A touch held this long on a context-menu trigger opens the menu; a right-button release before it never activates an item. */
const CONTEXT_MENU_LONG_PRESS_MS = 500;
/** A touch that moves farther than this (px, either axis) is a scroll, not a long press. */
const CONTEXT_MENU_TOUCH_SLOP = 10;
/** A release within this distance (px) of the point the context menu opened at is the opening gesture's own release. */
const CONTEXT_MENU_RELEASE_SLOP = 1;
/**
* Where focus lands on open. From the keyboard the first item is highlighted (ArrowUp on the trigger: the last); a
* pointer focuses the popup and highlights nothing, so the next arrow key starts at an end; a submenu opened by hover
* leaves focus on its trigger, so the pointer can keep moving through the parent menu; a menu a menubar opened because
* focus walked onto its trigger highlights its first item.
*/
function menuFocusOnOpen(facts) {
	if (facts.key === "ArrowUp") return "last";
	if (facts.key === "ArrowDown") return "first";
	if (facts.nested && facts.reason === "trigger-hover") return "none";
	if (facts.method === "keyboard" || facts.reason === "list-navigation" || facts.reason === "trigger-focus") return "first";
	return "popup";
}
/** The arrow key on a menu trigger that opens the menu, and which end it lands on (APG Menu Button). */
function menuTriggerKey(event, orientation = "vertical") {
	if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return null;
	if (orientation === "horizontal") return null;
	if (event.key === "ArrowDown") return "ArrowDown";
	if (event.key === "ArrowUp") return "ArrowUp";
	return null;
}
const plain = (event) => !event.altKey && !event.ctrlKey && !event.metaKey;
/**
* The command for `event` in a menu, or null when the menu leaves the key alone (Tab, Escape and typed characters
* are the layer's and the typeahead's). The inline keys follow the text direction: in RTL ← opens a submenu.
* PageUp / PageDown do not move in a menu (Base UI's list navigation has no page jump).
*/
function menuKeyCommand(event, context) {
	if (!plain(event)) return null;
	const vertical = (context.orientation ?? "vertical") === "vertical";
	if (!event.shiftKey && (event.key === "Enter" || event.key === " ")) return {
		kind: "activate",
		key: event.key === "Enter" ? "Enter" : "Space"
	};
	if (vertical && !event.shiftKey) {
		const rtl = context.dir === "rtl";
		const inlineEnd = rtl ? "ArrowLeft" : "ArrowRight";
		const inlineStart = rtl ? "ArrowRight" : "ArrowLeft";
		const bar = context.menubar ?? (context.inMenubar ? "horizontal" : void 0);
		if (event.key === inlineEnd) {
			if (context.onSubmenuTrigger) return { kind: "open-submenu" };
			return bar === "horizontal" ? {
				kind: "edge",
				step: 1
			} : null;
		}
		if (event.key === inlineStart) {
			if (context.nested) return { kind: "close-submenu" };
			if (bar === "horizontal") return {
				kind: "edge",
				step: -1
			};
			return bar === "vertical" ? { kind: "close-menu" } : null;
		}
	}
	const move = listMove(event, {
		orientation: context.orientation ?? "vertical",
		dir: context.dir
	});
	if (move === null || move === "pageNext" || move === "pagePrev") return null;
	return {
		kind: "move",
		move
	};
}
/**
* The index a move lands on from `current` (-1: nothing highlighted, the popup has focus), or null when it stays. From
* nothing, `next` starts at the first item and `prev` at the last, as an arrow key in a pointer-opened menu does.
*/
function menuMoveIndex(move, current, options) {
	const { count, loop = true, isDisabled, disabled = "focusable" } = options;
	return listIndex(move, current, {
		count,
		loop,
		isDisabled,
		disabled
	});
}
//#endregion
export { CONTEXT_MENU_LONG_PRESS_MS, CONTEXT_MENU_RELEASE_SLOP, CONTEXT_MENU_TOUCH_SLOP, MENU_ITEM_KINDS, MENU_MOUSEUP_DELAY_MS, MENU_SUBMENU_DELAY_MS, MENU_TRIGGER_HOVER_DELAY_MS, closesOnActivate, menuFocusOnOpen, menuItemRole, menuKeyCommand, menuMoveIndex, menuTriggerKey };
