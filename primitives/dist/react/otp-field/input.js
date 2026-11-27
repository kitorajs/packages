"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { fieldValidityMapping } from "../field/context.js";
import { useRegisteredItem } from "../useItemRegistry.js";
import { useOTPFieldRootContext } from "./context.js";
import { getOTPFieldInputProps } from "./input-props.js";
import "react";
//#region src/react/otp-field/input.tsx
const stateAttributesMapping = {
	value: () => null,
	index: () => null,
	...fieldValidityMapping
};
/**
* One character of the code. Renders an `<input>` (one per `length` of the root). Typing replaces the slot's character and
* moves on; pasting or autofilling spreads a whole code from the slot; Backspace and Delete remove a character and step back;
* the arrow keys, Home and End move between slots. Only the slot that holds the caret is in the tab order.
*/
function OTPFieldInput(componentProps) {
	const { "aria-label": externalAriaLabel, "aria-labelledby": externalAriaLabelledBy, index: indexProp, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const model = useOTPFieldRootContext();
	const { ref: registerRef, index: registeredIndex } = useRegisteredItem(model.registry);
	const index = indexProp ?? Math.max(registeredIndex, 0);
	const slotValue = model.value[index] ?? "";
	const inputState = {
		...model.state,
		value: slotValue,
		index,
		filled: slotValue !== ""
	};
	const props = getOTPFieldInputProps(model, index, {
		ariaLabel: externalAriaLabel,
		ariaLabelledBy: externalAriaLabelledBy
	});
	return useRenderElement("input", componentProps, {
		ref: [ref, registerRef],
		state: inputState,
		props: [props, elementProps],
		stateAttributesMapping
	});
}
if (process.env.NODE_ENV !== "production") OTPFieldInput.displayName = "OTPFieldInput";
//#endregion
export { OTPFieldInput };
