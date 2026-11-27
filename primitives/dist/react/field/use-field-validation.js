"use client";
import { collectFormValues, combineValidity, validateField } from "../../core/field.js";
import { mergeProps } from "../mergeProps.js";
import { useStableCallback } from "../useStableCallback.js";
import { useFormContext } from "./context.js";
import { useLabelableContext } from "./labelable.js";
import * as React from "react";
//#region src/react/field/use-field-validation.ts
function useFieldValidation(params) {
	const { formRef, clearErrors } = useFormContext();
	const { setValidityData, validate, validityData, validationDebounceTime, invalid, markedDirtyRef, state, name, shouldValidateOnChange } = params;
	const { controlId, getDescriptionProps } = useLabelableContext();
	const timeout = React.useRef(void 0);
	const clearTimer = React.useCallback(() => {
		if (timeout.current !== void 0) clearTimeout(timeout.current);
		timeout.current = void 0;
	}, []);
	React.useEffect(() => clearTimer, [clearTimer]);
	const inputRef = React.useRef(null);
	const latestCommit = React.useRef(0);
	const commit = useStableCallback((value, revalidate) => {
		const element = inputRef.current;
		if (!element) return void 0;
		clearTimer();
		const token = latestCommit.current + 1;
		const outcome = validateField({
			isStale: () => latestCommit.current > token,
			control: element,
			value,
			initialValue: validityData.initialValue,
			revalidate: revalidate ?? false,
			currentValid: state.valid,
			markedDirty: markedDirtyRef.current,
			validateOnChange: shouldValidateOnChange(),
			validate,
			formValues: () => collectFormValues(formRef.current.fields.values())
		});
		if (outcome === null) return void 0;
		latestCommit.current = token;
		if ("then" in outcome && typeof outcome.then === "function") return outcome.then((settled) => {
			if (settled !== null && latestCommit.current === token) apply(settled);
		});
		apply(outcome);
	});
	function apply(outcome) {
		if (outcome === null) return;
		const next = outcome.data;
		if (controlId) {
			const current = formRef.current.fields.get(controlId);
			if (current) formRef.current.fields.set(controlId, {
				...current,
				validityData: combineValidity(next, outcome.cleared ? false : invalid)
			});
		}
		setValidityData(next);
	}
	const getValidationProps = React.useCallback((externalProps = {}) => mergeProps(getDescriptionProps, state.valid === false ? { "aria-invalid": true } : {}, externalProps), [getDescriptionProps, state.valid]);
	const getInputValidationProps = React.useCallback((externalProps = {}) => mergeProps({ onChange(event) {
		if (event.nativeEvent.defaultPrevented) return;
		clearErrors(name);
		if (!shouldValidateOnChange()) {
			commit(event.currentTarget.value, true);
			return;
		}
		const element = event.currentTarget;
		if (element.value === "") {
			commit(element.value);
			return;
		}
		clearTimer();
		if (validationDebounceTime) timeout.current = setTimeout(() => void commit(element.value), validationDebounceTime);
		else commit(element.value);
	} }, getValidationProps(externalProps)), [
		getValidationProps,
		clearErrors,
		name,
		clearTimer,
		commit,
		validationDebounceTime,
		shouldValidateOnChange
	]);
	return React.useMemo(() => ({
		getValidationProps,
		getInputValidationProps,
		inputRef,
		commit
	}), [
		getValidationProps,
		getInputValidationProps,
		commit
	]);
}
//#endregion
export { useFieldValidation };
