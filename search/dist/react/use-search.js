"use client";
import { runSearch, toggleFacet } from "../core/search.js";
import { useControllableState } from "./use-controllable.js";
import { useCallback, useMemo, useRef } from "react";
//#region src/react/use-search.ts
/** The state `useSearch` starts from: no query or filters, relevance sort, page 1 of 10. */
const DEFAULT_SEARCH_STATE = {
	query: "",
	selection: {},
	sort: "relevance",
	page: 1,
	pageSize: 10
};
/**
* Holds results-page state and runs `runSearch` over `items` whenever it changes. Keep `setup`
* stable (module scope or useMemo). Uncontrolled by default (starting from `initial`); pass
* `control.state` to keep the state yourself, e.g. in the URL.
*/
function useSearch(items, setup, initial = {}, control = {}) {
	const [state, setStateValue] = useControllableState(control.state, () => ({
		...DEFAULT_SEARCH_STATE,
		...initial
	}), control.onStateChange);
	const latest = useRef(state);
	latest.current = state;
	const setState = useCallback((change) => {
		const next = change(latest.current);
		latest.current = next;
		setStateValue(next);
	}, [setStateValue]);
	const response = useMemo(() => runSearch(items, state, setup), [
		items,
		state,
		setup
	]);
	const patch = useCallback((next) => setState((s) => ({
		...s,
		...next
	})), [setState]);
	return {
		state: {
			...state,
			page: response.page.page
		},
		response,
		setQuery: useCallback((query) => patch({
			query,
			page: 1
		}), [patch]),
		toggle: useCallback((facetId, value) => setState((s) => ({
			...s,
			selection: toggleFacet(s.selection, facetId, value),
			page: 1
		})), [setState]),
		setSelection: useCallback((selection) => patch({
			selection,
			page: 1
		}), [patch]),
		clearFilters: useCallback(() => patch({
			selection: {},
			page: 1
		}), [patch]),
		setSort: useCallback((sort) => patch({
			sort,
			page: 1
		}), [patch]),
		setPage: useCallback((page) => patch({ page }), [patch]),
		setPageSize: useCallback((pageSize) => patch({
			pageSize,
			page: 1
		}), [patch])
	};
}
//#endregion
export { DEFAULT_SEARCH_STATE, useSearch };
