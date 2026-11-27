//#region src/dom/download.ts
/** Starts a download of `url` saved as `name`, through a temporary anchor. */
function downloadUrl(url, name) {
	const a = document.createElement("a");
	a.href = url;
	a.download = name;
	a.click();
}
//#endregion
export { downloadUrl };
