//#region src/messages.ts
/** The grid's words when nothing overrides them. */
const defaultDataGridMessages = {
	editHint: "Double-click or press Enter to edit",
	columnHelp: "About {column}"
};
/** The defaults, then the provider's words, then the grid's own, key by key. */
function resolveDataGridMessages(...layers) {
	let out = defaultDataGridMessages;
	for (const layer of layers) {
		if (!layer) continue;
		out = { ...out };
		for (const key of Object.keys(layer)) {
			const value = layer[key];
			if (value !== void 0) out[key] = value;
		}
	}
	return out;
}
//#endregion
export { defaultDataGridMessages, resolveDataGridMessages };
