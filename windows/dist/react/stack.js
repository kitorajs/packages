"use client";
import { useIsomorphicLayoutEffect } from "./context.js";
import { useRef } from "react";
import { activeElementTarget, elementTarget } from "@kitora/overlay";
//#region src/react/stack.ts
/** The stack entry name of a modal window: `window:<id>`, what a keybinding rule's `overlay` names (K28). */
const WINDOW_ENTRY_PREFIX = "window:";
/** Elements Tab can land on inside a modal window (the focus trap). */
const TABBABLE = "a[href], button:not([disabled]), input:not([disabled]):not([type=\"hidden\"]), select:not([disabled]), textarea:not([disabled]), iframe, [contenteditable=\"true\"], [tabindex]:not([tabindex=\"-1\"])";
/** The tabbable elements inside `el` that are shown, in DOM order. */
function tabbables(el) {
	return Array.from(el.querySelectorAll(TABBABLE)).filter((x) => x.getClientRects().length > 0 && x.closest("[inert]") === null);
}
/** Keeps Tab inside `el`: from the last stop to the first and back (the stack's `modal: true` contract). */
function trapTab(event, el) {
	const stops = tabbables(el);
	const first = stops[0];
	const last = stops.at(-1);
	if (!first || !last) {
		event.preventDefault();
		el.focus({ preventScroll: true });
		return;
	}
	const active = el.ownerDocument.activeElement;
	if (event.shiftKey && (active === first || active === el)) {
		event.preventDefault();
		last.focus({ preventScroll: true });
	} else if (!event.shiftKey && active === last) {
		event.preventDefault();
		first.focus({ preventScroll: true });
	}
}
/** True when focus was left behind by a closing window: on nothing, the body, or inside the window itself. */
function focusLeftBehind(el) {
	const active = el.ownerDocument.activeElement;
	return active === null || active === el.ownerDocument.body || el.contains(active);
}
/**
* Registers one window: a stack entry when modal, focus into the window when a
* user action opened it (W95), and focus back to the opener when it closes.
* Runs before the window's `manager.open` (a child's layout effect runs before
* its parent's), so the active element is still the opener.
*/
function useWindowEntry({ manager, id, modal, stack, element, focusReturn }) {
	const latestModal = useRef(modal);
	latestModal.current = modal;
	useIsomorphicLayoutEffect(() => {
		const el = element.current;
		if (!el) return;
		const doc = el.ownerDocument;
		const opener = activeElementTarget();
		const ticket = latestModal.current !== "none" ? stack.open({
			kind: "dialog",
			modal: latestModal.current === "app" ? true : "trap-focus",
			name: `${WINDOW_ENTRY_PREFIX}${id}`,
			opener,
			dismiss: {
				escape: true,
				outside: false,
				swipe: false,
				back: false
			}
		}) : null;
		let unguard = () => {};
		if (ticket) {
			stack.setContentTarget(ticket.id, elementTarget(el));
			stack.markOpen(ticket.id);
			unguard = stack.addGuard(ticket.id, {
				dirty: () => manager.get(id) !== null,
				check: async () => await manager.close(id) ? "allow" : "block"
			});
		}
		const onKey = (event) => {
			if (!ticket || event.defaultPrevented) return;
			if (event.key === "Tab") trapTab(event, el);
			else if (event.key === "Escape" && stack.top()?.id === ticket.id) {
				event.preventDefault();
				stack.requestClose(ticket.id, "escape");
			}
		};
		el.addEventListener("keydown", onKey);
		if (opener || ticket) queueMicrotask(() => {
			if (manager.getSnapshot().focused !== id || el.contains(doc.activeElement)) return;
			(tabbables(el)[0] ?? el).focus({ preventScroll: true });
		});
		let returned = false;
		const giveBack = () => {
			if (returned) return;
			returned = true;
			const target = ticket ? stack.returnFocusTarget(ticket.id) : opener?.isAvailable() ? opener : null;
			if (ticket && stack.get(ticket.id)) stack.settle(ticket.id);
			if (!target || !focusLeftBehind(el)) return;
			focusReturn.current = true;
			target.focus();
			queueMicrotask(() => {
				focusReturn.current = false;
			});
		};
		const stop = manager.onEvent((event) => {
			if (event.type === "close" && event.id === id) giveBack();
		});
		return () => {
			stop();
			el.removeEventListener("keydown", onKey);
			unguard();
			if (!returned && ticket && stack.get(ticket.id)) stack.settle(ticket.id);
		};
	}, [
		manager,
		id,
		stack,
		element,
		focusReturn
	]);
}
//#endregion
export { WINDOW_ENTRY_PREFIX, useWindowEntry };
