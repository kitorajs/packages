"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useNumberFieldRootContext } from "./context.js";
import { numberFieldStateAttributes } from "./use-number-field.js";
//#region src/react/number-field/group.tsx
/** Groups the input with the increment and decrement buttons (`role="group"`). Renders a `<div>`. */
function NumberFieldGroup(componentProps) {
	const { ref, ...rest } = componentProps;
	const { state } = useNumberFieldRootContext();
	return useRenderElement("div", componentProps, {
		ref,
		state,
		props: [{ role: "group" }, omitRenderProps(rest)],
		stateAttributesMapping: numberFieldStateAttributes
	});
}
if (process.env.NODE_ENV !== "production") NumberFieldGroup.displayName = "NumberFieldGroup";
//#endregion
export { NumberFieldGroup };
