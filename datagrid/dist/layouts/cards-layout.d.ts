import { DataGridLayout } from "./types.js";
import * as React from "react";
//#region src/layouts/cards-layout.d.ts
/** Options of `cardsLayout`: which columns fill each card's headline, subhead and body, the card width, a footer and row reorder. */
export interface CardsLayoutOptions<TRow> {
  /** Choose which column id renders as the card's headline. Default: first column. */
  headlineColumnId?: string;
  /** Choose which column id renders as the card's subhead (smaller, mono text). */
  subheadColumnId?: string;
  /** Subset of column ids to render in the card body. Default: all visible columns
   *  except `headlineColumnId` + `subheadColumnId`. */
  bodyColumnIds?: string[];
  /**
   * Min card width — drives responsive grid columns.
   * @default "16rem"
   */
  minCardWidth?: string;
  /** Per-row footer slot — renders below the body. */
  footer?: (row: TRow) => React.ReactNode;
  /**
   * Enable drag-to-reorder on the DnD kit (pointer, touch long-press,
   * and Space + arrows on a grip in `icon` mode). Source card is faded;
   * a clone follows the cursor (a stack with a count badge for a batch). Selection-aware (drags
   * the whole selection when the dragged card is part of it).
   * Auto-dispatches via `mutators.bulkMoveRows` / `mutators.moveRow`.
   * @default false
   */
  enableRowReorder?: boolean;
  /**
   * Where the drag gesture originates:
   *   'whole-card' (default) → pointerdown anywhere on the card lifts it.
   *   'icon'                 → layout auto-renders a `<GripVertical>`
   *                            handle in the card header. Only pressing
   *                            the handle starts a drag.
   *   'none'                 → no auto-handle. Caller must mount a
   *                            `<DataGridRowDragHandle rowId>` inside
   *                            a cell renderer / custom card slot.
   *                            Multiple handles per card are supported.
   */
  dragHandle?: 'whole-card' | 'icon' | 'none';
}
/**
 * Cards layout — responsive grid. Same data + selection + row actions
 * + context menu as the table; just rendered as cards.
 */
export declare function cardsLayout<TRow>(options?: CardsLayoutOptions<TRow>): DataGridLayout<TRow>;
//#endregion