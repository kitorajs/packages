//#region src/dom/files.ts
/** The default uploader: reads the file as a data URL (no network, no storage; fine for demos and small images). */
const dataUrlUploader = (file) => new Promise((resolve, reject) => {
	const reader = new FileReader();
	reader.addEventListener("load", () => typeof reader.result === "string" ? resolve(reader.result) : reject(/* @__PURE__ */ new Error("editors: could not read the image")));
	reader.addEventListener("error", () => reject(reader.error ?? /* @__PURE__ */ new Error("editors: could not read the image")));
	reader.readAsDataURL(file);
});
/** The image files among a paste's or drop's items. */
function imageFiles(list) {
	return [...list ?? []].filter((file) => file.type.startsWith("image/"));
}
/** Saves `text` as a file the browser downloads. */
function downloadText(text, filename, type) {
	const url = URL.createObjectURL(new Blob([text], { type }));
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	link.click();
	URL.revokeObjectURL(url);
}
//#endregion
export { dataUrlUploader, downloadText, imageFiles };
