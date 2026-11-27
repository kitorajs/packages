"use client";
import { useControllableState } from "../react/use-controllable.js";
import { SearchBox } from "./search-box.js";
import { useEffect, useId, useRef } from "react";
import { keyBinder, useKeyboardOrLocal } from "@kitora/keyboard";
import { jsx } from "react/jsx-runtime";
import { Modal } from "@kitora/overlay";
//#region src/ui/search-dialog.tsx
/** The spotlight's default toggle key. */
const DEFAULT_SPOTLIGHT_KEY = "Mod+K";
/** The search box in a modal; results stay open under the input. */
function SearchDialog({ trigger, hotkey = true, title = "Search", onSelect, onSubmit, open: openProp, defaultOpen = false, onOpenChange, ...box }) {
	const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange);
	const binding = hotkey === true ? DEFAULT_SPOTLIGHT_KEY : hotkey === false ? null : hotkey;
	const keyboard = useKeyboardOrLocal();
	const instance = useId().replace(/[^\w-]/g, "");
	const openRef = useRef(open);
	openRef.current = open;
	useEffect(() => {
		if (binding === null) return;
		return keyBinder(keyboard, {
			id: `search.spotlight.${instance}`,
			category: "Search"
		}).bind(binding, () => setOpen(!openRef.current), { title: `Toggle ${title}` });
	}, [
		keyboard,
		binding,
		instance,
		title,
		setOpen
	]);
	return /* @__PURE__ */ jsx(Modal, {
		open,
		onOpenChange: setOpen,
		trigger,
		title,
		size: "lg",
		bodyClassName: "pt-0",
		children: /* @__PURE__ */ jsx(SearchBox, {
			...box,
			variant: "inline",
			autoFocus: true,
			onSelect: (item, query) => {
				onSelect?.(item, query);
				setOpen(false);
			},
			onSubmit: onSubmit ? (query) => {
				onSubmit(query);
				setOpen(false);
			} : void 0
		})
	});
}
//#endregion
export { DEFAULT_SPOTLIGHT_KEY, SearchDialog };
