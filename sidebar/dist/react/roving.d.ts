import { ROVING_ITEM_ATTR as ROVING_ITEM_ATTR$1, ROVING_LABEL_ATTR as ROVING_LABEL_ATTR$1, UseRovingResult } from "@kitora/keyboard/roving";
//#region src/react/roving.d.ts
/** A vertical (or horizontal) roving list with typeahead; spread `ROVING_ITEM_ATTR` on each item. */
export declare function useListRoving<T extends HTMLElement = HTMLElement>(orientation?: "vertical" | "horizontal"): UseRovingResult<T>;
//#endregion
export { ROVING_ITEM_ATTR$1 as ROVING_ITEM_ATTR, ROVING_LABEL_ATTR$1 as ROVING_LABEL_ATTR };