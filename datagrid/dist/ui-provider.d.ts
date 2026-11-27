import { CellSelection, DataGridDensity, FilterCondition, PaginationState, SortRule } from "./types.js";
import { CellRange } from "@kitora/spreadsheet/core";
import * as React from "react";
//#region src/ui-provider.d.ts
/**
 * The visible order a cell range resolves against: data row ids top to bottom and data column ids in reading
 * order (utility columns such as the checkbox or the drag grip are not in it). A grid with `cellSelection`
 * publishes it through `setCellAxes`; the provider turns `cellSelection` into `selectedCellRange` with it.
 */
export interface DataGridCellAxes {
  rowIds: readonly string[];
  columnIds: readonly string[];
}
/** `cellSelection` resolved against `axes`: null when there is none or a corner is not visible any more. */
export declare function resolveCellRange(selection: CellSelection | null, axes: DataGridCellAxes | null): CellRange | null;
/**
 * What `useDataGridUI()` returns: the grid's UI state (search, filters, sort, page size, density, layout, columns, grouping, selection, cell range) and its setters.
 */
export interface DataGridUIContextValue {
  search: string;
  setSearch: (s: string) => void;
  /**
   * Which columns the search query targets. `null` = "use adapter
   * default". Empty array = explicitly searches nothing. Drives both
   * adapter `searchKeys` override (via DataGridQuery.searchColumnIds)
   * and per-cell highlight in the renderer.
   */
  searchColumnIds: string[] | null;
  setSearchColumnIds: (ids: string[] | null) => void;
  toggleSearchColumn: (id: string) => void;
  filters: FilterCondition[];
  setFilters: React.Dispatch<React.SetStateAction<FilterCondition[]>>;
  addFilter: (f: FilterCondition) => void;
  removeFilter: (id: string) => void;
  updateFilter: (id: string, patch: Partial<FilterCondition>) => void;
  clearFilters: () => void;
  sort: SortRule[];
  setSort: React.Dispatch<React.SetStateAction<SortRule[]>>;
  pagination: PaginationState;
  setPagination: React.Dispatch<React.SetStateAction<PaginationState>>;
  pageSize: number;
  setPageSize: (n: number) => void;
  resetPagination: () => void;
  selectedIds: string[];
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  isSelected: (id: string) => boolean;
  toggleSelected: (id: string, value?: boolean) => void;
  hiddenColumns: string[];
  setHiddenColumns: React.Dispatch<React.SetStateAction<string[]>>;
  toggleColumn: (id: string) => void;
  columnOrder: string[];
  setColumnOrder: React.Dispatch<React.SetStateAction<string[]>>;
  columnSizes: Record<string, number>;
  setColumnSizes: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  setColumnSize: (id: string, width: number) => void;
  resetColumnSizes: () => void;
  density: DataGridDensity;
  setDensity: (d: DataGridDensity | 'auto') => void;
  /** Caller's chosen mode. `'auto'` resolves to compact/comfortable based
   *  on viewport width while still surfacing the auto state. */
  densityMode: DataGridDensity | 'auto';
  layoutId: string;
  setLayoutId: (id: string) => void;
  viewId: string | null;
  setViewId: (id: string | null) => void;
  filterPickerOpen: boolean;
  setFilterPickerOpen: (open: boolean) => void;
  filterPickerInitialField: string | null;
  setFilterPickerInitialField: (id: string | null) => void;
  openFilterFor: (fieldId: string) => void;
  shortcutsHelpOpen: boolean;
  setShortcutsHelpOpen: (open: boolean) => void;
  detailRowId: string | null;
  setDetailRowId: (id: string | null) => void;
  groupByColumnId: string | null;
  setGroupByColumnId: (id: string | null) => void;
  collapsedGroups: Set<string>;
  toggleGroup: (key: string) => void;
  isGroupCollapsed: (key: string) => boolean;
  collapseAllGroups: (keys: string[]) => void;
  expandAllGroups: () => void;
  expandedRowIds: Set<string>;
  toggleRowExpansion: (id: string) => void;
  isRowExpanded: (id: string) => boolean;
  setExpandedRowIds: React.Dispatch<React.SetStateAction<Set<string>>>;
  bulkEditColumnId: string | null;
  setBulkEditColumnId: (id: string | null) => void;
  /** The selected rectangle of data cells by ids, or null. Cleared when sort, filters, search, page, page size, group-by, column order or hidden columns change. */
  cellSelection: CellSelection | null;
  setCellSelection: (next: CellSelection | null) => void;
  clearCellSelection: () => void;
  /** `cellSelection` as row and column indexes into the grid's visible data rows and columns; null when none or not visible. */
  selectedCellRange: CellRange | null;
  /** The visible order the grid publishes (null until a grid with `cellSelection` mounts). */
  cellAxes: DataGridCellAxes | null;
  /** Called by the grid with its visible data rows and columns; hosts do not need it. */
  setCellAxes: (axes: DataGridCellAxes | null) => void;
}
export interface DataGridUIProviderProps {
  /**
   * Rows per page at mount.
   * @default 20
   */
  defaultPageSize?: number;
  /**
   * Sort rules at mount.
   * @default []
   */
  defaultSort?: SortRule[];
  /**
   * Filter conditions at mount.
   * @default []
   */
  defaultFilters?: FilterCondition[];
  /**
   * Density at mount; `auto` picks compact below 768px wide and comfortable above.
   * @default "comfortable"
   */
  defaultDensity?: DataGridDensity | 'auto';
  /**
   * Id of the layout shown at mount (table, cards, kanban, media grid).
   * @default "table"
   */
  defaultLayoutId?: string;
  /**
   * Ids of the columns hidden at mount.
   * @default []
   */
  defaultHiddenColumns?: string[];
  /**
   * Column ids in their order at mount; empty keeps the `columns` order.
   * @default []
   */
  defaultColumnOrder?: string[];
  /**
   * Id of the column rows are grouped by at mount; null for no grouping.
   * @default null
   */
  defaultGroupByColumnId?: string | null;
  /** Controlled cell range (a grid with `cellSelection` on). `null` is "none"; leave it undefined to let the provider own it. */
  cellSelection?: CellSelection | null;
  /**
   * The starting cell range when uncontrolled.
   * @default null
   */
  defaultCellSelection?: CellSelection | null;
  /** Every change of the cell range, by pointer, keys or a clear, controlled or not. */
  onCellSelectionChange?: (next: CellSelection | null) => void;
  /** The data provider, grid and toolbar parts that share this UI state. */
  children: React.ReactNode;
}
/** Holds a grid's UI state (search, filters, sort, paging, density, layout, columns, selection) for every part below it. Wrap `DataGridProvider` in it. */
export declare function DataGridUIProvider({ defaultPageSize, defaultSort, defaultFilters, defaultDensity, defaultLayoutId, defaultHiddenColumns, defaultColumnOrder, defaultGroupByColumnId, cellSelection: cellSelectionProp, defaultCellSelection, onCellSelectionChange, children }: DataGridUIProviderProps): import("react/jsx-runtime").JSX.Element;
/** Reads the nearest `DataGridUIProvider`'s UI state and setters; throws outside one. */
export declare function useDataGridUI(): DataGridUIContextValue;
//#endregion