"use client";
import { useDataGridRubberBand } from "../../keyboard/use-rubber-band.js";
//#region src/layouts/media-grid/use-rubber-band.ts
/**
* MediaGrid - Rubber-band selection.
*
* Thin wrapper around the generic `useDataGridRubberBand` that
* pre-binds the media-grid card selector. Reach for the generic
* hook directly from `@kitora/datagrid` if you're building a custom
* layout — it takes any selector + `getRowId`.
*/
const MEDIA_GRID_SELECTOR = "[data-media-grid-card]";
/** `useDataGridRubberBand` bound to the media grid's cards. */
function useMediaGridRubberBand(opts) {
	return useDataGridRubberBand({
		...opts,
		selector: MEDIA_GRID_SELECTOR
	});
}
//#endregion
export { useMediaGridRubberBand };
