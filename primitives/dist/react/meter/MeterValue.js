"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useMeterRootContext } from "./MeterRootContext.js";
//#region src/react/meter/MeterValue.tsx
/** A text element displaying the current value (hidden from assistive tech: the root already announces it). Renders a `<span>`. */
function MeterValue(componentProps) {
	const { children, ref, ...rest } = componentProps;
	const { formattedValue, value } = useMeterRootContext();
	return useRenderElement("span", componentProps, {
		ref,
		props: [{
			"aria-hidden": true,
			children: typeof children === "function" ? children(formattedValue, value) : (formattedValue || value) ?? ""
		}, omitRenderProps(rest)]
	});
}
if (process.env.NODE_ENV !== "production") MeterValue.displayName = "MeterValue";
//#endregion
export { MeterValue };
