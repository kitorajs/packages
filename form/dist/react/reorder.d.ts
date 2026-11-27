import "../core/index.js";
import { HTMLAttributes, ReactNode, RefObject } from "react";
//#region src/react/reorder.d.ts
/** What a pointer-drag implementation needs per handle, and what it gives back. */
export interface DragSeam {
  /**
   * Props spread on a row's handle (e.g. `onPointerDown`, `data-dnd-handle`).
   * `move(to)` reorders the row to index `to`; `announce` speaks a message.
   */
  handleProps(ctx: {
    rowId: string;
    index: number;
    count: number;
    move: (to: number) => void;
    announce: (message: string) => void;
  }): HTMLAttributes<HTMLElement>;
  /**
   * Optional: wires the array container (`[data-array]`, rows marked `data-row-id`, handles
   * `data-reorder-handle`) once on mount. `moveRow(rowId, to)` reorders like a handle's `move`.
   * The returned `sync` runs after every render of the array (rows added, removed or moved);
   * `detach` runs on unmount or when the seam changes.
   */
  attach?(container: HTMLElement, moveRow: (rowId: string, to: number) => void): DragAttachment;
}
/** What {@link DragSeam.attach} returns. */
export interface DragAttachment {
  sync(): void;
  detach(): void;
}
/**
 * English texts spoken while reordering — a view of the catalog's `reorder.*`
 * keys (core/messages.ts), kept for callers that read it; the handle speaks
 * the form's locale. `{Row}` is the row name capitalized ("Line item 2"),
 * `{pos}`/`{count}` positions.
 */
export declare const REORDER_MESSAGES: {
  readonly instructions: "Press Space to pick up. Use the arrow keys to move, Space to drop, Escape to cancel.";
  readonly grabbed: "{Row} grabbed. Position {pos} of {count}.";
  readonly moved: "Moved to position {pos} of {count}.";
  readonly dropped: "{Row} dropped at position {pos} of {count}.";
  readonly cancelled: "Reorder cancelled. {Row} returned to position {pos} of {count}.";
};
/**
 * The per-row handle. Rendered automatically by `<FieldArray reorder>`; use
 * it directly in a render-prop FieldArray inside `row.scope(...)`.
 */
export declare function ReorderHandle({ className, children }: {
  /** Classes for the handle button. */
  className?: string;
  /** Content of the handle, in place of the default `⠿` grip. */
  children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion