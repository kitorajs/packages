import { RowDropMark, RowReorderItemProps } from "../../state/use-row-reorder-dnd.js";
//#region src/layouts/media-grid/use-drag-reorder.d.ts
/** Where a drop would land: the hovered card and its side. */
export type DropMark = RowDropMark;
export interface UseDragReorderOptions {
  /** Off → `cardProps` is empty and nothing registers. */
  enabled: boolean;
  /** Ordered row ids of the current page. */
  rowIds: readonly string[];
  /** Currently selected row ids. */
  selectedIds: readonly string[];
  /**
   * Commit a move. Receives the ids in grid order and the `beforeRowId`
   * they should land in front of (null = end). Never called for a no-op.
   */
  onMove: (ids: string[], beforeRowId: string | null) => void;
}
/** What the media grid's reorder hook hands its layout: the live drop mark plus the per-card props from the shared row-reorder engine. */
export interface MediaGridDragReorder {
  dropMark: DropMark | null;
  /** Spread on each card wrapper. */
  cardProps: (rowId: string) => RowReorderItemProps;
  /** True while `rowId` is part of the dragged batch. */
  isDragSource: (rowId: string) => boolean;
}
/** Drag-to-reorder for media grid cards: the pointer's side of the hovered card decides before or after, and a selected card drags the whole selection. */
export declare function useMediaGridDragReorder({ enabled, rowIds, selectedIds, onMove }: UseDragReorderOptions): MediaGridDragReorder;
//#endregion