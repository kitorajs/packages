"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useId as useId$1 } from "../useId.js";
import { NavigationMenuItemContext } from "./context.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/navigation-menu/item.tsx
/** An individual navigation menu item. Renders a `<li>`. */
function NavigationMenuItem(componentProps) {
	const { value: valueProp, ref, ...rest } = componentProps;
	const fallback = useId$1();
	const value = valueProp ?? fallback;
	const element = useRenderElement("li", componentProps, {
		ref,
		props: omitRenderProps(rest)
	});
	const context = React.useMemo(() => ({ value }), [value]);
	return /* @__PURE__ */ jsx(NavigationMenuItemContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") NavigationMenuItem.displayName = "NavigationMenuItem";
//#endregion
export { NavigationMenuItem };
