//#region src/adapters/in-memory-adapter.ts
/** A Tabster adapter that keeps the last saved snapshot in memory, with `peek()` to read it; for tests or your own persistence. */
function createInMemoryAdapter(opts = {}) {
	let snapshot = opts.initial ?? null;
	return {
		load: () => snapshot,
		save: (next) => {
			snapshot = next;
		},
		clear: () => {
			snapshot = null;
		},
		/** Test helper — read the current value without going through the
		* adapter contract. */
		peek: () => snapshot
	};
}
//#endregion
export { createInMemoryAdapter };
