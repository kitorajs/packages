"use client";
import { useMergedRefs } from "../useMergedRefs.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { isInsideField, useFieldRootContext } from "../field/context.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { visuallyHidden, visuallyHiddenInput } from "../visuallyHidden.js";
import { NumberFieldRootContext } from "./context.js";
import { numberFieldStateAttributes, useNumberFieldModel } from "./use-number-field.js";
import "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/number-field/root.tsx
/**
* Groups all parts of the number field and manages its state. Renders a `<div>`, and a hidden `<input type="number">`
* beside it when the field has a `name` (it submits the number with a form and never blocks the submit) or sits in a `Field.Root` (it then carries
* the native validity too: `required`, `min`, `max`, `step`).
*/
function NumberFieldRoot(componentProps) {
	const { id, min, max, smallStep, step, largeStep, required, disabled, readOnly, form, name, value, defaultValue, onValueChange, onValueCommitted, allowWheelScrub, snapOnStep, allowOutOfRange, format, locale, inputRef: inputRefProp, formatter, commitOnInput, clampOnBlur, snapGrid, emptyStart, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const model = useNumberFieldModel({
		id,
		min,
		max,
		smallStep,
		step,
		largeStep,
		required,
		disabled,
		readOnly,
		name,
		value,
		defaultValue,
		onValueChange,
		onValueCommitted,
		allowWheelScrub,
		snapOnStep,
		allowOutOfRange,
		format,
		locale,
		formatter,
		commitOnInput,
		clampOnBlur,
		snapGrid,
		emptyStart
	});
	const field = useFieldRootContext();
	const { validation, shouldValidateOnChange, setDirty, validityData } = field;
	const hiddenInputRef = useMergedRefs(inputRefProp, validation.inputRef);
	const element = useRenderElement("div", componentProps, {
		ref,
		state: model.state,
		props: elementProps,
		stateAttributesMapping: numberFieldStateAttributes
	});
	const insideField = isInsideField(field);
	const hidden = model.name != null || insideField ? /* @__PURE__ */ jsx("input", {
		...validation.getInputValidationProps({
			onFocus() {
				model.inputRef.current?.focus();
			},
			onChange(event) {
				if (event.nativeEvent.defaultPrevented) return;
				const next = event.currentTarget.valueAsNumber;
				const parsed = Number.isNaN(next) ? null : next;
				setDirty(parsed !== validityData.initialValue);
				model.setValue(parsed, createChangeEventDetails("none", event.nativeEvent));
				if (shouldValidateOnChange()) validation.commit(parsed);
			}
		}),
		ref: hiddenInputRef,
		type: "number",
		form,
		name: model.name,
		value: model.value ?? "",
		min: insideField ? min : void 0,
		max: insideField ? max : void 0,
		step: insideField ? step : "any",
		disabled: model.disabled,
		required: insideField ? model.required : void 0,
		"aria-hidden": true,
		tabIndex: -1,
		style: model.name ? visuallyHiddenInput : visuallyHidden,
		suppressHydrationWarning: true
	}) : null;
	return /* @__PURE__ */ jsxs(NumberFieldRootContext.Provider, {
		value: model,
		children: [element, hidden]
	});
}
if (process.env.NODE_ENV !== "production") NumberFieldRoot.displayName = "NumberFieldRoot";
//#endregion
export { NumberFieldRoot };
