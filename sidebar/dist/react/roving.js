"use client";
import { ROVING_ITEM_ATTR as ROVING_ITEM_ATTR$1, ROVING_LABEL_ATTR as ROVING_LABEL_ATTR$1, useRoving } from "@kitora/keyboard/roving";
//#region src/react/roving.ts
/** A vertical (or horizontal) roving list with typeahead; spread `ROVING_ITEM_ATTR` on each item. */
function useListRoving(orientation = "vertical") {
	return useRoving({
		orientation,
		typeahead: true
	});
}
//#endregion
export { ROVING_ITEM_ATTR$1 as ROVING_ITEM_ATTR, ROVING_LABEL_ATTR$1 as ROVING_LABEL_ATTR, useListRoving };
