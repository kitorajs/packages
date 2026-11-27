//#region src/core/otp.ts
const OTP_VALIDATION = {
	numeric: {
		slotPattern: "\\d{1}",
		rootPattern: (length) => `\\d{${length}}`,
		strip: /[^\d]/g,
		inputMode: "numeric"
	},
	alpha: {
		slotPattern: "[a-zA-Z]{1}",
		rootPattern: (length) => `[a-zA-Z]{${length}}`,
		strip: /[^a-zA-Z]/g,
		inputMode: "text"
	},
	alphanumeric: {
		slotPattern: "[a-zA-Z0-9]{1}",
		rootPattern: (length) => `[a-zA-Z0-9]{${length}}`,
		strip: /[^a-zA-Z0-9]/g,
		inputMode: "text"
	}
};
/** The rules of a validation type, or `null` for `none` (the host's `sanitizeValue` decides). */
function otpValidationConfig(type) {
	return type === "none" ? null : OTP_VALIDATION[type];
}
/** The text without any whitespace (people paste codes written "123 456"). */
function stripOtpWhitespace(value) {
	return (value ?? "").replace(/\s/g, "");
}
/**
* User-entered code text as a value: whitespace gone, the validation type's strip (or the host's `sanitizeValue` for
* `none`) applied, then cut to `length` characters (by code point, so a multi-byte character never splits across slots).
*/
function normalizeOtpValue(value, length, type = "numeric", sanitizeValue) {
	let clean = stripOtpWhitespace(value);
	const config = otpValidationConfig(type);
	if (config) clean = clean.replace(config.strip, "");
	else if (sanitizeValue) clean = sanitizeValue(clean);
	return Array.from(clean).slice(0, Math.max(length, 0)).join("");
}
/** Characters written from slot `index` onward over the current value, kept contiguous and at most `length` long. */
function replaceOtpValue(current, index, text, length, type = "numeric", sanitizeValue) {
	const next = normalizeOtpValue(text, length, type, sanitizeValue);
	return normalizeOtpValue(`${current.slice(0, index)}${next}${current.slice(index + next.length)}`, length, type, sanitizeValue);
}
/** The value without the character in slot `index` (unchanged when there is none there). */
function removeOtpCharacter(current, index) {
	if (index < 0 || index >= current.length) return current;
	return `${current.slice(0, index)}${current.slice(index + 1)}`;
}
/** Whether every slot is filled. */
function otpComplete(value, length) {
	return value.length === length;
}
/** The slot a caret rests on: the one the next character goes into (the last once the code is full). */
function otpActiveIndex(value, length) {
	return Math.min(value.length, Math.max(length - 1, 0));
}
/** The characters each charset accepts, one character per match. */
const OTP_PATTERNS = {
	numeric: /[0-9]/,
	alphanumeric: /[0-9A-Za-z]/
};
/** Keeps only accepted characters (upper-cased for alphanumeric), at most `length`. */
function sanitizeOtp(input, length, charset = "numeric") {
	const clean = normalizeOtpValue(input, length, charset);
	return charset === "alphanumeric" ? clean.toUpperCase() : clean;
}
/**
* Text arriving at slot `index` (one typed key, an autofill, or a paste): it
* fills from that slot onward, overwriting, and focus moves past the last
* character written. A value never has holes, so writing past the end appends.
*/
function insertOtp(value, index, text, length, charset = "numeric") {
	const clean = sanitizeOtp(text, length, charset);
	if (clean === "") return {
		value,
		focus: Math.min(index, length - 1)
	};
	const start = Math.min(index, value.length);
	if (clean.length >= length) return {
		value: clean.slice(0, length),
		focus: length - 1
	};
	return {
		value: (value.slice(0, start) + clean + value.slice(start + clean.length)).slice(0, length),
		focus: Math.min(start + clean.length, length - 1)
	};
}
/** Backspace at slot `index`: clears that slot when filled, else the one before it. */
function backspaceOtp(value, index) {
	if (index < value.length) return {
		value: value.slice(0, index) + value.slice(index + 1),
		focus: index
	};
	if (index === 0 || value.length === 0) return {
		value,
		focus: 0
	};
	const at = Math.min(index, value.length) - 1;
	return {
		value: value.slice(0, at) + value.slice(at + 1),
		focus: at
	};
}
//#endregion
export { OTP_PATTERNS, backspaceOtp, insertOtp, normalizeOtpValue, otpActiveIndex, otpComplete, otpValidationConfig, removeOtpCharacter, replaceOtpValue, sanitizeOtp, stripOtpWhitespace };
