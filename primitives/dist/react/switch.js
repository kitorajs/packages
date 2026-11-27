"use client";
import { ariaChecked } from "../core/checked.js";
import { DEFAULT_FIELD_STATE } from "../core/field.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { useMergedRefs } from "./useMergedRefs.js";
import { useRenderElement } from "./useRenderElement.js";
import { fieldValidityMapping, useFieldRootContext, useFormContext } from "./field/context.js";
import { useId as useId$1 } from "./useId.js";
import { useLabelableContext, useLabelableId } from "./field/labelable.js";
import { useRegisterFieldControl } from "./field/register-control.js";
import { createChangeEventDetails } from "./eventDetails.js";
import { CHECKED_MAPPING } from "./checkedAttributes.js";
import { useButton } from "./useButton.js";
import { useAriaLabelledBy } from "./useAriaLabelledBy.js";
import { useControlled } from "./useControlled.js";
import { visuallyHidden, visuallyHiddenInput } from "./visuallyHidden.js";
import { useValueChanged } from "./useValueChanged.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/switch.tsx
const SWITCH_MAPPING = {
	...CHECKED_MAPPING,
	...fieldValidityMapping
};
const SwitchContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") SwitchContext.displayName = "SwitchContext";
/** Represents the switch itself. Renders a `<span>` and a hidden `<input>` beside it. */
function SwitchRoot(props) {
	const { checked: checkedProp, defaultChecked, "aria-labelledby": ariaLabelledByProp, form, id: idProp, inputRef: externalInputRef, name: nameProp, nativeButton = false, onCheckedChange, readOnly = false, required = false, disabled: disabledProp = false, render, uncheckedValue, value, className, style, ref, ...elementProps } = props;
	const { clearErrors } = useFormContext();
	const { state: fieldState, setTouched, setDirty, validityData, setFilled, setFocused, shouldValidateOnChange, validationMode, disabled: fieldDisabled, name: fieldName, validation } = useFieldRootContext();
	const { labelId } = useLabelableContext();
	const disabled = fieldDisabled || disabledProp;
	const name = fieldName ?? nameProp;
	const [checked, setChecked] = useControlled({
		controlled: checkedProp,
		default: Boolean(defaultChecked),
		name: "Switch",
		state: "checked"
	});
	const generatedId = useId$1();
	const inputRef = React.useRef(null);
	const handleInputRef = useMergedRefs(inputRef, externalInputRef, validation.inputRef);
	const switchRef = React.useRef(null);
	const controlId = useLabelableId({
		id: idProp,
		implicit: false,
		controlRef: switchRef
	}) ?? void 0;
	const hiddenInputId = nativeButton ? void 0 : controlId;
	const ariaLabelledBy = useAriaLabelledBy(ariaLabelledByProp ?? labelId, inputRef, !nativeButton, hiddenInputId);
	useRegisterFieldControl(switchRef, {
		id: generatedId,
		value: checked
	});
	useIsoLayoutEffect(() => {
		if (inputRef.current) setFilled(inputRef.current.checked);
	}, [inputRef, setFilled]);
	useValueChanged(checked, () => {
		clearErrors(name);
		setDirty(checked !== validityData.initialValue);
		setFilled(checked);
		if (shouldValidateOnChange()) validation.commit(checked);
		else validation.commit(checked, true);
	});
	const state = {
		...fieldState,
		checked,
		disabled,
		readOnly,
		required
	};
	const ours = {
		id: nativeButton ? controlId : generatedId,
		role: "switch",
		"aria-checked": ariaChecked(checked),
		"aria-readonly": readOnly || void 0,
		"aria-required": required || void 0,
		"aria-labelledby": ariaLabelledBy,
		onFocus() {
			if (!disabled) setFocused(true);
		},
		onBlur() {
			const element = inputRef.current;
			if (!element || disabled) return;
			setTouched(true);
			setFocused(false);
			if (validationMode === "onBlur") validation.commit(element.checked);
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
			switchRef,
			buttonRef
		],
		state,
		stateAttributesMapping: SWITCH_MAPPING,
		props: [
			ours,
			validation.getValidationProps,
			elementProps,
			((external) => getButtonProps(external))
		]
	});
	const onInputChange = (event) => {
		if (event.nativeEvent.defaultPrevented) return;
		if (readOnly) {
			event.preventDefault();
			return;
		}
		const next = event.currentTarget.checked;
		const details = createChangeEventDetails("none", event.nativeEvent, switchRef.current ?? void 0);
		onCheckedChange?.(next, details);
		if (details.isCanceled) return;
		setChecked(next);
	};
	return /* @__PURE__ */ jsxs(SwitchContext.Provider, {
		value: state,
		children: [
			element,
			!checked && name && uncheckedValue !== void 0 ? /* @__PURE__ */ jsx("input", {
				type: "hidden",
				form,
				name,
				value: uncheckedValue
			}) : null,
			/* @__PURE__ */ jsx("input", {
				ref: handleInputRef,
				type: "checkbox",
				id: hiddenInputId,
				name,
				form,
				value,
				checked,
				disabled,
				required,
				tabIndex: -1,
				"aria-hidden": true,
				style: name ? visuallyHiddenInput : visuallyHidden,
				...validation.getValidationProps(),
				onChange: onInputChange,
				onFocus: () => switchRef.current?.focus(),
				suppressHydrationWarning: true
			})
		]
	});
}
/** The movable part of the switch that indicates whether the switch is on or off. Renders a `<span>`. */
function SwitchThumb(props) {
	const { render, className, style, ref, ...elementProps } = props;
	const state = React.useContext(SwitchContext) ?? {
		...DEFAULT_FIELD_STATE,
		checked: false,
		readOnly: false,
		required: false
	};
	return useRenderElement("span", {
		render,
		className,
		style
	}, {
		ref,
		state,
		stateAttributesMapping: SWITCH_MAPPING,
		props: elementProps
	});
}
//#endregion
export { SwitchRoot, SwitchThumb };
