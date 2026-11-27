"use client";
import { parentCheckboxState, parentControls, sameItems, toggleChild, toggleParent } from "../core/checkbox-group.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { omitRenderProps, useRenderElement } from "./useRenderElement.js";
import { useStableCallback } from "./useStableCallback.js";
import { CheckboxGroupContext } from "./checkbox-group-context.js";
import { fieldValidityMapping, useFieldRootContext, useFormContext } from "./field/context.js";
import { useId as useId$1 } from "./useId.js";
import { useLabelableContext } from "./field/labelable.js";
import { useRegisterFieldControl } from "./field/register-control.js";
import { useControlled } from "./useControlled.js";
import { useValueChanged } from "./useValueChanged.js";
import "./checkbox.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/checkbox-group.tsx
const EMPTY = [];
/** Provides a shared state to a series of checkboxes. Renders a `<div role="group">`. */
function CheckboxGroup(props) {
	const { allValues, defaultValue: defaultValueProp, disabled: disabledProp = false, id: idProp, onValueChange, value: externalValue, ref, ...rest } = props;
	const elementProps = omitRenderProps(rest);
	const { disabled: fieldDisabled, name: fieldName, state: fieldState, validation, setFilled, setDirty, shouldValidateOnChange, validityData } = useFieldRootContext();
	const { labelId, getDescriptionProps, setGroupControl } = useLabelableContext();
	useIsoLayoutEffect(() => {
		setGroupControl(true);
		return () => setGroupControl(false);
	}, [setGroupControl]);
	const { clearErrors } = useFormContext();
	const disabled = fieldDisabled || disabledProp;
	const defaultValue = React.useMemo(() => externalValue === void 0 ? defaultValueProp ?? [] : void 0, [externalValue, defaultValueProp]);
	const [value, setValueUnwrapped] = useControlled({
		controlled: externalValue,
		default: defaultValue,
		name: "CheckboxGroup",
		state: "value"
	});
	const resolvedValue = value ?? EMPTY;
	const setValue = useStableCallback((next, eventDetails) => {
		onValueChange?.(next, eventDetails);
		if (eventDetails.isCanceled) return;
		setValueUnwrapped(next);
	});
	const parent = useCheckboxGroupParent({
		allValues,
		value: resolvedValue,
		onValueChange: setValue
	});
	const id = useId$1(idProp);
	const controlRef = React.useRef(null);
	const registerControlRef = React.useCallback((element) => {
		if (controlRef.current == null && element != null && !element.hasAttribute("data-parent")) controlRef.current = element;
	}, []);
	useRegisterFieldControl(controlRef, {
		enabled: !!fieldName,
		id,
		value
	});
	useValueChanged(resolvedValue, () => {
		if (fieldName) clearErrors(fieldName);
		const initialValue = Array.isArray(validityData.initialValue) ? validityData.initialValue : EMPTY;
		setFilled(resolvedValue.length > 0);
		setDirty(!sameItems(resolvedValue, initialValue));
		if (shouldValidateOnChange()) validation.commit(resolvedValue);
		else validation.commit(resolvedValue, true);
	});
	const state = {
		...fieldState,
		disabled
	};
	const context = React.useMemo(() => ({
		allValues,
		value: resolvedValue,
		defaultValue,
		setValue,
		parent,
		disabled,
		validation,
		registerControlRef
	}), [
		allValues,
		resolvedValue,
		defaultValue,
		setValue,
		parent,
		disabled,
		validation,
		registerControlRef
	]);
	const element = useRenderElement("div", props, {
		state,
		ref,
		props: [
			{
				id: idProp,
				role: "group",
				"aria-labelledby": labelId
			},
			getDescriptionProps,
			elementProps
		],
		stateAttributesMapping: fieldValidityMapping
	});
	return /* @__PURE__ */ jsx(CheckboxGroupContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") CheckboxGroup.displayName = "CheckboxGroup";
/** The parent checkbox's side of a group: its state, and the props its parent and child checkboxes get. */
function useCheckboxGroupParent({ allValues = EMPTY, value, onValueChange: onValueChangeProp }) {
	const cycleRef = React.useRef({
		picked: value,
		status: "mixed"
	});
	const disabledStatesRef = React.useRef(/* @__PURE__ */ new Map());
	const id = useId$1();
	const { checked, indeterminate } = parentCheckboxState(allValues, value);
	const onValueChange = useStableCallback(onValueChangeProp);
	const getParentProps = React.useCallback(() => ({
		id,
		indeterminate,
		checked,
		"aria-controls": parentControls(id, allValues),
		onCheckedChange(_checked, eventDetails) {
			const result = toggleParent({
				allValues,
				value,
				cycle: cycleRef.current,
				isDisabled: (v) => disabledStatesRef.current.get(v) === true
			});
			cycleRef.current = result.cycle;
			onValueChange(result.value, eventDetails);
		}
	}), [
		allValues,
		checked,
		id,
		indeterminate,
		onValueChange,
		value
	]);
	const getChildProps = React.useCallback((childValue) => ({
		checked: value.includes(childValue),
		onCheckedChange(nextChecked, eventDetails) {
			const result = toggleChild(value, childValue, nextChecked);
			cycleRef.current = result.cycle;
			onValueChange(result.value, eventDetails);
		}
	}), [onValueChange, value]);
	return React.useMemo(() => ({
		id,
		indeterminate,
		getParentProps,
		getChildProps,
		disabledStatesRef
	}), [
		id,
		indeterminate,
		getParentProps,
		getChildProps
	]);
}
//#endregion
export { CheckboxGroup };
