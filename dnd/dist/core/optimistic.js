//#region src/core/optimistic.ts
function isPromiseLike(value) {
	return typeof value === "object" && value !== null && "then" in value && typeof value.then === "function";
}
/** A preview-vs-committed store over any state shape; see `OptimisticState`. */
function createOptimisticState(options) {
	let committed = options.committed;
	let pending = [];
	let view = committed;
	const listeners = /* @__PURE__ */ new Set();
	const recompute = () => {
		view = pending.reduce(options.apply, committed);
		for (const listener of listeners) listener();
	};
	const settle = (op, ok) => {
		pending = pending.filter((p) => p !== op);
		if (ok) committed = options.apply(committed, op);
		recompute();
	};
	return {
		getView: () => view,
		getCommitted: () => committed,
		getPending: () => pending,
		async propose(op, commit) {
			pending = [...pending, op];
			recompute();
			try {
				const result = commit();
				if (isPromiseLike(result)) await result;
			} catch (error) {
				settle(op, false);
				return {
					status: "rolled-back",
					error
				};
			}
			settle(op, true);
			return { status: "committed" };
		},
		setCommitted(state) {
			committed = state;
			recompute();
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
export { createOptimisticState };
