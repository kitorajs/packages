"use client";
import { menubarHasSubmenuOpen } from "../../core/menubar.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useId as useId$1 } from "../useId.js";
import { useRovingGroup } from "../rovingGroup.js";
import { MenubarContext } from "./context.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/menubar/menubar.tsx
const stateAttributesMapping = { hasSubmenuOpen(value) {
	return value ? { "data-has-submenu-open": "" } : null;
} };
/** The container for menus. Renders a `<div role="menubar">`. */
function Menubar(componentProps) {
	const { orientation = "horizontal", loopFocus = true, modal = true, disabled = false, id: idProp, ref, ...rest } = componentProps;
	const id = useId$1(idProp);
	const { rootProps, group, neighbour } = useRovingGroup({
		orientation,
		loop: loopFocus,
		homeEnd: true
	});
	const [contentElement, setContentElement] = React.useState(null);
	const [hasSubmenuOpen, setHasSubmenuOpen] = React.useState(false);
	const openRef = React.useRef(false);
	const setOpenNow = React.useCallback((next) => {
		openRef.current = next;
		setHasSubmenuOpen(next);
	}, []);
	const openMenus = React.useRef(/* @__PURE__ */ new Set());
	const reportOpen = React.useCallback((member, open, reason) => {
		if (open) openMenus.current.add(member);
		else openMenus.current.delete(member);
		const next = menubarHasSubmenuOpen(openRef.current, {
			open,
			reason
		}) || openMenus.current.size > 0;
		setOpenNow(next);
		if (next && openMenus.current.size === 0) queueMicrotask(() => {
			if (openMenus.current.size === 0) setOpenNow(false);
		});
	}, [setOpenNow]);
	const endOpen = React.useCallback(() => setOpenNow(false), [setOpenNow]);
	const listeners = React.useRef(/* @__PURE__ */ new Set());
	const announceOpen = React.useCallback((opener) => {
		for (const listener of listeners.current) listener(opener);
	}, []);
	const subscribe = React.useCallback((listener) => {
		listeners.current.add(listener);
		return () => {
			listeners.current.delete(listener);
		};
	}, []);
	const context = React.useMemo(() => ({
		orientation,
		modal,
		disabled,
		hasSubmenuOpen,
		hasSubmenuOpenRef: openRef,
		contentElement,
		roving: group,
		neighbour,
		reportOpen,
		endOpen,
		announceOpen,
		subscribe
	}), [
		orientation,
		modal,
		disabled,
		hasSubmenuOpen,
		contentElement,
		group,
		neighbour,
		reportOpen,
		endOpen,
		announceOpen,
		subscribe
	]);
	const element = useRenderElement("div", componentProps, {
		state: {
			orientation,
			modal,
			hasSubmenuOpen
		},
		ref: [ref, setContentElement],
		props: [{
			role: "menubar",
			id,
			"aria-orientation": orientation,
			onKeyDown: rootProps.onKeyDown
		}, omitRenderProps(rest)],
		stateAttributesMapping
	});
	return /* @__PURE__ */ jsx(MenubarContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") Menubar.displayName = "Menubar";
//#endregion
export { Menubar };
