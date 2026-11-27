//#region src/dom/io.ts
/** Save `text` as a file download. */
function downloadText(text, fileName, mimeType = "text/plain") {
	const url = URL.createObjectURL(new Blob([text], { type: mimeType }));
	const a = document.createElement("a");
	a.href = url;
	a.download = fileName;
	a.click();
	URL.revokeObjectURL(url);
}
/** Copy `text` to the clipboard; resolves false when the browser refuses (no permission, insecure origin). */
async function copyText(text) {
	try {
		if (!navigator.clipboard) return false;
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		return false;
	}
}
/**
* `BuilderStorage` over `window.localStorage` under `key`. A private window or
* blocked site data can refuse storage: `load` then answers null and `save`
* throws an Error whose message says so, for the host to show.
*/
function localStorageAdapter(key) {
	return {
		load() {
			try {
				return window.localStorage.getItem(key);
			} catch {
				return null;
			}
		},
		save(text) {
			try {
				window.localStorage.setItem(key, text);
			} catch {
				throw new Error("This browser refused to save");
			}
		}
	};
}
//#endregion
export { copyText, downloadText, localStorageAdapter };
