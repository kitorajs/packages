import { SortDirection, SortOption, SortRule } from "../types.js";
//#region src/ui/data-grid-sort.d.ts
export interface DataGridSortProps {
  /** The fields the user can sort by, with labels and allowed directions. */
  options: readonly {
    fieldId: string;
    label: string;
    directions?: SortDirection[];
  }[];
  /**
   * Show keyboard shortcut hint on the trigger.
   * @default true
   */
  showShortcut?: boolean;
}
/**
 * Multi-rule sort dropdown — ranked rules at the top with drag-reorder,
 * up/down arrows, asc/desc toggle, individual remove. Available fields
 * below; click to append. Arrow-key nav across the entire list.
 *
 * Mirrors the reference `SortDropdown` and adds DnD-kit drag-and-drop on
 * each active rule's grip handle for one-grab reorder.
 */
export declare function DataGridSort({ options, showShortcut }: DataGridSortProps): import("react/jsx-runtime").JSX.Element;
//#endregion