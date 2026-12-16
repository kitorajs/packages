import { DataGridColumnMeaning } from "./column-help.js";
import { DataGridColumn, DataGridColumnGroup, SortDirection } from "../types.js";
import { DataGridPasteResult } from "./cell-clipboard.js";
import { ActionItem } from "../actions/types.js";
import { RowMenuClassNames } from "../actions/row-action-content.js";
import { DataGridMessages } from "../messages.js";
import { DataGridEditHintSetting } from "../ui-provider.js";
import { ClipboardCodec } from "@kitora/spreadsheet/core";
import * as React from "react";
//#region src/ui/data-grid.d.ts
export interface DataGridProps<TRow> {
  /** The columns to show, in their default order. */
  columns: readonly DataGridColumn<TRow>[];
  /**
   * Whether rows get a selection checkbox column.
   * @default true
   */
  selectable?: boolean;
  /**
   * Whether the header row stays at the top while the body scrolls.
   * @default true
   */
  stickyHeader?: boolean;
  /** What the body shows when there are no rows; "No rows" when omitted. */
  empty?: React.ReactNode;
  /** What the body shows on the first load, in place of the skeleton rows. */
  loading?: React.ReactNode;
  /** Called when a row is clicked, with its row. */
  onRowClick?: (row: TRow) => void;
  /** Returns extra classes for a row, from the row and its index. */
  rowClassName?: (row: TRow, idx: number) => string | undefined;
  /** Extra classes for the grid's outer element. */
  className?: string;
  /**
   * Allow drag-to-resize on column right borders.
   * @default true
   */
  enableColumnResize?: boolean;
  /**
   * Allow drag-to-reorder column headers.
   * @default true
   */
  enableColumnReorder?: boolean;
  /** Inline icon-button strip on the LEFT of each row. */
  leftActions?: (row: TRow) => ActionItem[];
  /** Inline icon-button strip on the RIGHT of each row. */
  rightActions?: (row: TRow) => ActionItem[];
  /** Ellipsis menu on the LEFT of each row. */
  leftMenuActions?: (row: TRow) => ActionItem[];
  /** Ellipsis menu on the RIGHT of each row. */
  rightMenuActions?: (row: TRow) => ActionItem[];
  /** Right-click context menu actions. Built-in Copy ID + Copy as JSON
   *  always appended unless `hideCopyHelpers`. */
  contextMenuActions?: (row: TRow) => ActionItem[];
  /**
   * Classes for the parts of every row's menu ("…") and context menu: `content` (a `max-w-*` changes the width limit,
   * 24rem within the screen by default), `item`, `icon`, `label`, `description`. Wins part by part over
   * `DataGridUIProvider rowMenuClassNames`.
   */
  rowMenuClassNames?: RowMenuClassNames;
  /**
   * Editable cells say how to edit them (`messages.editHint`): one Kitora tooltip for the grid, on pointer rest and on
   * keyboard focus of an editable cell, and the cell's accessible description. `"description"` keeps only the
   * description (no tooltip); `false` turns both off.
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
  /** Hide the built-in Copy ID / Copy as JSON in the context menu. */
  hideCopyHelpers?: boolean;
  /**
   * Use adapter-derived defaults (Duplicate / Delete from mutators) for
   * the right-side ellipsis menu AND right-click context menu when the
   * caller doesn't supply explicit `rightMenuActions` / `contextMenuActions`.
   * Caller-supplied arrays take precedence.
   * @default true
   */
  useAdapterDefaults?: boolean;
  /** Wire up "Edit" in default row actions. The adapter exposes the
   *  mutator but doesn't know what fields to edit — this hands the row
   *  to the consumer to open a form / drawer / inline edit. */
  onEditRow?: (row: TRow) => void;
  /** Stringify a row for confirm-dialog labels (default: row id). */
  rowLabel?: (row: TRow) => string;
  /**
   * Enable drag-handle column for row reorder. Defaults to whether the
   * adapter implements `moveRow` (and `bulkMoveRows` for multi-select).
   * Setting this to `false` always hides the handle even when supported.
   */
  enableRowReorder?: boolean;
  /**
   * Spreadsheet-style cell ranges (default false, so a grid keeps its markup and behaviour): the table becomes
   * a WAI-ARIA grid with one tab stop (the focused cell); press and drag, Shift-click or Shift + arrows select
   * a rectangle of data cells; Shift+Space takes the row, Mod+A every cell on the page, Escape clears the
   * range (then the row selection). Enter, F2 or a click on the focused editable cell edits it. Utility
   * columns (checkbox, drag grip, expand toggle, action slots) are never in a range, and row drag-reorder
   * starts only from the grip. The range lives in `DataGridUIProvider` (`cellSelection`, controlled or not).
   * @default false
   */
  cellSelection?: boolean;
  /**
   * With `cellSelection`: put the header labels on the first line of every copy (Mod+C and the context
   * menu's copy items). The context menu always offers "Copy with headers".
   * @default false
   */
  copyHeaders?: boolean;
  /** With `cellSelection`: how copied cells become clipboard text and pasted text becomes cells. Default the spreadsheet kit's `tsvCodec` (what Excel, Sheets and Numbers use). */
  clipboardCodec?: ClipboardCodec;
  /** With `cellSelection`: every paste's result, the cells written and the cells skipped with why (`not-editable`, `read-only`, `invalid`). */
  onPaste?: (result: DataGridPasteResult) => void;
  /**
   * Header groups above the leaf headers (MUI X's `columnGroupingModel` shape): one extra header row per
   * nesting level, each group cell spanning its visible, contiguous leaves (split into one cell per run by a
   * hidden or reordered column or a pin boundary). `columns` stays a flat list. With groups set, a column can
   * be dragged only within its innermost group. Build them with `defineColumnGroups<typeof columns>()`.
   */
  columnGroups?: readonly DataGridColumnGroup[];
}
/** The `aria-sort` value for a sortable header: its active direction, or `none` when unsorted. */
export declare function ariaSortOf(direction: 'asc' | 'desc' | undefined): 'ascending' | 'descending' | 'none';
/**
 * Core grid — header / body / row selection / column hide-show / sort
 * affordance. Filters, sort UI, pagination, and savedViews live in
 * neighbouring plug-in components that read the same providers.
 */
export declare function DataGrid<TRow>({ columns, selectable, stickyHeader, empty, loading, onRowClick, rowClassName, className, enableColumnResize, enableColumnReorder, leftActions, rightActions, leftMenuActions, rightMenuActions, contextMenuActions, rowMenuClassNames: rowMenuClassNamesProp, editHint: editHintProp, columnMeaning: columnMeaningProp, messages: messagesProp, hideCopyHelpers, useAdapterDefaults, onEditRow, rowLabel, enableRowReorder, cellSelection, copyHeaders, clipboardCodec, onPaste, columnGroups }: DataGridProps<TRow>): import("react/jsx-runtime").JSX.Element;
export interface ColumnHeaderMenuProps<TRow> {
  /** The column this menu belongs to. */
  col: DataGridColumn<TRow>;
  /** The column's active sort direction; undefined when unsorted. */
  currentDir: SortDirection | undefined;
  /** Called when "Sort ascending" is picked. */
  onSortAsc: () => void;
  /** Called when "Sort descending" is picked. */
  onSortDesc: () => void;
  /** Called when the column's sort is cleared. */
  onClearSort: () => void;
  /** Called when "Filter…" is picked. */
  onFilter: () => void;
  /** Called when "Hide column" is picked. */
  onHide: () => void;
  /** Called when "Edit selected" is picked; the item shows only for an editable column with selected rows. */
  onBulkEdit?: () => void;
  /** How many rows are selected, shown in the "Edit selected" item. */
  bulkEditCount?: number;
}
/** A column header's options menu (sort ascending or descending, clear, filter, edit selected, hide), as `<DataGrid>` draws it; public as `DataGridColumnHeaderMenu`. */
export declare function ColumnHeaderMenu<TRow>({ col, currentDir, onSortAsc, onSortDesc, onClearSort, onFilter, onHide, onBulkEdit, bulkEditCount }: ColumnHeaderMenuProps<TRow>): import("react/jsx-runtime").JSX.Element | null;
/** A sortable header's icon: up, down, or both while unsorted; public as `DataGridSortIcon`. */
export declare function SortIcon({ dir }: {
  /** The column's active sort direction; undefined shows the unsorted icon. */
  dir: SortDirection | undefined;
}): import("react/jsx-runtime").JSX.Element;
//#endregion