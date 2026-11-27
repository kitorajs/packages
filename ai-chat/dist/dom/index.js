import { STICK_THRESHOLD_PX, createStickToBottom } from "@kitora/primitives/dom";
//#region src/dom/index.ts
let attachmentSeq = 0;
/** A process-unique attachment id: time base plus a counter, so two files picked in one tick never collide. */
function createAttachmentId() {
	return `att-${Date.now().toString(36)}-${(attachmentSeq++).toString(36)}`;
}
/** MIME used when the browser reports none (unknown extensions report ""). */
const FALLBACK_MIME = "application/octet-stream";
/** The default adapter: no upload, an object URL for images so the chip can show a thumbnail. */
const objectUrlAttachments = {
	fromFile(file) {
		return {
			id: createAttachmentId(),
			name: file.name,
			size: file.size,
			mime: file.type || "application/octet-stream",
			...file.type.startsWith("image/") ? { url: URL.createObjectURL(file) } : {}
		};
	},
	release(attachment) {
		if (attachment.url?.startsWith("blob:")) URL.revokeObjectURL(attachment.url);
	}
};
/** Grows `el` to fit its content up to `maxPx`, then lets it scroll. */
function autosizeTextarea(el, maxPx) {
	el.style.height = "auto";
	el.style.height = `${Math.min(el.scrollHeight, maxPx)}px`;
}
/** Saves `content` as a file named `fileName` through a temporary link. */
function downloadText(fileName, content, mime = "text/plain") {
	const url = URL.createObjectURL(new Blob([content], { type: mime }));
	const a = document.createElement("a");
	a.href = url;
	a.download = fileName;
	a.click();
	setTimeout(() => URL.revokeObjectURL(url), 0);
}
//#endregion
export { FALLBACK_MIME, STICK_THRESHOLD_PX, autosizeTextarea, createAttachmentId, createStickToBottom, downloadText, objectUrlAttachments };
