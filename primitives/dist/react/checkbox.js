"use client";
import { ariaChecked, nextChecked } from "../core/checked.js";
import { DEFAULT_FIELD_STATE } from "../core/field.js";
import { parentChildId } from "../core/checkbox-group.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { useMergedRefs } from "./useMergedRefs.js";
import { useRenderElement } from "./useRenderElement.js";
import { useStableCallback } from "./useStableCallback.js";
import { useCheckboxGroupContext } from "./checkbox-group-context.js";
import { NOOP, fieldValidityMapping, useFieldRootContext, useFormContext } from "./field/context.js";
import { useId as useId$1 } from "./useId.js";
import { useLabelableContext } from "./field/labelable.js";
import { useFieldItemContext } from "./field/item.js";
import { useRegisterFieldControl } from "./field/register-control.js";
import { createChangeEventDetails } from "./eventDetails.js";
import { checkboxMapping } from "./checkedAttributes.js";
import { useButton } from "./useButton.js";
import { useAriaLabelledBy } from "./useAriaLabelledBy.js";
import { useControlled } from "./useControlled.js";
import { visuallyHidden, visuallyHiddenInput } from "./visuallyHidden.js";
import { useValueChanged } from "./useValueChanged.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/checkbox.tsx
/** Written on the parent checkbox of a `CheckboxGroup` (the group's own checkbox registration skips it). */
const PARENT_CHECKBOX = "data-parent";
const CheckboxContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") CheckboxContext.displayName = "CheckboxContext";
/** Represents the checkbox itself. Renders a `<span>` and a hidden `<input>` beside it. */
function CheckboxRoot(props) {
	const { checked: checkedProp, defaultChecked = false, "aria-labelledby": ariaLabelledByProp, disabled: disabledProp = false, form, id: idProp, indeterminate = false, inputRef: externalInputRef, name: nameProp, onCheckedChange: onCheckedChangeProp, parent = false, readOnly = false, required = false, render, uncheckedValue, value: valueProp, nativeButton = false, className, style, ref, ...elementProps } = props;
	const { clearErrors } = useFormContext();
	const { disabled: rootDisabled, name: fieldName, setDirty, setFilled, setFocused, setTouched, state: fieldState, validationMode, validityData, shouldValidateOnChange, validation: localValidation } = useFieldRootContext();
	const fieldItemContext = useFieldItemContext();
	const { labelId: scopeLabelId, controlId, registerControlId, getDescriptionProps } = useLabelableContext();
	const groupContext = useCheckboxGroupContext();
	const labelId = groupContext && !fieldItemContext.inItem ? void 0 : scopeLabelId;
	const parentContext = groupContext?.parent;
	const isGroupedWithParent = parentContext !== void 0 && groupContext?.allValues !== void 0;
	const disabled = rootDisabled || fieldItemContext.disabled || groupContext?.disabled || disabledProp;
	const name = fieldName ?? nameProp;
	const value = valueProp ?? name;
	const generatedId = useId$1();
	const generatedInputId = useId$1();
	const parentId = useId$1();
	const ownsControlId = !groupContext || fieldItemContext.inItem;
	let inputId = ownsControlId && !isGroupedWithParent ? controlId ?? generatedInputId : generatedInputId;
	if (isGroupedWithParent && parentContext && parent) inputId = parentId;
	else if (idProp) inputId = idProp;
	const childRootId = isGroupedWithParent && parentContext && !parent && value ? parentChildId(parentContext.id, value) : void 0;
	if (childRootId && nativeButton) inputId = childRootId;
	let groupProps = {};
	if (isGroupedWithParent && parentContext) {
		if (parent) groupProps = parentContext.getParentProps();
		else if (value) groupProps = parentContext.getChildProps(value);
	}
	const onCheckedChange = useStableCallback(onCheckedChangeProp);
	const { checked: groupChecked = checkedProp, indeterminate: groupIndeterminate = indeterminate, onCheckedChange: groupOnChange, ...otherGroupProps } = groupProps;
	const groupValue = groupContext?.value;
	const setGroupValue = groupContext?.setValue;
	const defaultGroupValue = groupContext?.defaultValue;
	const controlRef = React.useRef(null);
	const sourceRef = React.useRef(null);
	if (sourceRef.current === null) sourceRef.current = Symbol("checkbox-control");
	const hasRegisteredRef = React.useRef(false);
	const validation = groupContext?.validation ?? localValidation;
	const [checked, setChecked] = useControlled({
		controlled: value && groupValue && !parent ? groupValue.includes(value) : groupChecked,
		default: value && defaultGroupValue && !parent ? defaultGroupValue.includes(value) : defaultChecked,
		name: "Checkbox",
		state: "checked"
	});
	useIsoLayoutEffect(() => {
		if (!registerControlId || registerControlId === NOOP || !(ownsControlId || isGroupedWithParent)) return void 0;
		hasRegisteredRef.current = true;
		registerControlId(sourceRef.current, inputId);
	}, [
		inputId,
		groupContext,
		registerControlId,
		parent,
		ownsControlId,
		isGroupedWithParent
	]);
	React.useEffect(() => {
		const source = sourceRef.current;
		return () => {
			if (!hasRegisteredRef.current || registerControlId === NOOP) return;
			hasRegisteredRef.current = false;
			registerControlId(source, void 0);
		};
	}, [registerControlId]);
	useRegisterFieldControl(controlRef, {
		enabled: !groupContext,
		id: generatedId,
		value: checked
	});
	const inputRef = React.useRef(null);
	const handleInputRef = useMergedRefs(inputRef, externalInputRef, validation.inputRef);
	const ariaLabelledBy = useAriaLabelledBy(ariaLabelledByProp ?? labelId, inputRef, !nativeButton, inputId);
	useIsoLayoutEffect(() => {
		if (inputRef.current) {
			inputRef.current.indeterminate = groupIndeterminate;
			if (checked) setFilled(true);
		}
	}, [
		checked,
		groupIndeterminate,
		setFilled
	]);
	useValueChanged(checked, () => {
		if (groupContext && !parent) return;
		clearErrors(name);
		setFilled(checked);
		setDirty(checked !== validityData.initialValue);
		if (shouldValidateOnChange()) validation.commit(checked);
		else validation.commit(checked, true);
	});
	React.useEffect(() => {
		if (!parentContext || !value) return void 0;
		const disabledStates = parentContext.disabledStatesRef.current;
		disabledStates.set(value, disabled);
		return () => {
			disabledStates.delete(value);
		};
	}, [
		parentContext,
		disabled,
		value
	]);
	const computedChecked = isGroupedWithParent ? Boolean(groupChecked) : checked;
	const computedIndeterminate = isGroupedWithParent ? groupIndeterminate || indeterminate : indeterminate;
	const state = {
		...fieldState,
		checked: computedChecked,
		disabled,
		readOnly,
		required,
		indeterminate: computedIndeterminate
	};
	const ours = {
		id: nativeButton ? inputId : childRootId ?? generatedId,
		role: "checkbox",
		"aria-checked": ariaChecked(computedChecked, groupIndeterminate),
		"aria-readonly": readOnly || void 0,
		"aria-required": required || void 0,
		"aria-labelledby": ariaLabelledBy,
		[PARENT_CHECKBOX]: parent ? "" : void 0,
		onFocus() {
			setFocused(true);
		},
		onBlur() {
			const inputEl = inputRef.current;
			if (!inputEl) return;
			setTouched(true);
			setFocused(false);
			if (validationMode === "onBlur") validation.commit(groupContext ? groupValue : inputEl.checked);
		},
		onClick(event) {
			if (readOnly || disabled) return;
			event.preventDefault();
			inputRef.current?.dispatchEvent(new MouseEvent("click", {
				bubbles: true,
				cancelable: true,
				shiftKey: event.shiftKey,
				ctrlKey: event.ctrlKey,
				altKey: event.altKey,
				metaKey: event.metaKey
			}));
		}
	};
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		native: nativeButton
	});
	const element = useRenderElement("span", {
		render,
		className,
		style
	}, {
		ref: [
			ref,
			controlRef,
			buttonRef,
			groupContext?.registerControlRef
		],
		state,
		stateAttributesMapping: {
			...checkboxMapping(state.indeterminate),
			...fieldValidityMapping
		},
		props: [
			ours,
			getDescriptionProps,
			validation.getValidationProps,
			elementProps,
			otherGroupProps,
			((external) => getButtonProps(external))
		]
	});
	const onInputChange = (event) => {
		if (event.nativeEvent.defaultPrevented) return;
		if (readOnly) {
			event.preventDefault();
			return;
		}
		const next = nextChecked(checked, indeterminate);
		const details = createChangeEventDetails("none", event.nativeEvent, controlRef.current ?? void 0);
		groupOnChange?.(next, details);
		onCheckedChange?.(next, details);
		if (details.isCanceled) return;
		setChecked(next);
		if (value && groupValue && setGroupValue && !parent && !isGroupedWithParent) setGroupValue(next ? [...groupValue, value] : groupValue.filter((item) => item !== value), details);
	};
	return /* @__PURE__ */ jsxs(CheckboxContext.Provider, {
		value: state,
		children: [
			element,
			!checked && !groupContext && name && !parent && uncheckedValue !== void 0 ? /* @__PURE__ */ jsx("input", {
				type: "hidden",
				form,
				name,
				value: uncheckedValue
			}) : null,
			/* @__PURE__ */ jsx("input", {
				ref: handleInputRef,
				type: "checkbox",
				id: nativeButton ? void 0 : inputId,
				name: parent ? void 0 : name,
				form,
				value: valueProp !== void 0 ? (groupContext ? checked && valueProp : valueProp) || "" : void 0,
				checked,
				disabled,
				required,
				tabIndex: -1,
				"aria-hidden": true,
				style: name ? visuallyHiddenInput : visuallyHidden,
				...validation.getValidationProps(),
				onChange: onInputChange,
				onFocus: () => controlRef.current?.focus(),
				suppressHydrationWarning: true
			})
		]
	});
}
/** Indicates whether the checkbox is ticked. Renders a `<span>` while checked or indeterminate. */
function CheckboxIndicator(props) {
	const { render, className, style, keepMounted = false, ref, ...elementProps } = props;
	const state = React.useContext(CheckboxContext) ?? {
		...DEFAULT_FIELD_STATE,
		checked: false,
		readOnly: false,
		required: false,
		indeterminate: false
	};
	const element = useRenderElement("span", {
		render,
		className,
		style
	}, {
		ref,
		state,
		stateAttributesMapping: {
			...checkboxMapping(state.indeterminate),
			...fieldValidityMapping
		},
		props: elementProps
	});
	return keepMounted || state.checked || state.indeterminate ? element : null;
}
//#endregion
export { CheckboxIndicator, CheckboxRoot, PARENT_CHECKBOX };
