"use client";
import { activePlace, autocompleteReducer, initialAutocomplete } from "../core/autocomplete.js";
import { useEffect, useId, useReducer, useRef, useState } from "react";
import { listMove } from "@kitora/keyboard/roving";
//#region src/react/geocoding.ts
/** The reducer event for each list move the combobox uses; page moves are not used (the list is short). */
const AUTOCOMPLETE_MOVES = {
	next: {
		type: "move",
		delta: 1
	},
	prev: {
		type: "move",
		delta: -1
	},
	first: {
		type: "edge",
		to: "first"
	},
	last: {
		type: "edge",
		to: "last"
	}
};
/** Wait after the last keystroke before searching, in ms: long enough to skip mid-word queries. */
const DEFAULT_SEARCH_DEBOUNCE_MS = 200;
/**
* Headless address autocomplete: debounces the query, aborts superseded searches and returns
* ARIA combobox prop getters, so any input and list markup becomes an accessible address field.
*/
function useAutocomplete({ geocoder, defaultValue = null, value, onSelect, onClear, near, limit, debounceMs = 200 }) {
	const [state, dispatch] = useReducer(autocompleteReducer, value === void 0 ? defaultValue : value, initialAutocomplete);
	const base = useId();
	const listId = `${base}-list`;
	const optionId = (i) => `${base}-opt-${i}`;
	const latest = useRef({
		geocoder,
		near,
		limit,
		onSelect,
		onClear,
		value
	});
	latest.current = {
		geocoder,
		near,
		limit,
		onSelect,
		onClear,
		value
	};
	const valueKey = value === void 0 ? void 0 : value?.id ?? null;
	const seenValue = useRef(valueKey);
	useEffect(() => {
		if (valueKey === void 0 || valueKey === seenValue.current) return;
		seenValue.current = valueKey;
		const next = latest.current.value;
		dispatch(next ? {
			type: "select",
			place: next
		} : { type: "clear" });
	}, [valueKey]);
	useEffect(() => {
		if (state.status !== "loading") return;
		const ctrl = new AbortController();
		const request = state.request;
		const query = state.query;
		const t = setTimeout(() => {
			const { geocoder: g, near: n, limit: l } = latest.current;
			g.search(query, {
				signal: ctrl.signal,
				near: n,
				limit: l
			}).then((results) => dispatch({
				type: "results",
				request,
				results
			}), (err) => {
				if (!ctrl.signal.aborted) dispatch({
					type: "error",
					request,
					message: err instanceof Error ? err.message : "Search failed"
				});
			});
		}, debounceMs);
		return () => {
			clearTimeout(t);
			ctrl.abort();
		};
	}, [
		state.status,
		state.request,
		state.query,
		debounceMs
	]);
	const select = (place) => {
		dispatch({
			type: "select",
			place
		});
		latest.current.onSelect?.(place);
	};
	const clear = () => {
		dispatch({ type: "clear" });
		latest.current.onClear?.();
	};
	const onKeyDown = (e) => {
		const move = listMove(e, { homeEnd: state.open });
		if (move) {
			const event = AUTOCOMPLETE_MOVES[move];
			if (!event) return;
			e.preventDefault();
			dispatch(event);
			return;
		}
		if (e.key === "Enter") {
			const place = activePlace(state);
			if (!place) return;
			e.preventDefault();
			select(place);
		} else if (e.key === "Escape") {
			if (state.open) {
				e.preventDefault();
				dispatch({ type: "close" });
			} else if (state.query) {
				e.preventDefault();
				clear();
			}
		}
	};
	const active = state.open && state.active >= 0 ? optionId(state.active) : void 0;
	return {
		state,
		dispatch,
		select,
		clear,
		inputProps: {
			id: `${base}-input`,
			role: "combobox",
			value: state.query,
			autoComplete: "off",
			"aria-autocomplete": "list",
			"aria-expanded": state.open,
			"aria-controls": listId,
			"aria-activedescendant": active,
			"aria-busy": state.status === "loading",
			onChange: (e) => dispatch({
				type: "input",
				query: e.target.value
			}),
			onKeyDown,
			onFocus: () => dispatch({ type: "open" }),
			onBlur: () => dispatch({ type: "close" })
		},
		listboxProps: {
			id: listId,
			role: "listbox"
		},
		getOptionProps: (index) => ({
			id: optionId(index),
			role: "option",
			"aria-selected": state.active === index,
			"data-active": state.active === index ? "" : void 0,
			onMouseDown: (e) => e.preventDefault(),
			onMouseMove: () => {
				if (state.active !== index) dispatch({
					type: "hover",
					index
				});
			},
			onClick: () => {
				const place = state.results[index];
				if (place) select(place);
			}
		})
	};
}
/**
* The place at `point`, looked up through the adapter's `reverse` after a
* short pause (a drag reports many points). `unsupported` when the adapter has
* no reverse lookup; `place: null` with `done` means "nothing named here".
*/
function useReverseGeocode(geocoder, point, debounceMs = 200) {
	const [result, setResult] = useState({
		place: null,
		status: "idle"
	});
	const lng = point?.lng;
	const lat = point?.lat;
	useEffect(() => {
		if (lng === void 0 || lat === void 0) {
			setResult({
				place: null,
				status: "idle"
			});
			return;
		}
		const reverse = geocoder.reverse?.bind(geocoder);
		if (!reverse) {
			setResult({
				place: null,
				status: "unsupported"
			});
			return;
		}
		setResult((r) => ({
			place: r.place,
			status: "loading"
		}));
		const ctrl = new AbortController();
		const t = setTimeout(() => {
			reverse({
				lng,
				lat
			}, { signal: ctrl.signal }).then((place) => setResult({
				place,
				status: "done"
			}), () => {
				if (!ctrl.signal.aborted) setResult({
					place: null,
					status: "error"
				});
			});
		}, debounceMs);
		return () => {
			clearTimeout(t);
			ctrl.abort();
		};
	}, [
		geocoder,
		lng,
		lat,
		debounceMs
	]);
	return result;
}
//#endregion
export { DEFAULT_SEARCH_DEBOUNCE_MS, useAutocomplete, useReverseGeocode };
