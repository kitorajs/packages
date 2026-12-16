import { DataGridColumnMeaning } from "./column-help.js";
import { DataGridColumn, DataGridColumnGroup } from "../types.js";
import { DataGridPasteResult } from "./cell-clipboard.js";
import { ActionItem } from "../actions/types.js";
import { RowMenuClassNames } from "../actions/row-action-content.js";
import { DataGridMessages } from "../messages.js";
import { DataGridEditHintSetting } from "../ui-provider.js";
import { ClipboardCodec } from "@kitora/spreadsheet/core";
import * as React from "react";
//#region src/ui/data-grid-virtual.d.ts
export interface DataGridVirtualProps<TRow> {
  /** The columns to show, in their default order. */
  columns: readonly DataGridColumn<TRow>[];
  /** Scroll-container height. Required for virt math. */
  height: number | string;
  /**
   * Row height in px.
   * @default 40
   */
  rowHeight?: number;
  /**
   * Group-header height in px (only when `groupBy` is set).
   * @default 32
   */
  groupHeaderHeight?: number;
  /** Group rows by a key extractor. Adds sticky group headers + counts. */
  groupBy?: (row: TRow) => string;
  /** Translate a group key to a header label (default: the key). */
  groupLabel?: (key: string, rows: TRow[]) => React.ReactNode;
  /**
   * Show selection checkboxes.
   * @default true
   */
  selectable?: boolean;
  /** Click handler — typically `(r) => setDetailRowId(getRowId(r))`. */
  onRowClick?: (row: TRow) => void;
  /** Inline icon-button strip on the LEFT of each row. */
  leftActions?: (row: TRow) => ActionItem[];
  /** Inline icon-button strip on the RIGHT of each row. */
  rightActions?: (row: TRow) => ActionItem[];
  /** Right-side ellipsis menu. Falls back to adapter-derived defaults. */
  rightMenuActions?: (row: TRow) => ActionItem[];
  /** Right-click context menu actions. */
  contextMenuActions?: (row: TRow) => ActionItem[];
  /**
   * Classes for the parts of every row's menu ("…") and context menu: `content` (a `max-w-*` changes the width limit,
   * 24rem within the screen by default), `item`, `icon`, `label`, `description`. Wins part by part over
   * `DataGridUIProvider rowMenuClassNames`.
   */
  rowMenuClassNames?: RowMenuClassNames;
  /**
   * With `cellSelection` (the virtual grid edits cells only then): editable cells say how to edit them
   * (`messages.editHint`), one Kitora tooltip for the grid on pointer rest and keyboard focus, and the cell's
   * accessible description. `"description"` keeps only the description (no tooltip); `false` turns both off.
   * @default the `DataGridUIProvider`'s `editHint`, else true ("description" when the app turned tooltips off with `UIDefaultsProvider iconButton={{ name: "label" }}`)
   */
  editHint?: DataGridEditHintSetting;
  /**
   * The form a column's meaning (`meta.description`, a group's `description`) takes in this grid's headers: `"tooltip"`
   * (on the label), `"help"` (the body of a "?" help popover beside the label; no tooltip) or `"both"`. A column's
   * `meta.meaning` wins.
   * @default the `DataGridUIProvider`'s `columnMeaning`, else "tooltip" ("help" when the app turned tooltips off with `UIDefaultsProvider iconButton={{ name: "label" }}`)
   */
  columnMeaning?: DataGridColumnMeaning;
  /** The grid's own words (`editHint`, `columnHelp`, ...), key by key over `DataGridUIProvider messages`. */
  messages?: Partial<DataGridMessages>;
  /**
   * Use adapter-derived defaults for right menu + context menu.
   * @default true
   */
  useAdapterDefaults?: boolean;
  /** Wire up "Edit" in default row actions. */
  onEditRow?: (row: TRow) => void;
  /** Stringify a row for confirm-dialog labels. */
  rowLabel?: (row: TRow) => string;
  /** Per-row accent — paints a 2px left border. */
  rowAccent?: (row: TRow) => 'success' | 'warn' | 'danger' | undefined;
  /**
   * Enable drag-to-reorder on the DnD kit (pointer, touch long-press,
   * and Space + arrows on the grip in `icon` mode; the kit auto-scrolls
   * the pane near its edges). Source row fades; a clone follows the
   * cursor (a stack with a count badge for a batch). Selection-aware. Auto-dispatches via
   * `mutators.bulkMoveRows` / `mutators.moveRow`. Auto-hides drag
   * handlers when the adapter implements neither. Default `false`.
   *
   * Caveat — virt recycles DOM nodes; only currently-rendered rows
   * are valid drop targets.
   */
  enableRowReorder?: boolean;
  /**
   * Where the drag gesture originates:
   *   'icon' (default) → renders a `<GripVertical>` in a leftmost
   *                       grip column. Only pressing the handle drags.
   *   'whole-row'      → pointerdown anywhere on the row drags. Click
   *                       /  selection / row open all rely on the kit's
   *                       3px mouse threshold to disambiguate from click.
   *   'none'           → no auto-handle. Caller must mount a
   *                       `<DataGridRowDragHandle rowId>` inside a
   *                       cell renderer / `leftActions` / etc.
   * @default "icon"
   */
  dragHandle?: 'icon' | 'whole-row' | 'none';
  /** Extra classes for the grid's outer container. */
  className?: string;
  /**
   * Spreadsheet-style cell ranges, as on `DataGrid` (default false): the list becomes a WAI-ARIA grid with one
   * tab stop and `aria-rowindex` / `aria-colindex` on every row and cell (not every row is in the DOM); the
   * range, keys, copy, paste and undo work on rows outside the window too, and a key that moves the focus
   * past the window scrolls the row in. Editable columns (`meta.edit`) edit in place.
   * @default false
   */
  cellSelection?: boolean;
  /**
   * With `cellSelection`: the header labels on the first line of every copy.
   * @default false
   */
  copyHeaders?: boolean;
  /** With `cellSelection`: the clipboard codec (default the spreadsheet kit's `tsvCodec`). */
  clipboardCodec?: ClipboardCodec;
  /** With `cellSelection`: every paste's result. */
  onPaste?: (result: DataGridPasteResult) => void;
  /** Header groups above the leaf headers, as on `DataGrid` (no column drag here, so no reorder rule). */
  columnGroups?: readonly DataGridColumnGroup[];
}
/** A virtualized table that renders only the rows in view, for long lists and grouped lists in one scroll; fixed row height. */
export declare function DataGridVirtual<TRow>({ columns, height, rowHeight, groupHeaderHeight, groupBy, groupLabel, selectable, onRowClick, leftActions, rightActions, rightMenuActions, contextMenuActions, rowMenuClassNames: rowMenuClassNamesProp, editHint: editHintProp, columnMeaning: columnMeaningProp, messages: messagesProp, useAdapterDefaults, onEditRow, rowLabel, rowAccent, enableRowReorder, dragHandle, className, cellSelection, copyHeaders, clipboardCodec, onPaste, columnGroups }: DataGridVirtualProps<TRow>): import("react/jsx-runtime").JSX.Element;
//#endregion