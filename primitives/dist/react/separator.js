"use client";
import { omitRenderProps, useRenderElement } from "./useRenderElement.js";
//#region src/react/separator.tsx
/** A separator element accessible to screen readers. Renders a `<div>`. */
function Separator(componentProps) {
	const { orientation = "horizontal", ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	return useRenderElement("div", componentProps, {
		state: { orientation },
		ref,
		props: [{
			role: "separator",
			"aria-orientation": orientation
		}, elementProps]
	});
}
if (process.env.NODE_ENV !== "production") Separator.displayName = "Separator";
//#endregion
export { Separator };
