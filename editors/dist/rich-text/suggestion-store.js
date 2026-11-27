//#region src/rich-text/suggestion-store.ts
/** A closed menu. */
function closed() {
	return {
		open: false,
		items: [],
		query: "",
		active: 0,
		rect: null
	};
}
/** A store for one menu of one editor. */
function createSuggestionStore() {
	let snapshot = closed();
	let command = null;
	const listeners = /* @__PURE__ */ new Set();
	const set = (next) => {
		snapshot = next;
		for (const listener of listeners) listener();
	};
	const show = (props, keepActive) => {
		command = props.command;
		const active = keepActive && props.query === snapshot.query ? Math.min(snapshot.active, Math.max(0, props.items.length - 1)) : 0;
		set({
			open: true,
			items: props.items,
			query: props.query,
			active,
			rect: props.clientRect?.() ?? null
		});
	};
	const select = (item) => command?.(item);
	return {
		get: () => snapshot,
		subscribe: (listener) => {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		select,
		highlight: (index) => set({
			...snapshot,
			active: index
		}),
		render: () => ({
			onStart: (props) => show(props, false),
			onUpdate: (props) => show(props, true),
			onKeyDown: ({ event }) => {
				if (!snapshot.open) return false;
				const count = snapshot.items.length;
				if (event.key === "Escape") {
					set(closed());
					return true;
				}
				if (count === 0) return false;
				if (event.key === "ArrowDown" || event.key === "ArrowUp") {
					const step = event.key === "ArrowDown" ? 1 : -1;
					set({
						...snapshot,
						active: (snapshot.active + step + count) % count
					});
					return true;
				}
				if (event.key === "Enter" || event.key === "Tab") {
					const item = snapshot.items[snapshot.active];
					if (item !== void 0) select(item);
					return true;
				}
				return false;
			},
			onExit: () => {
				command = null;
				set(closed());
			}
		})
	};
}
//#endregion
export { createSuggestionStore };
