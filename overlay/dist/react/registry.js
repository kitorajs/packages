//#region src/react/registry.ts
/** Creates an empty registry; one per provider root and one per `OverlayScope`, never module-level. */
function createHostRegistry() {
	let items = [];
	const listeners = /* @__PURE__ */ new Set();
	const emit = () => {
		for (const listener of listeners) listener();
	};
	return {
		add: (item) => {
			items = [...items, item];
			emit();
		},
		remove: (id) => {
			if (!items.some((i) => i.id === id)) return;
			items = items.filter((i) => i.id !== id);
			emit();
		},
		items: () => items,
		subscribe: (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
}
//#endregion
export { createHostRegistry };
