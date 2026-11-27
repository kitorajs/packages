//#region src/core/storage.ts
/** A store that keeps the snapshot in a closure (the default when a host wants one store shared by two shells). */
function memoryInspectorStore(initial = null) {
	let value = initial;
	return {
		load: () => value,
		save: (snapshot) => {
			value = snapshot;
		}
	};
}
/** A snapshot from untrusted JSON (storage, a server), or null; never throws. */
function parseInspectorSnapshot(raw) {
	if (raw === null) return null;
	try {
		const value = JSON.parse(raw);
		if (typeof value !== "object" || value === null) return null;
		const width = "width" in value && typeof value.width === "number" ? value.width : void 0;
		const open = "open" in value && typeof value.open === "boolean" ? value.open : void 0;
		return {
			...width === void 0 ? {} : { width },
			...open === void 0 ? {} : { open }
		};
	} catch {
		return null;
	}
}
//#endregion
export { memoryInspectorStore, parseInspectorSnapshot };
