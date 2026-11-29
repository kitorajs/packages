//#region src/types.ts
/** The search debounce of an adapter that calls a server: long enough that typing a word sends one request. */
const DEFAULT_SEARCH_DEBOUNCE_MS = 300;
/** The one place every search box of the grid reads its debounce from: the adapter's `search.debounce`, else 300 ms. */
function searchDebounceOf(search) {
	return search?.debounce ?? 300;
}
//#endregion
export { DEFAULT_SEARCH_DEBOUNCE_MS, searchDebounceOf };
