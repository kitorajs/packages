import { CollectionItem, ItemRow } from "../core/model.js";
import "../core/index.js";
import { RovingSource } from "@kitora/keyboard/roving";
//#region src/dom/roving-source.d.ts
/**
 * `items` is the roving order; `rowOf(i)` is item `i`'s position among all the
 * rendered rows (headers and status rows count), which is what scrolling needs;
 * `rowHeight` is the fixed row height in px the virtual window counts in.
 */
export declare function indexSource<T extends CollectionItem<T>>(scroller: HTMLElement | null, items: readonly ItemRow<T>[], rowOf: (index: number) => number, rowHeight: number): RovingSource;
//#endregion