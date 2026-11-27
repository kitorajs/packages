//#region src/core/autocomplete.ts
/** Shortest query that is sent to the geocoder; one letter matches half the planet. */
const MIN_QUERY_LENGTH = 2;
/** The starting state, showing `selected` (if any) as the field's value with the list closed. */
function initialAutocomplete(selected = null) {
	return {
		query: selected?.label ?? "",
		open: false,
		status: "idle",
		results: [],
		active: -1,
		error: null,
		request: 0,
		selected
	};
}
/** Should this query reach the geocoder? */
function isSearchable(query) {
	return query.trim().length >= 2;
}
const wrap = (i, n) => (i % n + n) % n;
/** Applies one event to the autocomplete state; drops responses to superseded queries. Pure. */
function autocompleteReducer(state, event) {
	switch (event.type) {
		case "input": {
			const request = state.request + 1;
			if (!isSearchable(event.query)) return {
				...state,
				query: event.query,
				request,
				status: "idle",
				results: [],
				active: -1,
				error: null,
				open: false
			};
			return {
				...state,
				query: event.query,
				request,
				status: "loading",
				error: null,
				open: true
			};
		}
		case "results":
			if (event.request !== state.request) return state;
			return {
				...state,
				status: "ready",
				results: event.results,
				active: event.results.length > 0 ? 0 : -1,
				open: true
			};
		case "error":
			if (event.request !== state.request) return state;
			return {
				...state,
				status: "error",
				error: event.message,
				results: [],
				active: -1,
				open: true
			};
		case "move": {
			const n = state.results.length;
			if (n === 0) return state;
			if (!state.open) return {
				...state,
				open: true,
				active: state.active < 0 ? 0 : state.active
			};
			return {
				...state,
				active: state.active < 0 ? event.delta === 1 ? 0 : n - 1 : wrap(state.active + event.delta, n)
			};
		}
		case "edge": return state.results.length === 0 ? state : {
			...state,
			active: event.to === "first" ? 0 : state.results.length - 1
		};
		case "hover": return event.index >= 0 && event.index < state.results.length ? {
			...state,
			active: event.index
		} : state;
		case "select": return {
			...state,
			selected: event.place,
			query: event.place.label,
			open: false,
			active: -1,
			request: state.request + 1,
			status: "idle"
		};
		case "open": return state.results.length > 0 || state.status !== "idle" ? {
			...state,
			open: true
		} : state;
		case "close": return state.open ? {
			...state,
			open: false
		} : state;
		case "clear": return {
			...initialAutocomplete(),
			request: state.request + 1
		};
	}
}
/** The highlighted place, if any (what Enter picks). */
function activePlace(state) {
	return state.open ? state.results[state.active] ?? null : null;
}
//#endregion
export { MIN_QUERY_LENGTH, activePlace, autocompleteReducer, initialAutocomplete, isSearchable };
