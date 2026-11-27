//#region src/dom/download.ts
/** Trigger a download of `text` named `filename`; a no-op outside a browser. */
function downloadText(filename, text, mime = "text/plain") {
	if (typeof document === "undefined") return;
	const url = URL.createObjectURL(new Blob([text], { type: mime }));
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	URL.revokeObjectURL(url);
}
//#endregion
export { downloadText };
