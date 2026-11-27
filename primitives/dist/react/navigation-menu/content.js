"use client";
import { tabbables } from "../../dom/tabbable.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { usePresence } from "../presence.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { transitionStatusMapping, transitionStatusOfPresence } from "../transition-status.js";
import { useRovingGroup } from "../rovingGroup.js";
import { popupStateMapping } from "../state-mappings.js";
import { NavigationMenuGroupContext, useNavigationMenuItemContext, useNavigationMenuRootContext } from "./context.js";
import * as React from "react";
import { createPortal } from "react-dom";
import { jsx } from "react/jsx-runtime";
//#region src/react/navigation-menu/content.tsx
const contentMapping = {
	...popupStateMapping,
	...transitionStatusMapping,
	activationDirection(value) {
		return value ? { "data-activation-direction": value } : null;
	}
};
/** A container for the content of the navigation menu item that is moved into the popup when the item is active. Renders a `<div>`. */
function NavigationMenuContent(componentProps) {
	const { keepMounted = false, ref, ...rest } = componentProps;
	const root = useNavigationMenuRootContext("NavigationMenu.Content");
	const item = useNavigationMenuItemContext("NavigationMenu.Content");
	const { popup, viewportElement, viewportTargetElement, activationDirection, currentContentRef, focusRequest, notifyContentChange } = root;
	const open = popup.mounted && root.open && Object.is(root.value, item.value);
	const presence = usePresence(open);
	const mounted = presence.mounted;
	const [element, setElement] = React.useState(null);
	const [hasMountedInPortal, setHasMountedInPortal] = React.useState(false);
	const [focusInside, setFocusInside] = React.useState(false);
	const handled = React.useRef(0);
	const roving = useRovingGroup({
		orientation: "both",
		loop: true,
		homeEnd: true,
		handlePrevented: true
	});
	useIsoLayoutEffect(() => {
		if (open && element) currentContentRef.current = element;
	}, [
		open,
		element,
		currentContentRef
	]);
	useIsoLayoutEffect(() => {
		if (!open || !element || typeof MutationObserver !== "function") return void 0;
		const observer = new MutationObserver(() => notifyContentChange());
		observer.observe(element, {
			childList: true,
			subtree: true,
			characterData: true
		});
		return () => observer.disconnect();
	}, [
		open,
		element,
		notifyContentChange
	]);
	useIsoLayoutEffect(() => {
		if (!open || !element || !focusRequest || focusRequest.id === handled.current || !Object.is(focusRequest.value, item.value)) return;
		handled.current = focusRequest.id;
		tabbables(element)[0]?.focus({ preventScroll: true });
	}, [
		open,
		element,
		focusRequest,
		item.value
	]);
	const portalContainer = viewportTargetElement ?? viewportElement;
	const hidden = keepMounted && !mounted;
	const inline = keepMounted && !portalContainer && !hasMountedInPortal;
	if (keepMounted && portalContainer && !hasMountedInPortal) setHasMountedInPortal(true);
	const state = {
		open,
		transitionStatus: transitionStatusOfPresence(presence.state),
		activationDirection
	};
	const props = {
		...!open && mounted ? {
			style: {
				position: "absolute",
				top: 0,
				left: 0
			},
			inert: !focusInside
		} : null,
		...hidden || inline ? { hidden: true } : null,
		onFocus() {
			setFocusInside(true);
		},
		onBlur(event) {
			if (!event.currentTarget.contains(event.relatedTarget)) setFocusInside(false);
		},
		onKeyDown: roving.rootProps.onKeyDown
	};
	const rendered = useRenderElement("div", componentProps, {
		state,
		ref: [
			ref,
			presence.ref,
			setElement
		],
		props: [props, omitRenderProps(rest)],
		stateAttributesMapping: contentMapping,
		enabled: inline || portalContainer !== null && (mounted || keepMounted)
	});
	if (!rendered) return null;
	const body = /* @__PURE__ */ jsx(NavigationMenuGroupContext.Provider, {
		value: roving.group,
		children: rendered
	});
	if (inline || !portalContainer) return body;
	return createPortal(body, portalContainer);
}
if (process.env.NODE_ENV !== "production") NavigationMenuContent.displayName = "NavigationMenuContent";
//#endregion
export { NavigationMenuContent };
