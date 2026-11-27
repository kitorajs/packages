"use client";
import { normalizeOtpValue, otpActiveIndex, otpValidationConfig, stripOtpWhitespace } from "../../core/otp.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { useStableCallback } from "../useStableCallback.js";
import { useFieldRootContext, useFormContext } from "../field/context.js";
import { useLabelableContext, useLabelableId } from "../field/labelable.js";
import { useRegisterFieldControl } from "../field/register-control.js";
import { createChangeEventDetails, createGenericEventDetails } from "../eventDetails.js";
import { useAriaLabelledBy } from "../useAriaLabelledBy.js";
import { useControlled } from "../useControlled.js";
import { useValueChanged } from "../useValueChanged.js";
import { useItemRegistry } from "../useItemRegistry.js";
import * as React from "react";
//#region src/react/otp-field/use-otp-field.ts
const mergeAriaIds = (...values) => {
	const ids = values.flatMap((value) => value?.split(/\s+/).filter(Boolean) ?? []);
	return ids.length > 0 ? Array.from(new Set(ids)).join(" ") : void 0;
};
/** See the file comment. */
function useOTPFieldModel(params) {
	const { id: idProp, "aria-describedby": ariaDescribedByProp, "aria-labelledby": ariaLabelledByProp, autoComplete = "one-time-code", defaultValue, value: valueProp, onValueChange, onValueComplete: onValueCompleteProp, onValueInvalid, form, length, autoSubmit = false, mask = false, inputMode: inputModeProp, validationType = "numeric", sanitizeValue, disabled: disabledProp = false, readOnly = false, required = false, name: nameProp, invalid: invalidProp = false } = params;
	const { setDirty, validityData, disabled: fieldDisabled, setFilled, invalid: fieldInvalid, name: fieldName, state: fieldState, validation, validationMode, shouldValidateOnChange, setFocused, setTouched } = useFieldRootContext();
	const { clearErrors } = useFormContext();
	const { getDescriptionProps, labelId } = useLabelableContext();
	const disabled = fieldDisabled || disabledProp;
	const name = fieldName ?? nameProp;
	const invalid = Boolean(fieldInvalid) || invalidProp;
	const [valueUnwrapped, setValueUnwrapped] = useControlled({
		controlled: valueProp,
		default: defaultValue ?? "",
		name: "OTPField",
		state: "value"
	});
	const rootRef = React.useRef(null);
	const registry = useItemRegistry();
	const pendingFocusRef = React.useRef(null);
	const pendingCompleteValueRef = React.useRef(null);
	const firstInputRef = React.useMemo(() => ({
		get current() {
			return registry.getElements()[0] ?? null;
		},
		set current(_value) {}
	}), [registry]);
	const id = useLabelableId({ id: idProp });
	const fallbackLabelId = useAriaLabelledBy(void 0, firstInputRef, true, id ?? void 0);
	const ariaLabelledBy = ariaLabelledByProp ?? labelId ?? fallbackLabelId;
	const inputAriaLabelledBy = ariaLabelledByProp == null ? ariaLabelledBy : void 0;
	const ariaDescribedBy = mergeAriaIds(getDescriptionProps({})["aria-describedby"], ariaDescribedByProp);
	const config = otpValidationConfig(validationType);
	const pattern = config?.slotPattern;
	const hiddenInputPattern = config?.rootPattern(length);
	const inputMode = inputModeProp ?? config?.inputMode;
	const hasValidLength = Number.isInteger(length) && length > 0;
	const value = normalizeOtpValue(valueUnwrapped, length, validationType, sanitizeValue);
	const valueRef = React.useRef(value);
	useIsoLayoutEffect(() => {
		valueRef.current = value;
	}, [value]);
	const filled = value !== "";
	const [focusedIndex, setFocusedIndex] = React.useState(() => otpActiveIndex(value, length));
	const [focused, setFocusedState] = React.useState(false);
	const activeIndex = focused ? Math.min(focusedIndex, Math.max(length - 1, 0)) : otpActiveIndex(value, length);
	useIsoLayoutEffect(() => {
		setFilled(filled);
	}, [filled, setFilled]);
	const getValue = useStableCallback(() => valueRef.current);
	useRegisterFieldControl(firstInputRef, {
		id: id ?? void 0,
		getValue,
		value
	});
	const focusInput = useStableCallback((index) => {
		const inputs = registry.getElements();
		const target = inputs[Math.min(Math.max(index, 0), Math.max(inputs.length - 1, 0))];
		target?.focus();
		target?.select();
	});
	const queueFocusInput = useStableCallback((index, nextValue) => {
		pendingFocusRef.current = {
			index,
			value: nextValue
		};
	});
	function requestSubmit() {
		let formElement = validation.inputRef.current?.form ?? registry.getElements()[0]?.form ?? null;
		if (form) {
			const associated = rootRef.current?.ownerDocument.getElementById(form);
			if (associated instanceof HTMLFormElement) formElement = associated;
		}
		formElement?.requestSubmit?.();
	}
	useValueChanged(value, () => {
		clearErrors(name);
		setDirty(value !== validityData.initialValue);
		if (shouldValidateOnChange()) validation.commit(value);
		else validation.commit(value, true);
		const complete = pendingCompleteValueRef.current;
		if (complete != null) {
			pendingCompleteValueRef.current = null;
			if (complete.value === value) {
				onValueCompleteProp?.(value, complete.details);
				if (autoSubmit) requestSubmit();
			}
		}
		const pendingFocus = pendingFocusRef.current;
		if (pendingFocus != null) {
			pendingFocusRef.current = null;
			if (pendingFocus.value === value) focusInput(pendingFocus.index);
		}
	});
	const setValue = useStableCallback((next, details) => {
		const normalized = normalizeOtpValue(next, length, validationType, sanitizeValue);
		if (normalized === valueRef.current) return null;
		onValueChange?.(normalized, details);
		if (details.isCanceled) return null;
		setValueUnwrapped(normalized);
		if (normalized.length === length && valueRef.current.length !== length) pendingCompleteValueRef.current = {
			value: normalized,
			details: createGenericEventDetails(details.reason, details.event)
		};
		else if (normalized.length !== length) pendingCompleteValueRef.current = null;
		return normalized;
	});
	const reportValueInvalid = useStableCallback((invalidValue, details) => {
		onValueInvalid?.(invalidValue, details);
	});
	const handleInputFocus = useStableCallback((index, event) => {
		if (index > valueRef.current.length) {
			focusInput(Math.min(valueRef.current.length, length - 1));
			return;
		}
		setFocusedIndex(index);
		setFocusedState(true);
		setFocused(true);
		event.currentTarget.select();
	});
	const handleInputBlur = useStableCallback((event) => {
		if (event.relatedTarget instanceof Node && rootRef.current?.contains(event.relatedTarget)) return;
		setTouched(true);
		setFocusedState(false);
		setFocused(false);
		if (validationMode === "onBlur") validation.commit(valueRef.current);
	});
	const getInputId = React.useCallback((index) => id == null ? void 0 : index === 0 ? id : `${id}-${index + 1}`, [id]);
	const hiddenInputChange = useStableCallback((event) => {
		if (event.nativeEvent.defaultPrevented) return;
		const raw = event.currentTarget.value;
		const normalized = normalizeOtpValue(raw, length, validationType, sanitizeValue);
		if (stripOtpWhitespace(raw).length > normalized.length) reportValueInvalid(raw, createGenericEventDetails("input-change", event.nativeEvent));
		const committed = setValue(normalized, createChangeEventDetails("input-change", event.nativeEvent));
		if (committed != null && committed !== "") queueFocusInput(committed.length - 1, committed);
	});
	return {
		id,
		name,
		form,
		length,
		value,
		state: React.useMemo(() => ({
			...fieldState,
			complete: value.length === length,
			disabled,
			filled,
			focused,
			length,
			readOnly,
			required,
			value
		}), [
			disabled,
			fieldState,
			filled,
			focused,
			length,
			readOnly,
			required,
			value
		]),
		disabled,
		readOnly,
		required,
		mask,
		invalid,
		autoComplete,
		inputMode,
		pattern,
		hiddenInputPattern,
		validationType,
		sanitizeValue,
		activeIndex,
		focused,
		hasValidLength,
		rootRef,
		registry,
		ariaLabelledBy,
		ariaDescribedBy,
		inputAriaLabelledBy,
		focusInput,
		queueFocusInput,
		getInputId,
		setValue,
		reportValueInvalid,
		handleInputFocus,
		handleInputBlur,
		hiddenInputChange
	};
}
//#endregion
export { useOTPFieldModel };
