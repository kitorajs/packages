//#region src/dom/clipboard.ts
/** The default: the browser's async Clipboard API. Rejects when the API is missing (insecure origin, SSR). */
const browserClipboard = { writeText: async (text) => {
	if (typeof navigator === "undefined" || !navigator.clipboard) throw new Error("@kitora/auth: the Clipboard API is not available here");
	await navigator.clipboard.writeText(text);
} };
//#endregion
export { browserClipboard };
