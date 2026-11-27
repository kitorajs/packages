"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useRovingGroup } from "../rovingGroup.js";
import { NavigationMenuGroupContext, useNavigationMenuRootContext } from "./context.js";
import "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/navigation-menu/list.tsx
/** Contains a list of navigation menu items. Renders a `<ul>`. */
function NavigationMenuList(componentProps) {
	const { ref, ...rest } = componentProps;
	const root = useNavigationMenuRootContext("NavigationMenu.List");
	const { nested, orientation } = root;
	const roving = useRovingGroup({
		orientation,
		loop: false,
		homeEnd: true,
		handlePrevented: true
	});
	const state = { open: root.open };
	const own = nested ? {} : {
		...roving.rootProps,
		onKeyDown(event) {
			roving.rootProps.onKeyDown(event);
			if (orientation === "horizontal" ? event.key === "ArrowLeft" || event.key === "ArrowRight" : event.key === "ArrowUp" || event.key === "ArrowDown") event.stopPropagation();
		}
	};
	const element = useRenderElement("ul", componentProps, {
		state,
		ref,
		props: [
			own,
			{ "aria-orientation": void 0 },
			omitRenderProps(rest)
		]
	});
	if (nested) return element;
	return /* @__PURE__ */ jsx(NavigationMenuGroupContext.Provider, {
		value: roving.group,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") NavigationMenuList.displayName = "NavigationMenuList";
//#endregion
export { NavigationMenuList };
