import { detectPlatform, matchChord, parseChord, strokeFromEvent } from "@kitora/keyboard";
//#region src/react/keys.ts
/** The `KeyboardEvent.key` of Escape, the one press a handled row keeps from bubbling. */
const ESCAPE_KEY = "Escape";
/**
* Runs the first row of `table` that the press matches and returns true, or
* returns false when none does (and when the event was already handled).
*/
function runKeyTable(event, table) {
	if (event.defaultPrevented) return false;
	const stroke = strokeFromEvent(event.nativeEvent);
	const platform = detectPlatform();
	for (const entry of table) {
		if (entry.when === false) continue;
		if (!matchChord(parseChord(entry.keys), stroke, platform)) continue;
		if (entry.preventDefault !== false) event.preventDefault();
		if (event.key === ESCAPE_KEY) event.stopPropagation();
		entry.run();
		return true;
	}
	return false;
}
/**
* True when a key press comes from a text field inside the element whose table handles it (an inline
* rename input in a tree row): such keys are the field's, and a container's table skips them. A table
* on the field itself (a combobox input) still runs, since there the field is the element.
*/
function fromTextField(event) {
	const target = event.target;
	if (target === event.currentTarget || !(target instanceof Element)) return false;
	return target.matches("input, textarea, select, [contenteditable]:not([contenteditable='false'])");
}
//#endregion
export { fromTextField, runKeyTable };
