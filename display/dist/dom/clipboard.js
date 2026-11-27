//#region src/dom/clipboard.ts
/** The default clipboard adapter: writes through `navigator.clipboard`, and rejects when the Clipboard API is missing or refuses. */
const navigatorClipboard = { writeText: async (text) => {
	if (typeof navigator === "undefined" || !navigator.clipboard) throw new Error("Clipboard API unavailable");
	await navigator.clipboard.writeText(text);
} };
//#endregion
export { navigatorClipboard };
