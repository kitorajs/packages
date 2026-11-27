"use client";
import { useCallback, useMemo, useRef, useState } from "react";
//#region src/react/optimistic.ts
function isPromiseLike(value) {
	return typeof value === "object" && value !== null && "then" in value && typeof value.then === "function";
}
/** The optimistic layer between a drag's MoveOps and an async commit; see the file header. */
function useOptimisticMoves(options) {
	const [seen, setSeen] = useState(options.committed);
	const [confirmed, setConfirmed] = useState(options.committed);
	const [pending, setPending] = useState([]);
	if (seen !== options.committed) {
		setSeen(options.committed);
		setConfirmed(options.committed);
	}
	const latest = useRef(options);
	latest.current = options;
	const { apply } = options;
	return {
		view: useMemo(() => pending.reduce(apply, confirmed), [
			pending,
			confirmed,
			apply
		]),
		pending,
		onMove: useCallback((op) => {
			setPending((p) => [...p, op]);
			const base = latest.current.committed;
			const settle = (outcome) => {
				setPending((p) => p.filter((x) => x !== op));
				if (outcome.status === "committed" && latest.current.committed === base) setConfirmed((c) => latest.current.apply(c, op));
				latest.current.onSettle?.(op, outcome);
			};
			const fail = (error) => settle({
				status: "rolled-back",
				error
			});
			try {
				const result = latest.current.commit(op);
				if (isPromiseLike(result)) result.then(() => settle({ status: "committed" }), fail);
				else settle({ status: "committed" });
			} catch (error) {
				fail(error);
			}
		}, [])
	};
}
//#endregion
export { useOptimisticMoves };
