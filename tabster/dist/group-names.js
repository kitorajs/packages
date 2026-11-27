//#region src/group-names.ts
/** Creates a store of user-facing group names (group id to name) that broadcasts changes, so the chip, outliner and arrange tiles stay in sync. */
function createGroupNamesStore(opts = {}) {
	const defaultName = opts.defaultName ?? ((n) => `Group ${n}`);
	const map = new Map(opts.initial ? Object.entries(opts.initial) : void 0);
	const listeners = /* @__PURE__ */ new Set();
	let nextDefaultNumber = map.size + 1;
	const emit = () => {
		for (const fn of listeners) fn();
	};
	return {
		getName: (id) => map.get(id),
		setName: (id, name) => {
			if (map.get(id) === name) return;
			map.set(id, name);
			emit();
		},
		removeName: (id) => {
			if (!map.has(id)) return;
			map.delete(id);
			emit();
		},
		subscribe: (fn) => {
			listeners.add(fn);
			return () => {
				listeners.delete(fn);
			};
		},
		reconcile: (liveIds) => {
			const live = /* @__PURE__ */ new Set();
			let changed = false;
			for (const id of liveIds) {
				live.add(id);
				if (!map.has(id)) {
					map.set(id, defaultName(nextDefaultNumber++));
					changed = true;
				}
			}
			const stale = [];
			for (const id of map.keys()) if (!live.has(id)) stale.push(id);
			for (const id of stale) {
				map.delete(id);
				changed = true;
			}
			if (changed) emit();
		}
	};
}
//#endregion
export { createGroupNamesStore };
