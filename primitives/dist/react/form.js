"use client";
import { blockingFields, clearFormError, collectFormValues, invalidFields } from "../core/field.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "./useRenderElement.js";
import { useStableCallback } from "./useStableCallback.js";
import { FormContext } from "./field/context.js";
import { createGenericEventDetails } from "./eventDetails.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/form.tsx
/** A native form element with consolidated error handling. Renders a `<form>`. */
function Form(componentProps) {
	const { validationMode = "onSubmit", errors: externalErrors, onSubmit, onFormSubmit, actionsRef, ref, ...rest } = componentProps;
	const elementProps = omitRenderProps(rest);
	const formRef = React.useRef({ fields: /* @__PURE__ */ new Map() });
	const submittedRef = React.useRef(false);
	const submitAttemptedRef = React.useRef(false);
	const focusControl = useStableCallback((control) => {
		if (!control) return;
		control.focus();
		if (control.tagName === "INPUT") control.select();
	});
	const [errors, setErrors] = React.useState(externalErrors);
	const previousErrorsRef = React.useRef(externalErrors);
	if (previousErrorsRef.current !== externalErrors) {
		previousErrorsRef.current = externalErrors;
		setErrors(externalErrors);
	}
	useIsoLayoutEffect(() => {
		if (!submittedRef.current) return;
		submittedRef.current = false;
		const first = invalidFields([...formRef.current.fields.values()].map((field) => ({
			field,
			valid: field.validityData.state.valid
		})))[0];
		if (first) focusControl(first.field.controlRef.current);
	}, [errors, focusControl]);
	const handleImperativeValidate = React.useCallback((fieldName) => {
		const fields = [...formRef.current.fields.values()];
		if (fieldName) fields.find((field) => field.name === fieldName)?.validate(false);
		else for (const field of fields) field.validate(false);
	}, []);
	React.useImperativeHandle(actionsRef, () => ({ validate: handleImperativeValidate }), [handleImperativeValidate]);
	const clearErrors = useStableCallback((name) => {
		if (!errors) return;
		const next = clearFormError(errors, name);
		if (next !== errors) setErrors(next);
	});
	const element = useRenderElement("form", componentProps, {
		ref,
		props: [{
			noValidate: true,
			onSubmit(event) {
				submitAttemptedRef.current = true;
				for (const field of formRef.current.fields.values()) field.validate();
				const fields = [...formRef.current.fields.values()];
				const invalid = blockingFields(fields.map((field) => ({
					field,
					valid: field.validityData.state.valid
				})));
				if (invalid.length > 0) {
					event.preventDefault();
					focusControl(invalid[0]?.field.controlRef.current);
					return;
				}
				submittedRef.current = true;
				onSubmit?.(event);
				if (onFormSubmit) {
					event.preventDefault();
					onFormSubmit(collectFormValues(fields), createGenericEventDetails("none", event.nativeEvent));
				}
			}
		}, elementProps]
	});
	const context = React.useMemo(() => ({
		formRef,
		validationMode,
		errors: errors ?? {},
		clearErrors,
		submitAttemptedRef,
		isolated: false
	}), [
		validationMode,
		errors,
		clearErrors
	]);
	return /* @__PURE__ */ jsx(FormContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") Form.displayName = "Form";
//#endregion
export { Form };
