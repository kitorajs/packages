import { DndRef, DomDnd, HANDLE_ATTR, MoveOp } from "@kitora/dnd";
//#region src/state/use-row-reorder-dnd.d.ts
/** The two sides a drop lands on, relative to the hovered row. */
export declare const ROW_DROP_SIDES: readonly ["before", "after"];
/** A side a drop lands on: one of `ROW_DROP_SIDES`. */
export type RowDropSide = (typeof ROW_DROP_SIDES)[number];
/** Where a drop would land: the hovered row and its side. */
export interface RowDropMark {
  /** Row id the indicator is anchored against. */
  rowId: string;
  /** Which side of that row the indicator paints on. */
  side: RowDropSide;
}
/** Layout axis: `vertical` rows split top / bottom, `horizontal` cards split left / right. */
export declare const ROW_REORDER_ORIENTATIONS: readonly ["horizontal", "vertical"];
/** A reorder axis: one of `ROW_REORDER_ORIENTATIONS`. */
export type RowReorderOrientation = (typeof ROW_REORDER_ORIENTATIONS)[number];
/** Where a drag may start: anywhere on the row, or only on a grip. */
export declare const ROW_REORDER_MODES: readonly ["whole-row", "handle"];
/** Where a drag may start: one of `ROW_REORDER_MODES`. */
export type RowReorderMode = (typeof ROW_REORDER_MODES)[number];
/**
 * What follows the pointer:
 *   `pill`  — a small "N rows" chip (the old HTML5 drag image; right for
 *             `<tr>` rows, which cannot be cloned outside their table);
 *   `clone` — the row itself, stacked with a count badge for a batch
 *             (`stackedPreview`).
 */
export declare const ROW_REORDER_PREVIEWS: readonly ["pill", "clone"];
/** What follows the pointer: one of `ROW_REORDER_PREVIEWS`. */
export type RowReorderPreview = (typeof ROW_REORDER_PREVIEWS)[number];
/** What `itemProps(rowId)` returns: the registration ref. Spread it on the row element. */
export interface RowReorderItemProps {
  /** Registers the row with the DnD kit as a drag source and drop target. */
  ref?: DndRef;
}
/** What `handleProps(rowId)` returns: the kit's handle marker, empty outside handle mode. */
export type RowReorderHandleProps = {
  /** Marks the element as the row's drag handle (`data-dnd-handle`). */
  [HANDLE_ATTR]?: '';
};
/** Inputs to `useRowReorderDnd`; every datagrid surface (table, virtual, cards, media grid) passes the same shape. */
export interface UseRowReorderDndOptions {
  /** Off → `itemProps` / `handleProps` are empty and nothing registers. */
  enabled: boolean;
  /** Ordered row ids of the current view; the drop math and the batch order read it. */
  rowIds: readonly string[];
  /** Selected row ids; a press on one of them drags the whole selection. Pass `[]` to always drag one row. */
  selectedIds: readonly string[];
  orientation: RowReorderOrientation;
  /** Commit: the ids in view order and the row they land in front of (`null` = end). Never called for a no-op. */
  onMove: (ids: string[], beforeRowId: string | null) => void;
  /** Default `whole-row`. */
  mode?: RowReorderMode;
  /** Default `clone`. */
  preview?: RowReorderPreview;
  /** Pill noun ("N rows" / "N cards"); default `row`. */
  noun?: string;
  /**
   * Cap of a `clone` preview's width, px. `'auto'` = min(row width, 360),
   * the default for vertical rows; horizontal cards default to no cap.
   */
  cloneMaxWidth?: number | 'auto';
  /**
   * Whether the dragged row may land on `targetId` (default: anywhere). A refused target takes no part in
   * the drag: the pointer shows no drop mark there and the keyboard's arrows stop short of it. A grid with
   * column groups uses it to keep a column inside its group.
   */
  canDrop?: (draggedId: string, targetId: string) => boolean;
}
/** What a surface spreads and reads: per-row props, the live drop mark and the dragged batch. */
export interface RowReorder {
  /** Spread on each row / card element (it carries the registration `ref`). */
  itemProps: (rowId: string) => RowReorderItemProps;
  /** Spread on a grip in handle mode: only that grip starts the drag (pointer or Space). */
  handleProps: (rowId: string) => RowReorderHandleProps;
  /** True while `rowId` is part of the dragged batch. */
  isDragSource: (rowId: string) => boolean;
  /** Where a drop would land; null when nothing is hovered. */
  dropMark: RowDropMark | null;
  mode: RowReorderMode;
  /** The kit instance, for callers that add their own targets; null until mounted. */
  dnd: DomDnd<string> | null;
}
/**
 * The datagrid's `beforeRowId` for a kit MoveOp: `before` lands in front of
 * the target, `after` in front of the target's next row (null at the end),
 * walking past rows that are themselves moving.
 */
export declare function beforeRowIdFor(op: Pick<MoveOp, 'ids' | 'to'>, rowIds: readonly string[]): string | null;
/** The batch a press on `id` drags: the selection in view order when `id` is in it, else `[id]`. */
export declare function rowBatchFor(id: string, rowIds: readonly string[], selectedIds: readonly string[]): string[];
/** The shared row-reorder engine on the DnD kit; see the file header for the invariants. */
export declare function useRowReorderDnd({ enabled, rowIds, selectedIds, orientation, onMove, mode, preview, noun, cloneMaxWidth, canDrop }: UseRowReorderDndOptions): RowReorder;
//#endregion