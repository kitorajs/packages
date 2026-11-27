"use client";
import { useDataGridLongPress } from "../../keyboard/use-long-press.js";
//#region src/layouts/media-grid/use-long-press.ts
/**
* MediaGrid - Long-press.
*
* Thin wrapper around the generic `useDataGridLongPress`, pre-bound
* to the media-grid card selector. Reach for the generic hook
* directly when building a custom layout.
*/
const MEDIA_GRID_SELECTOR = "[data-media-grid-card]";
/** `useDataGridLongPress` bound to the media grid's cards. */
function useMediaGridLongPress(opts) {
	return useDataGridLongPress({
		...opts,
		selector: MEDIA_GRID_SELECTOR
	});
}
//#endregion
export { useMediaGridLongPress };
