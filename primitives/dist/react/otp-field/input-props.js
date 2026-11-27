import { normalizeOtpValue, removeOtpCharacter, replaceOtpValue, stripOtpWhitespace } from "../../core/otp.js";
import { createChangeEventDetails, createGenericEventDetails } from "../eventDetails.js";
import "react";
//#region src/react/otp-field/input-props.ts
/**
* The props of one slot's `<input>` (Base UI 1.4.1's `OTPFieldPreview.Input`) as a plain function of the model and the slot's
* place, so the part and a kit's headless hook (`useOtpInput`) read the same behaviour: the value, the `type`, `inputMode`,
* `autoComplete`, `maxLength`, the roving `tabIndex`, `aria-invalid`, and the change, key, paste, focus, blur and mouse handlers.
* `ariaLabel` and `ariaLabelledBy` are the names the slot should carry: the first slot of a labelled field defers to the label.
*/
function getOTPFieldInputProps(model, index, names = {}) {
	const { activeIndex, autoComplete, disabled, form, focusInput, queueFocusInput, getInputId, handleInputBlur, handleInputFocus, inputMode, inputAriaLabelledBy, invalid, length, mask, pattern, reportValueInvalid, readOnly, required, sanitizeValue, setValue, validationType, value } = model;
	const slotValue = value[index] ?? "";
	const inheritedLabel = names.ariaLabelledBy ?? inputAriaLabelledBy;
	const ariaLabel = index === 0 && inheritedLabel != null ? void 0 : names.ariaLabel;
	return {
		id: getInputId(index),
		value: slotValue,
		type: mask ? "password" : "text",
		inputMode,
		autoComplete: index === 0 ? autoComplete : "off",
		autoCorrect: "off",
		spellCheck: false,
		enterKeyHint: index === length - 1 ? "done" : "next",
		maxLength: index === 0 ? length : 1,
		tabIndex: activeIndex === index ? 0 : -1,
		disabled,
		form,
		pattern,
		readOnly,
		required,
		"aria-labelledby": ariaLabel == null ? inheritedLabel : void 0,
		"aria-invalid": invalid || void 0,
		"aria-label": ariaLabel,
		onMouseDown(event) {
			if (event.defaultPrevented || disabled) return;
			event.preventDefault();
			focusInput(index);
		},
		onFocus(event) {
			if (event.defaultPrevented || disabled) return;
			handleInputFocus(index, event);
		},
		onBlur(event) {
			if (event.defaultPrevented) return;
			handleInputBlur(event);
		},
		onChange(event) {
			if (event.defaultPrevented || disabled || readOnly) return;
			const raw = event.currentTarget.value;
			const next = normalizeOtpValue(raw, length, validationType, sanitizeValue);
			if (stripOtpWhitespace(raw).length > next.length) reportValueInvalid(raw, createGenericEventDetails("input-change", event.nativeEvent));
			if (next === "") {
				if (raw === "") setValue(removeOtpCharacter(value, index), createChangeEventDetails("input-clear", event.nativeEvent));
				else if (slotValue !== "") {
					event.currentTarget.value = slotValue;
					event.currentTarget.select();
				}
				return;
			}
			const committed = setValue(replaceOtpValue(value, index, next, length, validationType, sanitizeValue), createChangeEventDetails("input-change", event.nativeEvent));
			if (committed != null) queueFocusInput(Math.min(index + next.length, length - 1), committed);
		},
		onKeyDown(event) {
			if (event.defaultPrevented || disabled) return;
			const stop = () => {
				event.preventDefault();
				event.stopPropagation();
			};
			if (event.key === "ArrowLeft") {
				stop();
				focusInput(Math.max(0, index - 1));
				return;
			}
			if (event.key === "ArrowRight") {
				stop();
				focusInput(Math.min(length - 1, index + 1));
				return;
			}
			if (event.key === "Home") {
				stop();
				focusInput(0);
				return;
			}
			if (event.key === "End") {
				stop();
				focusInput(Math.max(value.length - 1, 0));
				return;
			}
			if (readOnly) return;
			if (event.key === "Delete") {
				stop();
				const committed = setValue(removeOtpCharacter(value, index), createChangeEventDetails("keyboard", event.nativeEvent));
				if (committed != null) queueFocusInput(index, committed);
				return;
			}
			const typed = event.currentTarget.value;
			const fullSelection = event.currentTarget.selectionStart === 0 && event.currentTarget.selectionEnd === typed.length;
			if (event.key.length === 1 && fullSelection && slotValue === event.key) {
				stop();
				focusInput(Math.min(length - 1, index + 1));
				return;
			}
			if (event.key === "Backspace") {
				stop();
				const deleteIndex = slotValue === "" ? Math.max(0, index - 1) : index;
				const committed = setValue(removeOtpCharacter(value, deleteIndex), createChangeEventDetails("keyboard", event.nativeEvent));
				if (committed != null) queueFocusInput(Math.max(0, index - 1), committed);
			}
		},
		onPaste(event) {
			if (event.defaultPrevented || disabled || readOnly) return;
			let raw = "";
			try {
				raw = event.clipboardData?.getData("text/plain") ?? "";
			} catch {
				return;
			}
			event.preventDefault();
			const next = normalizeOtpValue(raw, length, validationType, sanitizeValue);
			if (stripOtpWhitespace(raw).length > next.length) reportValueInvalid(raw, createGenericEventDetails("input-paste", event.nativeEvent));
			if (next === "") return;
			const committed = setValue(replaceOtpValue(value, index, next, length, validationType, sanitizeValue), createChangeEventDetails("input-paste", event.nativeEvent));
			if (committed != null) queueFocusInput(Math.min(index + next.length, length - 1), committed);
		}
	};
}
//#endregion
export { getOTPFieldInputProps };
