"use client";
import { DEFAULT_VALIDITY_STATE, hasFormError, resolveFieldValid, shouldValidateOnChange } from "../../core/field.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useStableCallback } from "../useStableCallback.js";
import { DEFAULT_FORM_CONTEXT, FieldRootContext, FormContext, fieldValidityMapping, useFieldsetRootContext, useFormContext } from "./context.js";
import { LabelableProvider } from "./labelable.js";
import { useFieldControlRegistration } from "./register-control.js";
import { useFieldValidation } from "./use-field-validation.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/field/root.tsx
function FieldRootInner(componentProps) {
	const { errors, validationMode: formValidationMode, submitAttemptedRef } = useFormContext();
	const { validate: validateProp, validationDebounceTime = 0, validationMode = formValidationMode, name, disabled: disabledProp = false, invalid: invalidProp, dirty: dirtyProp, touched: touchedProp, actionsRef, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const { disabled: disabledFieldset } = useFieldsetRootContext();
	const validate = useStableCallback(validateProp ?? (() => null));
	const disabled = disabledFieldset || disabledProp;
	const [touchedState, setTouchedUnwrapped] = React.useState(false);
	const [dirtyState, setDirtyUnwrapped] = React.useState(false);
	const [filled, setFilled] = React.useState(false);
	const [focused, setFocused] = React.useState(false);
	const dirty = dirtyProp ?? dirtyState;
	const touched = touchedProp ?? touchedState;
	const markedDirtyRef = React.useRef(false);
	const setDirty = useStableCallback((value) => {
		if (dirtyProp !== void 0) return;
		if (value) markedDirtyRef.current = true;
		setDirtyUnwrapped(value);
	});
	const setTouched = useStableCallback((value) => {
		if (touchedProp !== void 0) return;
		setTouchedUnwrapped(value);
	});
	const shouldValidateOnChange$1 = useStableCallback(() => shouldValidateOnChange(validationMode, submitAttemptedRef.current));
	const invalid = invalidProp === true || hasFormError(errors, name);
	const [validityData, setValidityData] = React.useState({
		state: DEFAULT_VALIDITY_STATE,
		error: "",
		errors: [],
		value: null,
		initialValue: null
	});
	const valid = resolveFieldValid(invalid, validityData.state);
	const state = React.useMemo(() => ({
		disabled,
		touched,
		dirty,
		valid,
		filled,
		focused
	}), [
		disabled,
		touched,
		dirty,
		valid,
		filled,
		focused
	]);
	const validation = useFieldValidation({
		setValidityData,
		validate,
		validityData,
		validationDebounceTime,
		invalid,
		markedDirtyRef,
		state,
		name,
		shouldValidateOnChange: shouldValidateOnChange$1
	});
	const { registerFieldControl, validateCurrent, focusControl } = useFieldControlRegistration({
		commit: validation.commit,
		invalid,
		markedDirtyRef,
		name,
		setValidityData,
		validityData
	});
	React.useImperativeHandle(actionsRef, () => ({ validate: validateCurrent }), [validateCurrent]);
	const context = React.useMemo(() => ({
		invalid,
		name,
		validityData,
		setValidityData,
		disabled,
		touched,
		setTouched,
		dirty,
		setDirty,
		filled,
		setFilled,
		focused,
		setFocused,
		validate,
		validationMode,
		validationDebounceTime,
		shouldValidateOnChange: shouldValidateOnChange$1,
		state,
		markedDirtyRef,
		registerFieldControl,
		focusControl,
		validation
	}), [
		invalid,
		name,
		validityData,
		disabled,
		touched,
		setTouched,
		dirty,
		setDirty,
		filled,
		focused,
		validate,
		validationMode,
		validationDebounceTime,
		shouldValidateOnChange$1,
		state,
		registerFieldControl,
		focusControl,
		validation
	]);
	const element = useRenderElement("div", componentProps, {
		ref,
		state,
		props: elementProps,
		stateAttributesMapping: fieldValidityMapping
	});
	return /* @__PURE__ */ jsx(FieldRootContext.Provider, {
		value: context,
		children: element
	});
}
/** A Field outside any Form has no field map to share: it gets one of its own, so what `validate` sees as the form's values is this field alone, never another form-less Field's. */
function IsolatedFormScope(props) {
	const value = React.useMemo(() => ({
		...DEFAULT_FORM_CONTEXT,
		formRef: { current: { fields: /* @__PURE__ */ new Map() } },
		submitAttemptedRef: { current: false }
	}), []);
	return /* @__PURE__ */ jsx(FormContext.Provider, {
		value,
		children: props.children
	});
}
/** Groups all parts of the field. Renders a `<div>`. */
function FieldRoot(props) {
	const form = useFormContext();
	const field = /* @__PURE__ */ jsx(LabelableProvider, { children: /* @__PURE__ */ jsx(FieldRootInner, { ...props }) });
	return form.isolated ? /* @__PURE__ */ jsx(IsolatedFormScope, { children: field }) : field;
}
if (process.env.NODE_ENV !== "production") FieldRoot.displayName = "FieldRoot";
//#endregion
export { FieldRoot };
