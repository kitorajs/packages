"use client";
import { combineValidity } from "../../core/field.js";
import { useIsoLayoutEffect } from "../useIsoLayoutEffect.js";
import { useStableCallback } from "../useStableCallback.js";
import { useFieldRootContext, useFormContext } from "./context.js";
import * as React from "react";
import { flushSync } from "react-dom";
//#region src/react/field/register-control.ts
/** The Field root's side: keeps the active control's registration and mirrors it into the form's field map. */
function useFieldControlRegistration(params) {
	const { commit, invalid, markedDirtyRef, name, setValidityData, validityData } = params;
	const { formRef } = useFormContext();
	const activeSourceRef = React.useRef(null);
	const registrationRef = React.useRef(null);
	const fallbackControlRef = React.useRef(null);
	const syncedSourceRef = React.useRef(null);
	const getValue = useStableCallback(() => {
		const registration = registrationRef.current;
		if (!registration) return void 0;
		return registration.getValue ? registration.getValue() : registration.value;
	});
	const validate = useStableCallback((sync = true) => {
		const registration = registrationRef.current;
		if (!registration) return;
		let nextValue = registration.value;
		if (nextValue === void 0) nextValue = getValue();
		markedDirtyRef.current = true;
		if (!sync) commit(nextValue);
		else flushSync(() => void commit(nextValue));
	});
	function writeRegistration() {
		const registration = registrationRef.current;
		if (!registration || !registration.id) return;
		formRef.current.fields.set(registration.id, {
			getValue,
			name,
			controlRef: registration.controlRef ?? fallbackControlRef,
			validityData: combineValidity(validityData, invalid),
			validate
		});
	}
	function deleteRegistration(id = registrationRef.current?.id) {
		if (id) formRef.current.fields.delete(id);
	}
	function syncInitialValue(source) {
		const registration = registrationRef.current;
		if (!registration || syncedSourceRef.current === source) return;
		syncedSourceRef.current = source;
		let initialValue = registration.value;
		if (initialValue === void 0) initialValue = getValue();
		const start = initialValue ?? null;
		if (validityData.initialValue === null && start !== null) setValidityData((previous) => ({
			...previous,
			initialValue: start
		}));
	}
	useIsoLayoutEffect(() => {
		const registration = registrationRef.current;
		if (!registration || !registration.id) return;
		formRef.current.fields.set(registration.id, {
			getValue,
			name,
			controlRef: registration.controlRef ?? fallbackControlRef,
			validityData: combineValidity(validityData, invalid),
			validate
		});
	}, [
		formRef,
		getValue,
		invalid,
		name,
		validate,
		validityData
	]);
	useIsoLayoutEffect(() => {
		const fields = formRef.current.fields;
		return () => {
			const id = registrationRef.current?.id;
			if (id) fields.delete(id);
		};
	}, [formRef]);
	return {
		registerFieldControl: useStableCallback((source, registration) => {
			if (!registration) {
				if (activeSourceRef.current === source) {
					activeSourceRef.current = null;
					deleteRegistration();
					registrationRef.current = null;
				}
				return;
			}
			const previousId = registrationRef.current?.id;
			activeSourceRef.current = source;
			registrationRef.current = registration;
			if (previousId && previousId !== registration.id) deleteRegistration(previousId);
			syncInitialValue(source);
			writeRegistration();
		}),
		validateCurrent: useStableCallback(() => validate(false)),
		focusControl: useStableCallback(() => {
			registrationRef.current?.controlRef.current?.focus();
		})
	};
}
/** A control's side: register it with the enclosing Field while mounted (and `enabled`). */
function useRegisterFieldControl(controlRef, params) {
	const { enabled = true, getValue, id, value } = params;
	const { registerFieldControl } = useFieldRootContext();
	const sourceRef = React.useRef(null);
	if (sourceRef.current === null) sourceRef.current = Symbol("field-control");
	useIsoLayoutEffect(() => {
		const source = sourceRef.current;
		if (!enabled) return void 0;
		registerFieldControl(source, {
			controlRef,
			getValue,
			id,
			value
		});
		return () => registerFieldControl(source, void 0);
	}, [
		controlRef,
		enabled,
		getValue,
		id,
		registerFieldControl,
		value
	]);
}
//#endregion
export { useFieldControlRegistration, useRegisterFieldControl };
