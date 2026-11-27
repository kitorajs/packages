"use client";
import { elementTarget } from "../../react/focus.js";
import { useOverlayScope } from "../../react/provider.js";
import { jsx } from "react/jsx-runtime";
import { DropdownMenuItem } from "@kitora/ui/dropdown-menu";
//#region src/ui/anchored/menu-overlay-item.tsx
/**
* The trigger of the menu `item` sits in: Base UI marks the active trigger with
* `aria-controls` = the open menu popup's id. Null for a context menu (its
* "trigger" is an area, not a focus target) or a menu without an id.
*/
function findMenuTrigger(item) {
	const menu = item.closest("[role=\"menu\"]");
	if (!menu?.id) return null;
	const trigger = Array.from(item.ownerDocument.querySelectorAll("[aria-controls]")).find((el) => el.getAttribute("aria-controls") === menu.id);
	return trigger instanceof HTMLElement ? trigger : null;
}
/** A dropdown menu item that opens an overlay: the menu closes, the overlay opens outside the menu's tree, and focus returns to the menu trigger on close. */
function MenuOverlayItem({ overlay, render, onResult, returnFocus, variant, disabled, className, children }) {
	const scope = useOverlayScope();
	return /* @__PURE__ */ jsx(DropdownMenuItem, {
		variant,
		disabled,
		className,
		"data-overlay-trigger": "",
		"aria-haspopup": "dialog",
		onClick: (event) => {
			const item = event.currentTarget;
			const trigger = returnFocus ?? findMenuTrigger(item);
			const opener = [elementTarget(item)];
			if (trigger) opener.push(elementTarget(trigger));
			const ticket = scope.open({
				kind: "dialog",
				...overlay,
				opener
			}, render);
			if (onResult) ticket.result.then(onResult);
		},
		children
	});
}
//#endregion
export { MenuOverlayItem, findMenuTrigger };
