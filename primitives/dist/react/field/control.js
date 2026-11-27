"use client";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useStableCallback } from "../useStableCallback.js";
import { fieldValidityMapping, useFieldRootContext } from "./context.js";
import { useLabelableContext, useLabelableId } from "./labelable.js";
import { useRegisterFieldControl } from "./register-control.js";
import { createChangeEventDetails } from "../eventDetails.js";
import { useControlled } from "../useControlled.js";
import * as React from "react";
//#region src/react/field/control.tsx
/** The form control to label and validate. Renders an `<input>`. */
function FieldControl(componentProps) {
	const { id: idProp, name: nameProp, value: valueProp, disabled: disabledProp = false, onValueChange, defaultValue, autoFocus = false, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { state: fieldState, name: fieldName, disabled: fieldDisabled, setTouched, setDirty, validityData, setFocused, setFilled, validationMode, validation } = useFieldRootContext();
	const disabled = fieldDisabled || disabledProp;
	const name = fieldName ?? nameProp;
	const state = {
		...fieldState,
		disabled
	};
	const { labelId } = useLabelableContext();
	const id = useLabelableId({ id: idProp });
	useIsoLayoutEffect(() => {
		const hasExternalValue = valueProp != null;
		if (validation.inputRef.current?.value || hasExternalValue && valueProp !== "") setFilled(true);
		else if (hasExternalValue && valueProp === "") setFilled(false);
	}, [
		validation.inputRef,
		setFilled,
		valueProp
	]);
	const inputRef = React.useRef(null);
	useIsoLayoutEffect(() => {
		if (autoFocus && inputRef.current && inputRef.current === inputRef.current.ownerDocument.activeElement) setFocused(true);
	}, [autoFocus, setFocused]);
	const [valueUnwrapped] = useControlled({
		controlled: valueProp,
		default: defaultValue,
		name: "Input",
		state: "value"
	});
	const isControlled = valueProp !== void 0;
	const value = isControlled ? valueUnwrapped : void 0;
	const getFieldValue = useStableCallback(() => validation.inputRef.current?.value);
	useRegisterFieldControl(validation.inputRef, {
		id: id ?? void 0,
		value,
		getValue: getFieldValue
	});
	return useRenderElement("input", componentProps, {
		ref: [
			ref,
			inputRef,
			validation.inputRef
		],
		state,
		props: [
			{
				id: id ?? void 0,
				disabled,
				name,
				"aria-labelledby": labelId,
				autoFocus,
				...isControlled ? { value } : { defaultValue },
				onChange(event) {
					const inputValue = event.currentTarget.value;
					onValueChange?.(inputValue, createChangeEventDetails("none", event.nativeEvent));
					setDirty(inputValue !== validityData.initialValue);
					setFilled(inputValue !== "");
				},
				onFocus() {
					setFocused(true);
				},
				onBlur(event) {
					setTouched(true);
					setFocused(false);
					if (validationMode === "onBlur") validation.commit(event.currentTarget.value);
				},
				onKeyDown(event) {
					if (event.currentTarget.tagName === "INPUT" && event.key === "Enter") {
						setTouched(true);
						validation.commit(event.currentTarget.value);
					}
				}
			},
			validation.getInputValidationProps,
			elementProps
		],
		stateAttributesMapping: fieldValidityMapping
	});
}
if (process.env.NODE_ENV !== "production") FieldControl.displayName = "FieldControl";
//#endregion
export { FieldControl };
