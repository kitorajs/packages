"use client";
import { DEFAULT_FIELD_STATE, DEFAULT_VALIDITY_STATE, fieldValidityAttributes } from "../../core/field.js";
import * as React from "react";
//#region src/react/field/context.ts
/** A function that does nothing; contexts compare against it to tell "no provider" from "a provider". */
const NOOP = () => {};
/** `data-valid` / `data-invalid` from the state's `valid`; spread into a part's `stateAttributesMapping`. */
const fieldValidityMapping = { valid: fieldValidityAttributes };
const identity = (props = {}) => props;
const DEFAULT_FIELD_ROOT_CONTEXT = {
	invalid: void 0,
	name: void 0,
	validityData: {
		state: DEFAULT_VALIDITY_STATE,
		errors: [],
		error: "",
		value: "",
		initialValue: null
	},
	setValidityData: NOOP,
	disabled: void 0,
	touched: DEFAULT_FIELD_STATE.touched,
	setTouched: NOOP,
	dirty: DEFAULT_FIELD_STATE.dirty,
	setDirty: NOOP,
	filled: DEFAULT_FIELD_STATE.filled,
	setFilled: NOOP,
	focused: DEFAULT_FIELD_STATE.focused,
	setFocused: NOOP,
	validate: () => null,
	validationMode: "onSubmit",
	validationDebounceTime: 0,
	shouldValidateOnChange: () => false,
	state: DEFAULT_FIELD_STATE,
	markedDirtyRef: { current: false },
	registerFieldControl: NOOP,
	focusControl: NOOP,
	validation: {
		getValidationProps: identity,
		getInputValidationProps: identity,
		inputRef: { current: null },
		commit: () => {}
	}
};
const FieldRootContext = /* @__PURE__ */ React.createContext(DEFAULT_FIELD_ROOT_CONTEXT);
if (process.env.NODE_ENV !== "production") FieldRootContext.displayName = "FieldRootContext";
/** The enclosing Field's context; with `optional = false` it throws outside a `Field.Root`. */
function useFieldRootContext(optional = true) {
	const context = React.useContext(FieldRootContext);
	if (context.setValidityData === NOOP && !optional) throw new Error("kitora: FieldRootContext is missing. Field parts must be placed within <Field.Root>.");
	return context;
}
/** Whether `context` came from a `Field.Root` (the stand-in a control outside any Field reads has setters that do nothing). */
function isInsideField(context) {
	return context.setValidityData !== NOOP;
}
const DEFAULT_FORM_CONTEXT = {
	formRef: { current: { fields: /* @__PURE__ */ new Map() } },
	errors: {},
	clearErrors: NOOP,
	validationMode: "onSubmit",
	submitAttemptedRef: { current: false },
	isolated: true
};
const FormContext = /* @__PURE__ */ React.createContext(DEFAULT_FORM_CONTEXT);
if (process.env.NODE_ENV !== "production") FormContext.displayName = "FormContext";
/** The enclosing Form's context (a stand-in whose setters do nothing outside one). */
function useFormContext() {
	return React.useContext(FormContext);
}
const FieldsetRootContext = /* @__PURE__ */ React.createContext({
	legendId: void 0,
	setLegendId: NOOP,
	disabled: void 0
});
if (process.env.NODE_ENV !== "production") FieldsetRootContext.displayName = "FieldsetRootContext";
/** The enclosing Fieldset's context (a stand-in outside one). */
function useFieldsetRootContext() {
	return React.useContext(FieldsetRootContext);
}
//#endregion
export { DEFAULT_FIELD_ROOT_CONTEXT, DEFAULT_FORM_CONTEXT, FieldRootContext, FieldsetRootContext, FormContext, NOOP, fieldValidityMapping, isInsideField, useFieldRootContext, useFieldsetRootContext, useFormContext };
