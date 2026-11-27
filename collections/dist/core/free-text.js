import { allItems } from "./model.js";
//#region src/core/free-text.ts
/** The value typed `text` stores; see the file header. Disabled items still match: the text names them, picking is not involved. */
function freeTextValue(nodes, text) {
	if (text === "") return {
		value: null,
		item: null
	};
	const item = allItems(nodes).find((candidate) => candidate.label === text) ?? null;
	return {
		value: item?.id ?? text,
		item
	};
}
/** The text a free-text combobox shows for a stored value: the label of the item with that id, else the value itself. */
function freeTextLabel(nodes, value, known = null) {
	if (value === null) return "";
	if (known?.id === value) return known.label;
	return allItems(nodes).find((item) => item.id === value)?.label ?? value;
}
//#endregion
export { freeTextLabel, freeTextValue };
