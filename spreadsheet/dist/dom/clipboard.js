//#region src/dom/clipboard.ts
/** Route the document's copy / cut / paste to `target` while `owns()` is true. Returns the cleanup. */
function bindClipboard(doc, target, owns) {
	const onCopy = (e) => {
		if (!owns() || !e.clipboardData) return;
		const text = target.copy(e.type === "cut");
		if (text === null) return;
		e.clipboardData.setData("text/plain", text);
		e.preventDefault();
	};
	const onPaste = (e) => {
		if (!owns() || !e.clipboardData) return;
		if (target.paste(e.clipboardData.getData("text/plain")) === false) return;
		e.preventDefault();
	};
	doc.addEventListener("copy", onCopy);
	doc.addEventListener("cut", onCopy);
	doc.addEventListener("paste", onPaste);
	return () => {
		doc.removeEventListener("copy", onCopy);
		doc.removeEventListener("cut", onCopy);
		doc.removeEventListener("paste", onPaste);
	};
}
//#endregion
export { bindClipboard };
