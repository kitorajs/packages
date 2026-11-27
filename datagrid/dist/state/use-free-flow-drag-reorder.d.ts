import { RowDropMark, RowReorder, RowReorderMode, RowReorderOrientation } from "./use-row-reorder-dnd.js";
import * as React from "react";
//#region src/state/use-free-flow-drag-reorder.d.ts
/** Options of `useDataGridFreeFlowDragReorder`: the rows, selection, axis, commit handler, drag mode and clone width cap. */
export interface UseFreeFlowDragReorderOptions {
  /** Whether dragging is on; off leaves `itemProps` empty. */
  enabled: boolean;
  /** Ordered row ids of the current view. */
  rowIds: readonly string[];
  /** Selected row ids; a press on one drags the whole selection. */
  selectedIds: readonly string[];
  /** The drop math: `vertical` splits rows top/bottom, `horizontal` splits cards left/right. */
  orientation: RowReorderOrientation;
  /** Called once when a drop commits, with the moved ids and the row they land before (null for the end). */
  onMove: (ids: string[], beforeRowId: string | null) => void;
  /**
   * Where the drag gesture originates; see the file header.
   * @default "whole-row"
   */
  mode?: RowReorderMode;
  /**
   * Cap the clone's width (px) so a wide table row does not span the
   * viewport when lifted; the cut fades out.
   *   number   → hard cap at this many px.
   *   `'auto'` (default for vertical) → min(source width, 360).
   *   undefined (default for horizontal) → no cap.
   */
  cloneMaxWidth?: number | 'auto';
}
/** The free-flow (cards / virtual) reorder result: the shared engine's `RowReorder` plus the legacy overlay slot. */
export interface FreeFlowDragReorder extends RowReorder {
  /** Kept for source compatibility: the kit draws the preview itself, so this is always null. */
  dragOverlay: React.ReactNode;
}
/** Drag-to-reorder where the dragged row itself follows the pointer (a stacked clone for a batch), from anywhere on the row or only from a grip. */
export declare function useDataGridFreeFlowDragReorder({ enabled, rowIds, selectedIds, orientation, onMove, cloneMaxWidth, mode }: UseFreeFlowDragReorderOptions): FreeFlowDragReorder;
//#endregion
export type { RowDropMark as FreeFlowDropMark };