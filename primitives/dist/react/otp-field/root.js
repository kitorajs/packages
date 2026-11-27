"use client";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { fieldValidityMapping, isInsideField, useFieldRootContext } from "../field/context.js";
import { visuallyHidden, visuallyHiddenInput } from "../visuallyHidden.js";
import { OTPFieldRootContext } from "./context.js";
import { useOTPFieldModel } from "./use-otp-field.js";
import "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/otp-field/root.tsx
const stateAttributesMapping = {
	value: () => null,
	length: () => null,
	...fieldValidityMapping
};
/**
* Groups all OTP field parts and manages their state. Renders a `<div role="group">`, and a hidden `<input>` beside it when the
* field has a `name` (it submits with a form) or sits in a `Field.Root` (it carries the native validity: `pattern`, `required`).
*/
function OTPFieldRoot(componentProps) {
	const { id, "aria-describedby": ariaDescribedBy, "aria-labelledby": ariaLabelledBy, autoComplete, defaultValue, value, onValueChange, onValueComplete, onValueInvalid, form, length, autoSubmit, mask, inputMode, validationType, sanitizeValue, disabled, readOnly, required, name, invalid, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const model = useOTPFieldModel({
		id,
		"aria-describedby": ariaDescribedBy,
		"aria-labelledby": ariaLabelledBy,
		autoComplete,
		defaultValue,
		value,
		onValueChange,
		onValueComplete,
		onValueInvalid,
		form,
		length,
		autoSubmit,
		mask,
		inputMode,
		validationType,
		sanitizeValue,
		disabled,
		readOnly,
		required,
		name,
		invalid
	});
	const field = useFieldRootContext();
	const { validation } = field;
	const element = useRenderElement("div", componentProps, {
		ref: [ref, model.rootRef],
		state: model.state,
		props: [{
			role: "group",
			"aria-describedby": model.ariaDescribedBy,
			"aria-labelledby": model.ariaLabelledBy
		}, elementProps],
		stateAttributesMapping
	});
	const hidden = model.hasValidLength && (model.name != null || isInsideField(field)) ? /* @__PURE__ */ jsx("input", {
		...validation.getInputValidationProps({
			onFocus() {
				model.focusInput(0);
			},
			onChange: model.hiddenInputChange
		}),
		ref: validation.inputRef,
		type: "text",
		id: model.id && model.name == null ? `${model.id}-hidden-input` : void 0,
		form,
		name: model.name,
		value: model.value,
		autoComplete: model.autoComplete,
		inputMode: model.inputMode,
		minLength: model.length,
		maxLength: model.length,
		pattern: model.hiddenInputPattern,
		disabled: model.disabled,
		readOnly: model.readOnly,
		required: model.required,
		"aria-hidden": true,
		tabIndex: -1,
		style: model.name ? visuallyHiddenInput : visuallyHidden
	}) : null;
	return /* @__PURE__ */ jsxs(OTPFieldRootContext.Provider, {
		value: model,
		children: [element, hidden]
	});
}
if (process.env.NODE_ENV !== "production") OTPFieldRoot.displayName = "OTPFieldRoot";
//#endregion
export { OTPFieldRoot };
