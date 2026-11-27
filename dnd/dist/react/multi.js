"use client";
import { EMPTY_SELECTION, batchFor, nextSelection, selectModeFor } from "../core/selection.js";
import { applyTreeMove } from "../tree/apply.js";
import { useCallback, useMemo, useRef, useState } from "react";
//#region src/react/multi.ts
/** Multi-select state (D96); see the file header. */
function useSelection(options = {}) {
	const [state, setState] = useState(() => {
		const ids = options.defaultSelected ?? [];
		return {
			ids,
			anchor: ids.at(-1) ?? null
		};
	});
	const latest = useRef({
		state,
		options
	});
	latest.current = {
		state,
		options
	};
	const commit = useCallback((next) => {
		latest.current = {
			...latest.current,
			state: next
		};
		setState(next);
		latest.current.options.onSelectionChange?.(next.ids);
	}, []);
	const select = useCallback((id, keys, order) => commit(nextSelection(latest.current.state, id, selectModeFor(keys), order)), [commit]);
	const clear = useCallback(() => commit(EMPTY_SELECTION), [commit]);
	const batchFor$1 = useCallback((id) => batchFor(latest.current.state, id), []);
	const set = useMemo(() => new Set(state.ids), [state.ids]);
	const isSelected = useCallback((id) => set.has(id), [set]);
	return {
		ids: state.ids,
		isSelected,
		select,
		clear,
		batchFor: batchFor$1
	};
}
/** A tree's nodes, controlled or uncontrolled (D92), drops applied with `applyTreeMove` (D41). */
function useTreeState(options) {
	const [own, setOwn] = useState(options.defaultItems ?? []);
	const controlled = options.items !== void 0;
	const items = options.items ?? own;
	const latest = useRef({
		options,
		items
	});
	latest.current = {
		options,
		items
	};
	return {
		items,
		onMove: useCallback((op) => {
			const { options: o, items: current } = latest.current;
			const next = applyTreeMove(current, op, { duplicate: o.duplicate });
			if (next === current) return;
			if (!controlled) setOwn(next);
			o.onItemsChange?.(next, op);
		}, [controlled])
	};
}
//#endregion
export { useSelection, useTreeState };
