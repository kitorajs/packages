//#region src/core/optimistic.ts
/** Create an optimistic list seeded with the items the page already shows. */
function createOptimisticList(initial, opts) {
	let rows = initial.map((item) => ({
		item,
		pending: false
	}));
	const listeners = /* @__PURE__ */ new Set();
	const commit = (next) => {
		rows = next;
		for (const l of Array.from(listeners)) l();
	};
	const indexOf = (key) => rows.findIndex((r) => opts.key(r.item) === key);
	return {
		get: () => rows,
		subscribe(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		add(ctx, item) {
			const key = opts.key(item);
			ctx.optimistic(() => commit([...rows, {
				item,
				pending: true
			}]), () => commit(rows.filter((r) => opts.key(r.item) !== key)));
			return key;
		},
		update(ctx, key, patch) {
			const at = indexOf(key);
			if (at < 0) return;
			const previous = rows[at].item;
			ctx.optimistic(() => commit(rows.map((r, i) => i === at ? {
				item: {
					...r.item,
					...patch
				},
				pending: true
			} : r)), () => commit(rows.map((r) => opts.key(r.item) === key ? {
				item: previous,
				pending: false
			} : r)));
		},
		remove(ctx, key) {
			const at = indexOf(key);
			if (at < 0) return;
			const removed = rows[at];
			ctx.optimistic(() => commit(rows.filter((_, i) => i !== at)), () => {
				const next = [...rows];
				next.splice(Math.min(at, next.length), 0, {
					item: removed.item,
					pending: false
				});
				commit(next);
			});
		},
		confirm(key, saved) {
			const at = indexOf(key);
			if (at < 0) return;
			commit(rows.map((r, i) => i === at ? {
				item: saved ?? r.item,
				pending: false
			} : r));
		},
		set(items) {
			commit(items.map((item) => ({
				item,
				pending: false
			})));
		}
	};
}
//#endregion
export { createOptimisticList };
