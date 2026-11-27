//#region src/react/checkedAttributes.ts
/** The attribute for a two-state control. */
function checkedAttributes(checked) {
	return checked ? { "data-checked": "" } : { "data-unchecked": "" };
}
/** A `stateAttributesMapping` for a state with a boolean `checked`: switches and radios. */
const CHECKED_MAPPING = { checked: checkedAttributes };
/** For a checkbox: while `indeterminate` the box writes `data-indeterminate` alone (from the state), no checked or unchecked. */
function checkboxMapping(indeterminate) {
	return { checked: (checked) => indeterminate ? null : checkedAttributes(checked) };
}
//#endregion
export { CHECKED_MAPPING, checkboxMapping, checkedAttributes };
