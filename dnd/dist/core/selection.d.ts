import { KeyModifiers } from "./types.js";
//#region src/core/selection.d.ts
/** How a click changes the selection: replace it, toggle one item, or extend a range from the anchor. */
export declare const SELECT_MODES: readonly ["replace", "toggle", "range"];
/** How a click changes the selection: one of `SELECT_MODES`. */
export type SelectMode = (typeof SELECT_MODES)[number];
/** A selection: ids in list order, plus the anchor a Shift-click extends from. */
export interface SelectionState {
  /** Selected ids, in list order. */
  readonly ids: readonly string[];
  /** The item a Shift-click extends a range from; null when nothing was clicked yet. */
  readonly anchor: string | null;
}
/** Nothing selected. */
export declare const EMPTY_SELECTION: SelectionState;
/** The platform convention: Shift extends a range, Ctrl or Cmd toggles, a plain click replaces. */
export declare function selectModeFor(keys: Pick<KeyModifiers, "ctrl" | "meta" | "shift">): SelectMode;
/**
 * The selection after a click on `id` in the list `order`. Ids outside
 * `order` are dropped first (one list per selection, see the file header); a
 * range without an anchor in `order` selects `id` alone.
 */
export declare function nextSelection(state: SelectionState, id: string, mode: SelectMode, order: readonly string[]): SelectionState;
/**
 * The batch a press on `id` drags: the whole selection (list order) when `id`
 * is part of it, else `id` alone, which is what every file manager does when
 * you drag an unselected item next to a selection.
 */
export declare function batchFor(state: SelectionState, id: string): readonly string[];
//#endregion