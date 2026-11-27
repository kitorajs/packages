//#region src/dom/clipboard.ts
/** Copy `text`; resolves `true` on success and `false` when the clipboard is unavailable or refused. */
async function copyText(text) {
	if (typeof navigator === "undefined" || !navigator.clipboard) return false;
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		return false;
	}
}
//#endregion
export { copyText };
