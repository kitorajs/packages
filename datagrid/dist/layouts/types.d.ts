import { DataGridColumn, DataGridDensity } from "../types.js";
import { ActionItem } from "../actions/types.js";
import { ReactNode } from "react";
//#region src/layouts/types.d.ts
/**
 * Context handed to a custom layout's `render` function. Everything a
 * layout needs to draw rows + react to load / empty / selection state.
 */
export interface LayoutCtx<TRow> {
  /** Current page rows. */
  rows: TRow[];
  /** Visible columns in user-applied order (already accounts for hide / reorder). */
  columns: readonly DataGridColumn<TRow>[];
  /** True only on the very first load when there's no data yet. */
  loading: boolean;
  /** True for any in-flight network request (initial OR re-fetch). */
  fetching: boolean;
  /** True when search / filter has reduced the result set (drives empty UX). */
  isFiltered: boolean;
  /** Stable row id (for React keys + selection). */
  getRowId: (row: TRow) => string;
  /** "compact" | "comfortable" — useful for cards / list densities. */
  density: DataGridDensity;
  /** Pre-built empty-state node. */
  emptyState: ReactNode;
  /** Pre-built loading skeleton node. */
  loadingState: ReactNode;
  selectedIds: string[];
  isSelected: (id: string) => boolean;
  toggleSelected: (id: string, value?: boolean) => void;
  onRowClick?: (row: TRow) => void;
  rowAccent?: (row: TRow) => string | undefined;
  leftActions?: (row: TRow) => ActionItem[];
  rightActions?: (row: TRow) => ActionItem[];
  rightMenuActions?: (row: TRow) => ActionItem[];
  contextMenuActions?: (row: TRow) => ActionItem[];
}
/**
 * One renderable layout. The built-in "table" layout is implicit; pass
 * extra layouts via `<DataGridView layouts>` and they'll appear in the
 * `<DataGridLayoutSwitcher>`.
 */
export interface DataGridLayout<TRow = unknown> {
  /** Stable id ("cards", "kanban", "gallery", …). Reserved: "table". */
  id: string;
  label: string;
  icon?: React.ComponentType<{
    className?: string;
  }>;
  render: (ctx: LayoutCtx<TRow>) => ReactNode;
}
//#endregion