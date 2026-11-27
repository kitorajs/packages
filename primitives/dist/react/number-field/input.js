"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { fieldValidityMapping, useFieldRootContext, useFormContext } from "../field/context.js";
import { useLabelableContext } from "../field/labelable.js";
import { useRegisterFieldControl } from "../field/register-control.js";
import { useValueChanged } from "../useValueChanged.js";
import { useNumberFieldRootContext } from "./context.js";
import { numberFieldStateAttributes } from "./use-number-field.js";
import * as React from "react";
//#region src/react/number-field/input.tsx
const stateAttributesMapping = {
	...fieldValidityMapping,
	...numberFieldStateAttributes
};
/**
* The native input of the number field. Renders an `<input>` (`type="text"`, a spinbutton: `role="spinbutton"` with
* `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext`, WAI-ARIA APG; Base UI adds
* `aria-roledescription="Number field"`, kept). Keys: ArrowUp and ArrowDown step, Shift and PageUp and PageDown take the large
* step, Alt the small one, Home and End go to min and max; Enter commits the typed text.
*/
function NumberFieldInput(componentProps) {
	const { ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const model = useNumberFieldRootContext();
	const { clearErrors } = useFormContext();
	const { validationMode, setTouched, setFocused, invalid, shouldValidateOnChange, validation } = useFieldRootContext();
	const { labelId } = useLabelableContext();
	const { value, inputValue, disabled, readOnly, required, min, max, formatted, state } = model;
	const blockRevalidationRef = React.useRef(false);
	useRegisterFieldControl(model.inputRef, {
		id: model.id ?? void 0,
		value
	});
	useValueChanged(value, (previousValue) => {
		const validateOnChange = shouldValidateOnChange();
		clearErrors(model.name);
		if (validateOnChange) validation.commit(value);
		if (previousValue === value || validateOnChange) return;
		if (blockRevalidationRef.current) {
			blockRevalidationRef.current = false;
			return;
		}
		validation.commit(value, true);
	});
	const inputProps = {
		id: model.id ?? void 0,
		required,
		disabled,
		readOnly,
		inputMode: min !== void 0 && min >= 0 ? "decimal" : "text",
		value: inputValue,
		type: "text",
		role: "spinbutton",
		autoComplete: "off",
		autoCorrect: "off",
		spellCheck: false,
		"aria-roledescription": "Number field",
		"aria-valuenow": value ?? void 0,
		"aria-valuemin": min,
		"aria-valuemax": max,
		"aria-valuetext": formatted || "Empty",
		"aria-readonly": readOnly || void 0,
		"aria-invalid": invalid || void 0,
		"aria-labelledby": labelId,
		suppressHydrationWarning: true,
		onFocus(event) {
			if (event.defaultPrevented || readOnly || disabled) return;
			setFocused(true);
		},
		onBlur(event) {
			if (event.defaultPrevented || readOnly || disabled) return;
			setTouched(true);
			setFocused(false);
			const hadChange = model.value;
			const committed = model.commit("input-blur", event.nativeEvent);
			if (committed !== hadChange) blockRevalidationRef.current = true;
			if (validationMode === "onBlur" && committed !== void 0) validation.commit(committed);
		},
		onChange: model.handleChange,
		onKeyDown: model.handleKeyDown,
		onPaste: model.handlePaste
	};
	return useRenderElement("input", componentProps, {
		ref: [ref, model.inputRef],
		state,
		props: [
			inputProps,
			validation.getValidationProps(),
			elementProps
		],
		stateAttributesMapping
	});
}
if (process.env.NODE_ENV !== "production") NumberFieldInput.displayName = "NumberFieldInput";
//#endregion
export { NumberFieldInput };
