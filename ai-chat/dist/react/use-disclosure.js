"use client";
import { useControllable } from "./use-controllable.js";
import { useId } from "react";
//#region src/react/use-disclosure.ts
/** A fold's open state, controlled or not, plus the ids and props that wire a trigger button to its region. */
function useDisclosure({ open: openProp, defaultOpen = false, onOpenChange } = {}) {
	const [open, setOpen] = useControllable(openProp, defaultOpen, onOpenChange);
	const id = useId();
	const state = open ? "open" : "closed";
	const toggle = () => setOpen(!open);
	return {
		open,
		setOpen,
		toggle,
		triggerProps: {
			"aria-expanded": open,
			"aria-controls": id,
			onClick: toggle,
			"data-state": state
		},
		regionProps: {
			id,
			hidden: !open,
			"data-state": state
		}
	};
}
//#endregion
export { useDisclosure };
