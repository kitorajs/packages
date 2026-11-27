import { sanitizeOtp } from "../../core/otp.js";
//#region src/react/otp-field/presets.ts
/** Letters and digits, upper-cased (what Kitora's `alphanumeric` charset has always meant). */
const upperAlphanumericOtp = (text) => text.replace(/[^0-9A-Za-z]/g, "").toUpperCase();
/** The model parameters for {@link OTPFieldOptions}: `numeric`, or `alphanumeric` upper-cased, and `onComplete` as the completion callback. */
function otpModelOptions({ length = 6, value, defaultValue, onValueChange, onComplete, charset = "numeric", disabled, invalid, autoComplete = "one-time-code" }) {
	const alphanumeric = charset === "alphanumeric";
	return {
		length,
		value: value === void 0 ? void 0 : sanitizeOtp(value, length, charset),
		defaultValue: defaultValue === void 0 ? void 0 : sanitizeOtp(defaultValue, length, charset),
		onValueChange: onValueChange && ((next) => onValueChange(next)),
		onValueComplete: onComplete && ((next) => onComplete(next)),
		validationType: alphanumeric ? "none" : "numeric",
		sanitizeValue: alphanumeric ? upperAlphanumericOtp : void 0,
		inputMode: alphanumeric ? "text" : "numeric",
		disabled,
		invalid,
		autoComplete
	};
}
/** The slot that takes the focus on mount when `autoFocus` is set: the first empty one (-1 without `autoFocus`). */
function otpAutoFocusIndex(options) {
	const length = options.length ?? 6;
	if (!options.autoFocus) return -1;
	return Math.min(sanitizeOtp(options.value ?? options.defaultValue ?? "", length, options.charset).length, length - 1);
}
/** The slot indexes of each group between separators: `groupSize` slots per group (default half of an even `length` above 4, else one group; `null` for one group). */
function otpGroups(length, groupSize) {
	const step = groupSize === void 0 ? length % 2 === 0 && length > 4 ? length / 2 : null : groupSize;
	const size = step && step > 0 ? step : length;
	const groups = [];
	for (let i = 0; i < length; i += size) groups.push(Array.from({ length: Math.min(size, length - i) }, (_, k) => i + k));
	return groups;
}
//#endregion
export { otpAutoFocusIndex, otpGroups, otpModelOptions, upperAlphanumericOtp };
