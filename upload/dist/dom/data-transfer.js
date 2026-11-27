import { acceptMatches, parseAccept } from "../core/validate.js";
//#region src/dom/data-transfer.ts
function isFileEntry(entry) {
	return entry.isFile;
}
function isDirEntry(entry) {
	return entry.isDirectory;
}
async function readEntry(entry) {
	if (isFileEntry(entry)) return [await new Promise((resolve, reject) => entry.file(resolve, reject))];
	if (!isDirEntry(entry)) return [];
	const reader = entry.createReader();
	const out = [];
	for (;;) {
		const batch = await new Promise((resolve, reject) => reader.readEntries(resolve, reject));
		if (batch.length === 0) break;
		for (const child of batch) out.push(...await readEntry(child));
	}
	return out;
}
/**
* The files behind dropped items, folders walked recursively, in drop order.
* Safe to call after the drop event: entries stay readable once taken. An item
* without an entry contributes its file.
*/
async function filesFromEntries(entries) {
	return (await Promise.all(entries.map((e) => e.entry ? readEntry(e.entry) : Promise.resolve(e.file ? [e.file] : [])))).flat();
}
/** Files in a drop, folders expanded when the browser exposes entries. */
async function filesFromDataTransfer(data, folders = true) {
	const items = [...data.items].filter((item) => item.kind === "file");
	const entries = folders ? items.map((item) => ({
		file: item.getAsFile(),
		entry: item.webkitGetAsEntry?.() ?? null
	})) : [];
	if (entries.some((e) => e.entry?.isDirectory)) return filesFromEntries(entries);
	return [...data.files];
}
/** Clipboard files; a pasted screenshot arrives as `image.png`, renamed with a timestamp so several do not collide. */
function filesFromClipboard(data) {
	return [...data.files].map((file) => file.name === "image.png" ? new File([file], `pasted-${(/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-")}.png`, {
		type: file.type,
		lastModified: Date.now()
	}) : file);
}
/**
* The verdict for a drag over a zone with `accept` rules. During a drag only
* MIME types are visible, never names, so only MIME tokens can refuse early;
* a rule list with an extension token accepts and validates on drop instead.
*/
function dragVerdict(items, accept, multiple) {
	const tokens = parseAccept(accept);
	if (tokens.length === 0 || tokens.some((t) => t.startsWith("."))) return "accept";
	const files = [...items].filter((i) => i.kind === "file");
	if (!multiple && files.length > 1) return "reject";
	return files.every((i) => i.type === "" || acceptMatches({
		name: "",
		size: 0,
		type: i.type
	}, accept)) ? "accept" : "reject";
}
/**
* The files of a drop that carries a folder, expanded, or null when it carries
* none. Call it inside the `drop` event: the entries are taken synchronously
* (a DataTransfer is emptied once the handler returns) and read afterwards.
*/
function expandDroppedFolders(data) {
	if (![...data.items].filter((item) => item.kind === "file").some((item) => item.webkitGetAsEntry?.()?.isDirectory)) return null;
	return filesFromDataTransfer(data, true);
}
/** True for a target that takes its own paste (inputs, textareas, contenteditable), which a page-wide paste must leave alone. */
function isTextEntryTarget(target) {
	return target instanceof HTMLElement && (target.isContentEditable || target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement);
}
//#endregion
export { dragVerdict, expandDroppedFolders, filesFromClipboard, filesFromDataTransfer, filesFromEntries, isTextEntryTarget };
