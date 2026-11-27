"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { triggerOpenStateMapping } from "../state-mappings.js";
import { useNavigationMenuItemContext, useNavigationMenuRootContext } from "./context.js";
import "react";
//#region src/react/navigation-menu/icon.tsx
/** An icon that indicates that the trigger button opens a menu. Renders a `<span>`. */
function NavigationMenuIcon(componentProps) {
	const { ref, ...rest } = componentProps;
	const root = useNavigationMenuRootContext("NavigationMenu.Icon");
	const item = useNavigationMenuItemContext("NavigationMenu.Icon");
	const state = { open: root.open && Object.is(root.value, item.value) };
	return useRenderElement("span", componentProps, {
		state,
		ref,
		props: [{
			"aria-hidden": true,
			children: "▼"
		}, omitRenderProps(rest)],
		stateAttributesMapping: triggerOpenStateMapping
	});
}
if (process.env.NODE_ENV !== "production") NavigationMenuIcon.displayName = "NavigationMenuIcon";
//#endregion
export { NavigationMenuIcon };
