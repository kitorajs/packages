//#region src/router/search.d.ts
/** A parsed search object as the router hands it over (values already JSON-decoded by its parser). */
export type SearchRecord = Readonly<Record<string, unknown>>;
/**
 * The search key naming the open route overlay (`?overlay=edit-user&id=3`).
 * One key, one active route overlay at a time: nested overlays inside a
 * route overlay are ordinary entries, children of it in the stack.
 */
export declare const OVERLAY_SEARCH_PARAM = "overlay";
/** The `?overlay=` value, or null when absent or not a string. */
export declare function activeOverlayKey(search: SearchRecord): string | null;
/**
 * `search` with `key`'s slice set: `?overlay=key` plus `slice` (the overlay's
 * own params). Keys in `stale` (the previous slice) are dropped first, so a
 * prev/next that changes the shape of the slice leaves nothing behind.
 */
export declare function withOverlay(search: SearchRecord, key: string, slice: SearchRecord, stale?: readonly string[]): SearchRecord;
/** `search` without the overlay key and without `slice`'s keys: the page the overlay sits on. */
export declare function withoutOverlay(search: SearchRecord, sliceKeys: readonly string[]): SearchRecord;
/**
 * Order-independent identity of a slice, so "same params" survives a router
 * that re-parses the search into a fresh object on every navigation.
 */
export declare function sliceSignature(slice: SearchRecord): string;
//#endregion