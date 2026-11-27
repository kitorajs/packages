import * as React from "react";
//#region src/keyboard/data-grid-shortcuts.d.ts
export interface DataGridShortcutsProps {
  /** Ref to the search input. When supplied, `/` focuses it. */
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
  /** Disable specific shortcuts (e.g. when the grid coexists with another). */
  disabled?: {
    slash?: boolean;
    f?: boolean;
    s?: boolean;
    v?: boolean;
    c?: boolean;
    question?: boolean;
  };
  /** Override the column-visibility trigger handler. Default: no-op since
   *  the menu lives outside the grid; supply a ref-firing fn or open it
   *  programmatically. */
  onOpenColumns?: () => void;
  /** Override the sort dropdown trigger. */
  onOpenSort?: () => void;
  /** Override the views dropdown trigger. */
  onOpenViews?: () => void;
}
/**
 * Wires every grid-level keyboard shortcut to the matching UI provider
 * action. Drop in once inside both providers.
 *
 *   /  → focus search
 *   f  → open filter picker (via `useDataGridUI().setFilterPickerOpen`)
 *   ?  → open shortcuts help
 *   s  → caller-supplied `onOpenSort`  (default no-op — the dropdown
 *         opens itself on click; we don't have a ref-based trigger yet)
 *   v  → caller-supplied `onOpenViews`
 *   c  → caller-supplied `onOpenColumns`
 *
 * Returns `null` — pure side-effect component.
 */
export declare function DataGridShortcuts({ searchInputRef, disabled, onOpenColumns, onOpenSort, onOpenViews }: DataGridShortcutsProps): null;
//#endregion