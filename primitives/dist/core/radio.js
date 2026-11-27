//#region src/core/radio.ts
/** A radio's checked state: its `value` equals the group's. A radio outside a group is never checked. */
function isRadioChecked(groupValue, value) {
	return groupValue !== null && groupValue !== void 0 && Object.is(groupValue, value);
}
/** What a radio submits: its value as a string (JSON for a non-string value, `""` for `null`). A radio without a value submits the native default, `"on"`. */
function radioFormValue(value) {
	if (value === void 0) return void 0;
	if (value === null) return "";
	if (typeof value === "string") return value;
	try {
		return JSON.stringify(value);
	} catch {
		return String(value);
	}
}
/**
* The group value after the radio at `index` was chosen (by click, Space or an arrow key), or `null` when
* nothing changes: the index is out of range, the radio is disabled, the group is read-only, or it is
* already the checked one (a radio group cannot be unchecked by pressing the checked radio again).
*/
function chooseRadio(values, groupValue, index, options = {}) {
	if (options.disabled === true || options.readOnly === true) return null;
	if (index < 0 || index >= values.length) return null;
	const value = values[index];
	return isRadioChecked(groupValue, value) ? null : value;
}
//#endregion
export { chooseRadio, isRadioChecked, radioFormValue };
