"use client";
import { navigationOpenKey } from "../../core/navigation-menu.js";
import { bridgeTabOrder } from "../../dom/tab-order-bridge.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { PORTAL_MARKER_ATTRIBUTE } from "../portal.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useDirection } from "../direction.js";
import { useId as useId$1 } from "../useId.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useButton } from "../useButton.js";
import { useRovingItem } from "../rovingGroup.js";
import { useTriggerRegistration } from "../popup/handle.js";
import { pressableTriggerOpenStateMapping } from "../state-mappings.js";
import { useTriggerHover } from "../popup/hover.js";
import { NavigationMenuGroupContext, useNavigationMenuItemContext, useNavigationMenuRootContext } from "./context.js";
import * as React from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
//#region src/react/navigation-menu/trigger.tsx
/** Opens the navigation menu popup when hovered or pressed, revealing the associated content. Renders a `<button>`. */
function NavigationMenuTrigger(componentProps) {
	const { disabled = false, nativeButton = true, id: idProp, ref, ...rest } = componentProps;
	const root = useNavigationMenuRootContext("NavigationMenu.Trigger");
	const item = useNavigationMenuItemContext("NavigationMenu.Trigger");
	const id = useId$1(idProp);
	const dir = useDirection();
	const [element, setElement] = React.useState(null);
	const marker = React.useRef(null);
	const isActive = root.open && Object.is(root.value, item.value);
	const roving = useRovingItem(React.useContext(NavigationMenuGroupContext) ?? void 0, { disabled: false });
	const { popup, orientation, nested, setOpen, activate, registerTrigger } = root;
	useTriggerRegistration(popup.store, id, element, void 0);
	useIsoLayoutEffect(() => element ? registerTrigger(element, item.value) : void 0, [
		element,
		registerTrigger,
		item.value
	]);
	useIsoLayoutEffect(() => {
		if (isActive && element) activate(element);
	}, [
		isActive,
		element,
		activate
	]);
	useTriggerHover(root.hover, element, !disabled);
	const region = popup.positionerElement ?? root.viewportTargetElement ?? root.viewportElement;
	useIsoLayoutEffect(() => {
		if (!isActive || !marker.current || !region) return void 0;
		return bridgeTabOrder(marker.current, region, { skipFromOutside: true });
	}, [isActive, region]);
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		focusableWhenDisabled: true,
		native: nativeButton
	});
	const openKey = navigationOpenKey(orientation, dir);
	const controls = isActive ? popup.popupElement?.id || root.viewportElement?.id || void 0 : void 0;
	const trigger = useRenderElement("button", componentProps, {
		state: { open: isActive },
		ref: [
			ref,
			setElement,
			buttonRef,
			roving.ref
		],
		props: [
			{
				id,
				"aria-expanded": isActive,
				"aria-controls": controls,
				onFocus: roving.onFocus,
				onPointerDown(event) {
					popup.pointerTypeRef.current = event.pointerType;
				},
				onClick(event) {
					if (disabled) return;
					const trigger = event.currentTarget;
					if (isActive) {
						if (popup.openReason === "trigger-hover" && root.stickIfOpen.current) return;
						setOpen(false, createChangeEventDetails("trigger-press", event.nativeEvent, trigger));
						return;
					}
					setOpen(true, createChangeEventDetails("trigger-press", event.nativeEvent, trigger));
					if (event.detail === 0) root.requestFocus(item.value);
				},
				onKeyDown(event) {
					if (nested || disabled || event.key !== openKey || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
					event.preventDefault();
					event.stopPropagation();
					if (!isActive) setOpen(true, createChangeEventDetails("list-navigation", event.nativeEvent, event.currentTarget));
					root.requestFocus(item.value);
				}
			},
			omitRenderProps(rest),
			((external) => getButtonProps(external))
		],
		stateAttributesMapping: pressableTriggerOpenStateMapping
	});
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [trigger, isActive ? /* @__PURE__ */ jsx("span", {
		hidden: true,
		[PORTAL_MARKER_ATTRIBUTE]: "",
		ref: marker
	}) : null] });
}
if (process.env.NODE_ENV !== "production") NavigationMenuTrigger.displayName = "NavigationMenuTrigger";
//#endregion
export { NavigationMenuTrigger };
