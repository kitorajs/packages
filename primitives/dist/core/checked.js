//#region src/core/checked.ts
/** The visible state: `indeterminate` wins over `checked`. */
function checkedState(checked, indeterminate = false) {
	if (indeterminate) return "indeterminate";
	return checked ? "checked" : "unchecked";
}
/** The `aria-checked` value: `"mixed"` while indeterminate (APG tri-state), else `"true"` or `"false"`. */
function ariaChecked(checked, indeterminate = false) {
	if (indeterminate) return "mixed";
	return checked ? "true" : "false";
}
/**
* What activating a control changes `checked` to. A mixed checkbox becomes checked (APG: activating a
* mixed parent checks everything); otherwise the box flips. The caller decides what happens to
* `indeterminate` afterwards: it is the caller's flag.
*/
function nextChecked(checked, indeterminate = false) {
	return indeterminate ? true : !checked;
}
/**
* The value a form carries for a control: `value` (default `"on"`, the HTML default) while checked, `null`
* (nothing submitted) while not. A checkbox that is only indeterminate and not checked submits nothing,
* like a native one.
*/
function submittedValue(checked, value) {
	return checked ? value ?? "on" : null;
}
//#endregion
export { ariaChecked, checkedState, nextChecked, submittedValue };
