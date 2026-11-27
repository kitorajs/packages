import { DragState } from "../core/types.js";
import { DomDnd } from "../dom/dom-dnd.js";
//#region src/react/select.d.ts
/** The state a hook reports before its instance exists (first render, server render). */
export declare const IDLE_DRAG_STATE: DragState<never>;
/**
 * A value derived from the drag state, re-rendering only when `equal` says it
 * changed (default `Object.is`, so return primitives or stable objects).
 * `select` may be a new closure every render; the latest one is used.
 */
export declare function useDndSelector<TData, T>(dnd: DomDnd<TData> | null, select: (state: DragState<TData>) => T, equal?: (a: T, b: T) => boolean): T;
/**
 * `useDndSelector` for a value that depends only on whether item `key` is the
 * source (or in its batch) or the target: woken only when `key` is touched
 * (see the file header), so a list's per-move cost does not grow with its length.
 * A selector reading anything else (the pointer, another item) must use `useDndSelector`.
 */
export declare function useDndKeyedSelector<TData, T>(dnd: DomDnd<TData> | null, key: string, select: (state: DragState<TData>) => T): T;
//#endregion