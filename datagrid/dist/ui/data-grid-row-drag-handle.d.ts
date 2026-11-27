import { RowReorderHandleProps } from "../state/use-row-reorder-dnd.js";
import * as React from "react";
//#region src/ui/data-grid-row-drag-handle.d.ts
/** What the reorder context shares with cells: handle props per row, the drag-source check and the drag mode. */
export interface DataGridReorderContextValue {
  /** The DnD kit's handle marker for `rowId` (empty when reorder is off). */
  handleProps: (rowId: string) => RowReorderHandleProps;
  isDragSource: (rowId: string) => boolean;
  /**
   * The layout's active drag mode. Convenience for layout-internal
   * code that decides whether to render its built-in handle column.
   */
  mode: 'whole-row' | 'handle' | 'off';
}
/**
 * Provider — wrapped by each layout that opts into reorder. Publishes
 * `handleProps` + `isDragSource` so descendant cells can mount drag
 * handles without prop drilling.
 */
export declare function DataGridReorderProvider({ value, children }: {
  /** The layout's reorder handles and state. */
  value: DataGridReorderContextValue;
  /** The rows and cells that mount drag handles. */
  children: React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/**
 * Read the reorder context. Returns `null` when no provider is
 * mounted — gives callers a graceful "reorder isn't on" path.
 */
export declare function useDataGridReorder(): DataGridReorderContextValue | null;
export interface DataGridRowDragHandleProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The row this handle drags. Must match `getRowId(row)`. */
  rowId: string;
  /**
   * Merge handle props onto the single child element instead of
   * wrapping it. Useful for turning an existing `<Button>` / icon /
   * link into a drag handle.
   */
  asChild?: boolean;
  /** The grip's content, such as a grip icon. */
  children?: React.ReactNode;
}
/** A row's drag grip for handle-mode reorder; place it in a cell or action slot of a layout that provides reorder. */
export declare const DataGridRowDragHandle: React.ForwardRefExoticComponent<DataGridRowDragHandleProps & React.RefAttributes<HTMLElement>>;
//#endregion