//#region src/router/search.ts
/**
* The search key naming the open route overlay (`?overlay=edit-user&id=3`).
* One key, one active route overlay at a time: nested overlays inside a
* route overlay are ordinary entries, children of it in the stack.
*/
const OVERLAY_SEARCH_PARAM = "overlay";
/** The `?overlay=` value, or null when absent or not a string. */
function activeOverlayKey(search) {
	const value = search[OVERLAY_SEARCH_PARAM];
	return typeof value === "string" ? value : null;
}
/**
* `search` with `key`'s slice set: `?overlay=key` plus `slice` (the overlay's
* own params). Keys in `stale` (the previous slice) are dropped first, so a
* prev/next that changes the shape of the slice leaves nothing behind.
*/
function withOverlay(search, key, slice, stale = []) {
	const next = {};
	for (const [k, v] of Object.entries(search)) if (!stale.includes(k)) next[k] = v;
	return {
		...next,
		...slice,
		[OVERLAY_SEARCH_PARAM]: key
	};
}
/** `search` without the overlay key and without `slice`'s keys: the page the overlay sits on. */
function withoutOverlay(search, sliceKeys) {
	const next = {};
	for (const [k, v] of Object.entries(search)) if (k !== "overlay" && !sliceKeys.includes(k)) next[k] = v;
	return next;
}
/**
* Order-independent identity of a slice, so "same params" survives a router
* that re-parses the search into a fresh object on every navigation.
*/
function sliceSignature(slice) {
	return JSON.stringify(Object.keys(slice).toSorted().map((k) => [k, slice[k]]));
}
//#endregion
export { OVERLAY_SEARCH_PARAM, activeOverlayKey, sliceSignature, withOverlay, withoutOverlay };
