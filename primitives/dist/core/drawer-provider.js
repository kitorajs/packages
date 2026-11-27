//#region src/core/drawer-provider.ts
const finiteOrZero = (value) => Number.isFinite(value) ? value : 0;
function createVisualStore() {
	let state = {
		swipeProgress: 0,
		frontmostHeight: 0
	};
	const listeners = /* @__PURE__ */ new Set();
	return {
		getSnapshot: () => state,
		set(next) {
			const swipeProgress = next.swipeProgress === void 0 ? state.swipeProgress : finiteOrZero(next.swipeProgress);
			const frontmostHeight = next.frontmostHeight === void 0 ? state.frontmostHeight : finiteOrZero(next.frontmostHeight);
			if (swipeProgress === state.swipeProgress && frontmostHeight === state.frontmostHeight) return;
			state = {
				swipeProgress,
				frontmostHeight
			};
			for (const listener of listeners) listener();
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
}
/** Creates the store a `Drawer.Provider` holds. */
function createDrawerProviderStore() {
	const open = /* @__PURE__ */ new Set();
	const listeners = /* @__PURE__ */ new Set();
	let active = false;
	const emit = () => {
		const next = open.size > 0;
		if (next === active) return;
		active = next;
		for (const listener of listeners) listener();
	};
	return {
		set(id, on) {
			if (on) open.add(id);
			else open.delete(id);
			emit();
		},
		remove(id) {
			open.delete(id);
			emit();
		},
		active: () => active,
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		visual: createVisualStore()
	};
}
//#endregion
export { createDrawerProviderStore };
