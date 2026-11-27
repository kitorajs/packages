//#region src/dom/layers.ts
/** Creates an empty layer stack. */
function createLayerStack() {
	const stack = [];
	const listeners = /* @__PURE__ */ new Set();
	const notify = () => {
		for (const listener of listeners) listener();
	};
	return {
		activeLayerId: () => stack.at(-1)?.id ?? null,
		ids: () => stack.map((entry) => entry.id),
		push(id) {
			const entry = { id };
			stack.push(entry);
			notify();
			return () => {
				const at = stack.indexOf(entry);
				if (at < 0) return;
				stack.splice(at, 1);
				notify();
			};
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
}
//#endregion
export { createLayerStack };
