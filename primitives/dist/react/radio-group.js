"use client";
import { chooseRadio } from "../core/radio.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { useRenderElement } from "./useRenderElement.js";
import { useStableCallback } from "./useStableCallback.js";
import { fieldValidityMapping, useFieldRootContext, useFieldsetRootContext, useFormContext } from "./field/context.js";
import { useId as useId$1 } from "./useId.js";
import { useLabelableContext } from "./field/labelable.js";
import { useRegisterFieldControl } from "./field/register-control.js";
import { createChangeEventDetails } from "./eventDetails.js";
import { useControlled } from "./useControlled.js";
import { useValueChanged } from "./useValueChanged.js";
import { RadioGroupContext } from "./radioGroupContext.js";
import { useRovingGroup } from "./rovingGroup.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/radio-group.tsx
/** Provides a shared state to a series of radio buttons. Renders a `<div role="radiogroup">`. */
function RadioGroup(props) {
	const { render, className, style, disabled: disabledProp, readOnly = false, required = false, onValueChange, value: externalValue, defaultValue, form, name: nameProp, inputRef: inputRefProp, id: idProp, enableHomeAndEndKeys = false, ref, ...elementProps } = props;
	const { setTouched: setFieldTouched, setFocused, shouldValidateOnChange, validationMode, name: fieldName, disabled: fieldDisabled, state: fieldState, validation, setDirty, setFilled, validityData } = useFieldRootContext();
	const { labelId, getDescriptionProps, setGroupControl } = useLabelableContext();
	useIsoLayoutEffect(() => {
		setGroupControl(true);
		return () => setGroupControl(false);
	}, [setGroupControl]);
	const { clearErrors } = useFormContext();
	const fieldsetContext = useFieldsetRootContext();
	const disabled = (fieldDisabled || disabledProp) ?? false;
	const name = fieldName ?? nameProp;
	const id = useId$1(idProp);
	const [checkedValue, setCheckedValueState] = useControlled({
		controlled: externalValue,
		default: defaultValue,
		name: "RadioGroup",
		state: "value"
	});
	const onValueChangeRef = React.useRef(onValueChange);
	onValueChangeRef.current = onValueChange;
	const setCheckedValue = React.useCallback((value, details) => {
		onValueChangeRef.current?.(value, details);
		if (details.isCanceled) return;
		setCheckedValueState(value);
	}, [setCheckedValueState]);
	const controlRef = React.useRef(null);
	const groupInputRef = React.useRef(null);
	const firstEnabledInputRef = React.useRef(null);
	const setInputRef = (hiddenInput) => {
		if (typeof inputRefProp === "function") inputRefProp(hiddenInput);
		else if (inputRefProp) inputRefProp.current = hiddenInput;
		groupInputRef.current = hiddenInput;
		validation.inputRef.current = hiddenInput;
	};
	const registerControlRef = useStableCallback((element, isDisabled = false) => {
		if (!element) return;
		if (isDisabled) {
			if (controlRef.current === element) controlRef.current = null;
			return;
		}
		if (controlRef.current == null) controlRef.current = element;
	});
	const registerInputRef = useStableCallback((input) => {
		if (!input || input.disabled) return;
		if (!firstEnabledInputRef.current) firstEnabledInputRef.current = input;
		const currentInput = groupInputRef.current;
		if (input.checked || currentInput == null || currentInput.disabled) setInputRef(input);
	});
	const getFieldValue = useStableCallback(() => checkedValue ?? null);
	useRegisterFieldControl(controlRef, {
		id,
		value: checkedValue,
		getValue: getFieldValue
	});
	useValueChanged(checkedValue, () => {
		clearErrors(name);
		setDirty(checkedValue !== validityData.initialValue);
		setFilled(checkedValue != null);
		if (shouldValidateOnChange()) validation.commit(checkedValue);
		else validation.commit(checkedValue, true);
		const fallbackInput = firstEnabledInputRef.current;
		if (checkedValue == null && fallbackInput && !fallbackInput.disabled) setInputRef(fallbackInput);
	});
	const checkedValueRef = React.useRef(checkedValue);
	checkedValueRef.current = checkedValue;
	const { rootProps, group } = useRovingGroup({
		orientation: "both",
		loop: true,
		homeEnd: enableHomeAndEndKeys,
		ignoreShift: true,
		forgetFocusOnLeave: true,
		onMove: (item, event, { index, items }) => {
			const chosen = chooseRadio(items.map((i) => i.value), checkedValueRef.current, index, {
				disabled,
				readOnly
			});
			if (chosen !== null) setCheckedValue(chosen, createChangeEventDetails("none", event.nativeEvent, item.element));
		}
	});
	const context = React.useMemo(() => ({
		checkedValue,
		disabled,
		readOnly,
		required,
		name,
		form,
		setCheckedValue,
		roving: group,
		validation,
		registerControlRef,
		registerInputRef
	}), [
		checkedValue,
		disabled,
		readOnly,
		required,
		name,
		form,
		setCheckedValue,
		group,
		validation,
		registerControlRef,
		registerInputRef
	]);
	const state = {
		...fieldState,
		disabled,
		readOnly,
		required
	};
	const ours = {
		id: idProp,
		role: "radiogroup",
		"aria-required": required || void 0,
		"aria-disabled": disabled || void 0,
		"aria-readonly": readOnly || void 0,
		"aria-labelledby": labelId ?? fieldsetContext.legendId,
		onFocus() {
			setFocused(true);
		},
		onBlur(event) {
			rootProps.onBlur?.(event);
			if (!event.currentTarget.contains(event.relatedTarget)) {
				setFieldTouched(true);
				setFocused(false);
				if (validationMode === "onBlur") validation.commit(checkedValue);
			}
		},
		onKeyDownCapture(event) {
			if (event.key.startsWith("Arrow")) {
				setFieldTouched(true);
				setFocused(true);
			}
		},
		onKeyDown: rootProps.onKeyDown
	};
	const element = useRenderElement("div", {
		render,
		className,
		style
	}, {
		ref,
		state,
		stateAttributesMapping: fieldValidityMapping,
		props: [
			ours,
			getDescriptionProps,
			validation.getValidationProps,
			elementProps
		]
	});
	return /* @__PURE__ */ jsx(RadioGroupContext.Provider, {
		value: context,
		children: element
	});
}
//#endregion
export { RadioGroup };
