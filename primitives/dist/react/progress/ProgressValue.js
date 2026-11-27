"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { progressStateAttributesMapping, useProgressRootContext } from "./ProgressRootContext.js";
//#region src/react/progress/ProgressValue.tsx
/** A text label displaying the current value (hidden from assistive tech: the root already announces it). Renders a `<span>`. */
function ProgressValue(componentProps) {
	const { children, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { value, formattedValue, state } = useProgressRootContext();
	return useRenderElement("span", componentProps, {
		state,
		ref,
		props: [{
			"aria-hidden": true,
			children: typeof children === "function" ? children(value == null ? "indeterminate" : formattedValue, value) : value == null ? null : formattedValue
		}, elementProps],
		stateAttributesMapping: progressStateAttributesMapping
	});
}
if (process.env.NODE_ENV !== "production") ProgressValue.displayName = "ProgressValue";
//#endregion
export { ProgressValue };
