import { caretAfterTokens, tokensBefore } from "@kitora/primitives/core";
//#region src/dom/card-input.ts
/** Attributes for a card-number input that never persists its value. */
const CARD_NUMBER_ATTRS = {
	autoComplete: "cc-number",
	inputMode: "numeric",
	spellCheck: false,
	autoCorrect: "off",
	autoCapitalize: "off"
};
/** Attributes for a card expiry input: browser autofill as `cc-exp`, a numeric keypad, no spell check. */
const CARD_EXPIRY_ATTRS = {
	autoComplete: "cc-exp",
	inputMode: "numeric",
	spellCheck: false
};
/** Attributes for a card security-code input: browser autofill as `cc-csc`, a numeric keypad, no spell check. */
const CARD_CVC_ATTRS = {
	autoComplete: "cc-csc",
	inputMode: "numeric",
	spellCheck: false
};
/**
* A mask that reads `text` as it is: each digit a slot, every other character a literal. The two helpers below are
* the primitives' mask caret maths (`tokensBefore`, `caretAfterTokens` in `@kitora/primitives/core`) over it, so
* commerce keeps its public names and there is one caret implementation.
*/
function digitMaskOf(text) {
	return text.replace(/\D/g, (char) => `\\${char}`).replace(/\d/g, "9");
}
/** How many digits sit before `position` in `value`. */
function digitsBefore(value, position) {
	return tokensBefore(value, Math.min(position, value.length), digitMaskOf(value));
}
/** The index in `formatted` just after its `count`-th digit. */
function positionAfterDigits(formatted, count) {
	if (count <= 0) return 0;
	const total = digitsBefore(formatted, formatted.length);
	if (count > total) return formatted.length;
	if (count === total) return formatted.search(/\d\D*$/) + 1;
	return caretAfterTokens(formatted, count, digitMaskOf(formatted));
}
/**
* Reformat an input in place with `format` and restore the caret after the
* same digit. Returns the formatted value for the caller's state.
*/
function reformatInput(input, format) {
	const raw = input.value;
	const before = digitsBefore(raw, input.selectionStart ?? raw.length);
	const next = format(raw);
	if (next !== raw) {
		input.value = next;
		const at = positionAfterDigits(next, before);
		if (input.ownerDocument.activeElement === input) input.setSelectionRange(at, at);
	}
	return next;
}
//#endregion
export { CARD_CVC_ATTRS, CARD_EXPIRY_ATTRS, CARD_NUMBER_ATTRS, digitsBefore, positionAfterDigits, reformatInput };
