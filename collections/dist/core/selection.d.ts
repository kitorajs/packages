//#region src/core/selection.d.ts
/** How a view selects: not at all, one item, or many. */
export declare const SELECTION_MODES: readonly ["none", "single", "multiple"];
/** How a view selects: `none`, `single` or `multiple`. */
export type SelectionMode = (typeof SELECTION_MODES)[number];
/** Clicking or pressing Space/Enter on `id`. Single mode replaces (or clears when `allowEmpty` and it was selected). */
export declare function toggleSelection(selected: readonly string[], id: string, mode: SelectionMode, allowEmpty?: boolean): string[];
/**
 * Shift+click / Shift+arrow: selects every enabled id between `anchor` and
 * `target` in `order` (both inclusive) on top of what is selected. Without an
 * anchor in `order` it selects `target` alone.
 */
export declare function selectRange(selected: readonly string[], order: readonly string[], anchor: string | null, target: string, isDisabled?: (id: string) => boolean): string[];
/** Ctrl/Cmd+A: every enabled id, or none when all of them are already selected. */
export declare function toggleAll(selected: readonly string[], order: readonly string[], isDisabled?: (id: string) => boolean): string[];
//#endregion