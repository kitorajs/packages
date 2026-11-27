"use client";
import { sanitizeOtp } from "../core/otp.js";
import { useCallback, useEffect, useRef } from "react";
import { createChangeEventDetails, getOTPFieldInputProps, otpAutoFocusIndex, otpGroups, otpModelOptions, useOTPFieldModel, useOTPFieldRootContext } from "@kitora/primitives/react";
//#region src/react/use-otp.ts
/** One stable ref callback per slot that registers the slot's element with the model (a ref that changed every render would re-register every time). */
function useSlotRefs(model) {
	const { register } = model.registry;
	const refs = useRef(/* @__PURE__ */ new Map());
	const unregister = useRef(/* @__PURE__ */ new Map());
	return useCallback((index) => {
		let ref = refs.current.get(index);
		if (!ref) {
			ref = (el) => {
				unregister.current.get(index)?.();
				unregister.current.delete(index);
				if (el) unregister.current.set(index, register(el, void 0));
			};
			refs.current.set(index, ref);
		}
		return ref;
	}, [register]);
}
/** The prop-getter shape of a one-time-code field's model; `slotRef(index)` is the stable ref that registers a slot. */
function otpInputApi(model, slotRef, { label = "One-time code" } = {}) {
	const { value, length } = model;
	const complete = value.length === length;
	const caretIndex = Math.min(value.length, length - 1);
	const slots = Array.from({ length }, (_, index) => ({
		index,
		char: value[index] ?? "",
		filled: index < value.length,
		caret: index === caretIndex && !complete
	}));
	const setValue = (next) => {
		model.setValue(sanitizeOtp(next, length, model.validationType === "none" ? "alphanumeric" : "numeric"), createChangeEventDetails("input-change"));
	};
	return {
		value,
		length,
		complete,
		slots,
		setValue,
		clear: () => {
			model.setValue("", createChangeEventDetails("input-clear"));
			model.focusInput(0);
		},
		focus: (index) => model.focusInput(index ?? caretIndex),
		getRootProps: () => ({
			role: "group",
			"aria-label": label,
			...complete ? { "data-complete": "" } : {},
			...model.invalid ? { "data-invalid": "" } : {},
			...model.disabled ? { "data-disabled": "" } : {}
		}),
		getSlotProps: (index) => {
			const slot = slots[index];
			const props = getOTPFieldInputProps(model, index, { ariaLabel: `${label}, character ${index + 1} of ${length}` });
			return {
				...props,
				ref: slotRef(index),
				id: props.id,
				inputMode: props.inputMode === "numeric" ? "numeric" : props.inputMode === void 0 ? void 0 : "text",
				autoComplete: props.autoComplete,
				disabled: props.disabled || void 0,
				"aria-label": props["aria-label"] ?? `${label}, character ${index + 1} of ${length}`,
				"aria-invalid": props["aria-invalid"],
				...slot?.filled ? { "data-filled": "" } : {},
				...slot?.caret ? { "data-caret": "" } : {}
			};
		}
	};
}
/** The one-time-code input's state and prop getters (see file header). */
function useOtpInput(options = {}) {
	const model = useOTPFieldModel(otpModelOptions(options));
	const slotRef = useSlotRefs(model);
	const initialFocus = useRef(Math.min(model.value.length, model.length - 1));
	useEffect(() => {
		if (options.autoFocus) model.focusInput(initialFocus.current);
	}, [options.autoFocus, model]);
	return otpInputApi(model, slotRef, options);
}
/** The api of the enclosing `OTPFieldPreview.Root` in this kit's shape (for a part that is not one of the primitives' own). */
function useOtpContextApi(label) {
	const model = useOTPFieldRootContext();
	return otpInputApi(model, useSlotRefs(model), { label });
}
//#endregion
export { otpAutoFocusIndex, otpGroups, otpInputApi, otpModelOptions, useOtpContextApi, useOtpInput };
