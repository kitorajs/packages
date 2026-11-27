"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useButton } from "../useButton.js";
import { useNumberFieldRootContext } from "./context.js";
import { numberFieldStateAttributes } from "./use-number-field.js";
import { useNumberFieldButton } from "./use-number-field-button.js";
import * as React from "react";
//#region src/react/number-field/increment.tsx
/** A stepper button that increases the value when pressed; holding it repeats. Renders a `<button>`. It stays focusable (`aria-disabled`) at the maximum. */
function NumberFieldIncrement(componentProps) {
	const { disabled: disabledProp = false, nativeButton = true, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const model = useNumberFieldRootContext();
	const atMax = model.value != null && model.max !== void 0 && model.value >= model.max;
	const disabled = disabledProp || model.disabled || atMax;
	const props = useNumberFieldButton(model, true, disabled);
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		native: nativeButton,
		focusableWhenDisabled: true
	});
	const state = React.useMemo(() => ({
		...model.state,
		disabled
	}), [model.state, disabled]);
	return useRenderElement("button", componentProps, {
		ref: [ref, buttonRef],
		state,
		props: [
			props,
			elementProps,
			getButtonProps
		],
		stateAttributesMapping: numberFieldStateAttributes
	});
}
if (process.env.NODE_ENV !== "production") NumberFieldIncrement.displayName = "NumberFieldIncrement";
//#endregion
export { NumberFieldIncrement };
