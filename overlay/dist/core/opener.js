//#region src/core/opener.ts
/**
* The return-focus walk: the first available own candidate; else the parent
* overlay's content while the parent is still open (focus must stay inside a
* parent that traps it); else the parent's own chain; else `fallback` (the
* binding passes `body`). Returns null only when nothing at all is available.
*/
function walkOpenerChain(ref, parentContent, fallback) {
	let cursor = ref;
	while (cursor) {
		const own = cursor.candidates.find((c) => c.isAvailable());
		if (own) return own;
		if (cursor.parentId) {
			const content = parentContent(cursor.parentId);
			if (content?.isAvailable()) return content;
		}
		cursor = cursor.parent;
	}
	return fallback?.isAvailable() ? fallback : null;
}
//#endregion
export { walkOpenerChain };
