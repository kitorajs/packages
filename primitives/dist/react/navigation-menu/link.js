"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useRovingItem } from "../rovingGroup.js";
import { NavigationMenuGroupContext, useNavigationMenuRootContext } from "./context.js";
import { useContext } from "react";
//#region src/react/navigation-menu/link.tsx
/** A link in the navigation menu to a page or a section. Renders an `<a>`. */
function NavigationMenuLink(componentProps) {
	const { active = false, closeOnClick = false, ref, ...rest } = componentProps;
	const root = useNavigationMenuRootContext("NavigationMenu.Link");
	const item = useRovingItem(useContext(NavigationMenuGroupContext) ?? void 0, { disabled: false });
	return useRenderElement("a", componentProps, {
		state: { active },
		ref: [ref, item.ref],
		props: [{
			"aria-current": active ? "page" : void 0,
			onFocus: item.onFocus,
			onClick(event) {
				if (closeOnClick) root.setOpen(false, createChangeEventDetails("link-press", event.nativeEvent, event.currentTarget));
			}
		}, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") NavigationMenuLink.displayName = "NavigationMenuLink";
//#endregion
export { NavigationMenuLink };
