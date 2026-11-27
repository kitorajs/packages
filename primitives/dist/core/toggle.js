//#region src/core/toggle.ts
/** The state a toggle changes to when pressed. */
function nextPressed(pressed) {
	return !pressed;
}
/** True when `item` is one of the group's pressed values. */
function isItemPressed(value, item) {
	return value.includes(item);
}
/**
* The values after `item` was turned on or off (a pressed toggle, an open accordion item).
* - single (`multiple` false): pressing an item on selects only it, pressing the pressed one off clears
*   the group (a group may have nothing selected);
* - `multiple`: pressing on appends the item (keeping press order), pressing off removes just that item.
* Always a new array; values compare with `Object.is` semantics (`includes`).
*/
function toggleValue(current, item, pressed, multiple) {
	if (!multiple) return pressed ? [item] : [];
	if (pressed) return current.includes(item) ? [...current] : [...current, item];
	return current.filter((v) => v !== item);
}
//#endregion
export { isItemPressed, nextPressed, toggleValue };
