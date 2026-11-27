"use client";
import { isRadioChecked, radioFormValue } from "../core/radio.js";
import { DEFAULT_FIELD_STATE } from "../core/field.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { useMergedRefs } from "./useMergedRefs.js";
import { useRenderElement } from "./useRenderElement.js";
import { fieldValidityMapping, useFieldRootContext } from "./field/context.js";
import { useId as useId$1 } from "./useId.js";
import { useLabelableContext, useLabelableId } from "./field/labelable.js";
import { useFieldItemContext } from "./field/item.js";
import { createChangeEventDetails } from "./eventDetails.js";
import { CHECKED_MAPPING } from "./checkedAttributes.js";
import { useButton } from "./useButton.js";
import { useAriaLabelledBy } from "./useAriaLabelledBy.js";
import { visuallyHidden, visuallyHiddenInput } from "./visuallyHidden.js";
import { useRadioGroupContext } from "./radioGroupContext.js";
import { useRovingItem } from "./rovingGroup.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/radio.tsx
const RADIO_MAPPING = {
	...CHECKED_MAPPING,
	...fieldValidityMapping
};
const identity = (props) => props;
const RadioContext = /* @__PURE__ */ React.createContext(void 0);
if (process.env.NODE_ENV !== "production") RadioContext.displayName = "RadioContext";
/** Represents the radio button itself. Renders a `<span>` and a hidden `<input>` beside it. */
function RadioRoot(props) {
	const { render, disabled: disabledProp = false, readOnly: readOnlyProp = false, required: requiredProp = false, "aria-labelledby": ariaLabelledByProp, value, inputRef: externalInputRef, nativeButton = false, id: idProp, className, style, ref, ...elementProps } = props;
	const group = useRadioGroupContext();
	const { setDirty, validityData, setTouched: setFieldTouched, setFilled, state: fieldState, disabled: fieldDisabled } = useFieldRootContext();
	const fieldItemContext = useFieldItemContext();
	const { labelId: scopeLabelId, getDescriptionProps } = useLabelableContext();
	const labelId = group && !fieldItemContext.inItem ? void 0 : scopeLabelId;
	const disabled = fieldDisabled || fieldItemContext.disabled || disabledProp || (group?.disabled ?? false);
	const readOnly = readOnlyProp || (group?.readOnly ?? false);
	const required = requiredProp || (group?.required ?? false);
	const checked = group ? isRadioChecked(group.checkedValue, value) : false;
	const generatedId = useId$1();
	const inputRef = React.useRef(null);
	const handleInputRef = useMergedRefs(inputRef, externalInputRef, group?.registerInputRef);
	const radioRef = React.useRef(null);
	const ownsControlId = !group || fieldItemContext.inItem;
	const generatedInputId = useId$1();
	const labelableId = useLabelableId({
		id: ownsControlId ? idProp : void 0,
		implicit: false,
		controlRef: radioRef
	}) ?? void 0;
	const inputId = ownsControlId ? labelableId : idProp ?? generatedInputId;
	const ariaLabelledBy = useAriaLabelledBy(ariaLabelledByProp ?? labelId, inputRef, !nativeButton, inputId);
	const item = useRovingItem(group?.roving, {
		disabled,
		checked,
		value
	});
	const registerControlRef = group?.registerControlRef;
	useIsoLayoutEffect(() => {
		if (inputRef.current?.checked) setFilled(true);
	}, [setFilled]);
	useIsoLayoutEffect(() => {
		if (!inputRef.current) return;
		if (disabled && checked) {
			group?.registerInputRef(null);
			return;
		}
		if (radioRef.current) registerControlRef?.(radioRef.current, disabled);
		group?.registerInputRef(inputRef.current);
	}, [
		checked,
		disabled,
		group,
		registerControlRef
	]);
	const state = {
		...fieldState,
		checked,
		disabled,
		readOnly,
		required
	};
	const clickInput = (event) => {
		event.preventDefault();
		inputRef.current?.dispatchEvent(new MouseEvent("click", {
			bubbles: true,
			cancelable: true,
			shiftKey: event.shiftKey,
			ctrlKey: event.ctrlKey,
			altKey: event.altKey,
			metaKey: event.metaKey
		}));
	};
	const ours = {
		id: nativeButton ? inputId : generatedId,
		role: "radio",
		"aria-checked": checked,
		"aria-required": required || void 0,
		"aria-readonly": readOnly || void 0,
		"aria-labelledby": ariaLabelledBy,
		...group ? {
			tabIndex: item.tabIndex,
			onFocus: item.onFocus
		} : {},
		onKeyDown(event) {
			if (event.key === "Enter") {
				event.preventDefault();
				event.preventBaseUIHandler();
			} else if (event.key === " " && group !== void 0 && event.target === event.currentTarget) {
				event.preventDefault();
				event.preventBaseUIHandler();
				if (!disabled && !readOnly) clickInput(event);
			}
		},
		onClick(event) {
			if (event.defaultPrevented || disabled || readOnly) return;
			clickInput(event);
		}
	};
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		native: nativeButton,
		composite: group !== void 0
	});
	const element = useRenderElement("span", {
		render,
		className,
		style
	}, {
		ref: [
			ref,
			radioRef,
			item.ref,
			buttonRef
		],
		state,
		stateAttributesMapping: RADIO_MAPPING,
		props: [
			ours,
			getDescriptionProps,
			group?.validation.getValidationProps ?? identity,
			elementProps,
			((external) => getButtonProps(external))
		]
	});
	const onInputChange = (event) => {
		if (event.nativeEvent.defaultPrevented) return;
		if (disabled || readOnly || value === void 0) return;
		const details = createChangeEventDetails("none", event.nativeEvent, radioRef.current ?? void 0);
		setFieldTouched(true);
		setDirty(value !== validityData.initialValue);
		setFilled(true);
		group?.setCheckedValue(value, details);
	};
	return /* @__PURE__ */ jsxs(RadioContext.Provider, {
		value: state,
		children: [element, /* @__PURE__ */ jsx("input", {
			ref: handleInputRef,
			type: "radio",
			id: nativeButton ? void 0 : inputId,
			name: group?.name,
			form: group?.form,
			value: radioFormValue(value),
			checked,
			disabled,
			required,
			readOnly,
			tabIndex: -1,
			"aria-hidden": true,
			style: group?.name ? visuallyHiddenInput : visuallyHidden,
			onChange: onInputChange,
			onFocus: () => radioRef.current?.focus(),
			suppressHydrationWarning: true
		})]
	});
}
/** Indicates whether the radio button is selected. Renders a `<span>` while checked. */
function RadioIndicator(props) {
	const { render, className, style, keepMounted = false, ref, ...elementProps } = props;
	const state = React.useContext(RadioContext) ?? {
		...DEFAULT_FIELD_STATE,
		checked: false,
		readOnly: false,
		required: false
	};
	const element = useRenderElement("span", {
		render,
		className,
		style
	}, {
		ref,
		state,
		stateAttributesMapping: RADIO_MAPPING,
		props: elementProps
	});
	return keepMounted || state.checked ? element : null;
}
//#endregion
export { RadioIndicator, RadioRoot };
