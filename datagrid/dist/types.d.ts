import { DataGridColumnHelp, DataGridColumnMeaning } from "./ui/column-help.js";
import { ReactNode } from "react";
//#region src/types.d.ts
/**
 * Horizontal alignment of a column's header and cells. `start` and `end` follow the reading direction (`end` is the one for numbers: right in
 * left-to-right text, left in right-to-left text); `left` and `right` keep their physical meaning.
 */
export type ColumnAlign = 'left' | 'center' | 'right' | 'start' | 'end';
/**
 * The edge a column is pinned to. `start` and `end` follow the reading direction (the inline start and end, as MUI X's
 * pinned columns do under right to left); `left` and `right` keep their physical meaning. `left` / `start` columns are
 * drawn first, `right` / `end` columns last.
 */
export type ColumnPin = 'left' | 'right' | 'start' | 'end';
/**
 * What a cell editor hands back: `text` and `select` produce the string the
 * user typed or picked, `number` produces a number (or `null` when cleared).
 */
export type ColumnEditValue = string | number | null;
/** The editor control a column renders: its kind plus that kind's options. */
export type ColumnEditInput = {
  type: 'text';
  placeholder?: string;
} | {
  type: 'number';
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
} | {
  type: 'select';
  options: {
    value: string;
    label: string;
  }[];
};
/**
 * Inline / bulk edit config for one column, typed per row so the patch it
 * builds is a real `Partial<TRow>` that reaches `mutators.updateRow` and
 * `mutators.bulkUpdate` without a cast.
 *
 *   `read`  — pluck the current value from the row. Default: the row's own
 *             `[col.id]` property (string / number as-is, anything else
 *             stringified, missing → empty).
 *   `patch` — translate the editor's value into the row patch. Required:
 *             only the column knows which field it writes and how to narrow
 *             the editor's string / number into that field's type (a
 *             `select` over a union field must check the value is a member).
 *
 * `TRow` defaults to `unknown` so the unparameterised name still compiles.
 */
export type ColumnEditConfig<TRow = unknown> = ColumnEditInput & {
  read?: (row: TRow) => ColumnEditValue | undefined;
  patch: (value: ColumnEditValue) => Partial<TRow>;
};
/** How a column's footer aggregates the page rows: a built-in name, or a function that renders the footer from the rows. */
export type ColumnAggregator<TRow = unknown> = 'sum' | 'avg' | 'min' | 'max' | 'count' | 'countDistinct' | ((rows: TRow[]) => React.ReactNode);
/** Per-column options beyond header and cell: alignment, labels, sort and filter links, edit, pin, aggregation, search, grouping and permissions. */
export interface ColumnMeta<TRow = unknown> {
  className?: string;
  align?: ColumnAlign;
  label?: string;
  /**
   * What the column means, a sentence or two ("Where the job keeps its files"). The header shows it in Kitora's tooltip on
   * pointer hover and on keyboard focus of its label (the sort button; a column that does not sort gets a focusable label),
   * names it in `aria-describedby` so a screen reader reads it with the header, and the column menu shows it at its top
   * (the way to read it on touch). The columns panel shows it under the column's name. Text or a node. `meaning`
   * (or the grid's `columnMeaning`, or `DataGridUIProvider columnMeaning`) shows it as a help popover instead.
   */
  description?: React.ReactNode;
  /**
   * The column's longer help, drawn as a "?" button beside the header's label that opens the ui kit's `ContextualHelp`:
   * the same plain data a form field's `help` takes (`title`, `body`, `sections`, `links`, the button's `label`, how the
   * panel sits), or a node, which becomes the panel's body. The title defaults to the header text, the body to
   * `description`. The column menu shows the same at its top; the columns panel shows the body when there is no description.
   */
  help?: DataGridColumnHelp;
  /**
   * The form this column's `description` takes: `"tooltip"` (on the label), `"help"` (the help popover's body; no
   * tooltip) or `"both"`.
   * @default the grid's `columnMeaning`, else the provider's, else "tooltip" ("help" when the app turned tooltips off)
   */
  meaning?: DataGridColumnMeaning;
  sortFieldId?: string;
  filterFieldId?: string;
  hideable?: boolean;
  resizable?: boolean;
  draggable?: boolean;
  noBorderRight?: boolean;
  /**
   * Inline edit config. When set, double-click the cell to enter edit mode;
   * the bulk-edit dialog reuses it. See `ColumnEditConfig` for `read` /
   * `patch`.
   */
  edit?: ColumnEditConfig<TRow>;
  /**
   * Sticky pin: column stays visible while scrolling horizontally.
   *  - `'start'` — pinned to the inline start (the left in left-to-right text, the right in right-to-left text)
   *  - `'end'`   — pinned to the inline end
   *  - `'left'`  — pinned to the left edge in either direction
   *  - `'right'` — pinned to the right edge in either direction
   *
   * Pinned columns can't be drag-reordered (the affordance disables itself).
   */
  pin?: ColumnPin;
  /**
   * Footer aggregation. Built-in functions (`sum` / `avg` / `min` / `max` /
   * `count` / `countDistinct`) read `row[id]` unless `aggregateRead` is
   * supplied. For anything else, pass a function — it receives the current
   * page rows and returns a `ReactNode`.
   */
  aggregate?: ColumnAggregator<TRow>;
  /** Override how the built-in aggregator extracts the column's numeric value. */
  aggregateRead?: (row: TRow) => number | null | undefined;
  /** Show in the Group-by dropdown. Default: false unless the column has
   *  a `sortFieldId` (typical proxy for "this is an enum-y field"). */
  groupable?: boolean;
  /**
   * Mark this column as a search target. The `<DataGridSearchColumns>`
   * popover lists every column where `searchable: true`; the user can
   * narrow which of those are active. When the runtime selection
   * includes this column, its cell output is auto-wrapped in
   * `<DataGridHighlight>` to highlight the live query.
   */
  searchable?: boolean;
  /** Custom search-text extractor for this column. Defaults to `String(row[col.id])`. */
  searchValue?: (row: TRow) => string;
  /** Custom group key. Default: `String(row[col.id])`. */
  groupValue?: (row: TRow) => string;
  /** Custom group header label. Default: the group key. */
  groupLabel?: (key: string, rows: TRow[]) => React.ReactNode;
  /**
   * Row-context permissions. When `canRead(row) === false`, the cell
   * renders a placeholder ("—") instead of `cell(row)`. When
   * `canEdit(row) === false`, inline-edit + bulk-edit fall back to
   * read-only for that row even though the adapter implements
   * `updateRow`. Default: both `true`.
   */
  canRead?: (row: TRow) => boolean;
  canEdit?: (row: TRow) => boolean;
  /**
   * The text this column's cell copies as (a grid with `cellSelection`, Mod+C or the context menu's copy
   * items). Default: `meta.edit.read(row)` when the column has `edit`, else the row's own `[col.id]` field,
   * else `meta.searchValue(row)`, else empty. A cell hidden by `canRead` copies as empty whatever this says.
   */
  copyValue?: (row: TRow) => string;
}
/** A column's header: plain text, or a function that renders it. */
export type ColumnHeader = string | (() => ReactNode);
/**
 * A header that spans several columns (`columnGroups` on `DataGrid` / `DataGridVirtual`), MUI's
 * `columnGroupingModel` shape: `children` are column ids (leaves) or nested groups. `columns` stays a flat list,
 * so column order, visibility, sizes, pinning, saved views, CSV export and bulk edit are unchanged; each group
 * cell spans its visible, contiguous leaves. `description` shows as the group label's tooltip on hover and keyboard
 * focus (the label becomes a tab stop) and is named in the cell's `aria-describedby`, like a column's `meta.description`. `Id` narrows the leaves to the grid's column ids (see `defineColumnGroups`).
 */
export interface DataGridColumnGroup<Id extends string = string> {
  id: string;
  header: ColumnHeader;
  children: readonly (Id | DataGridColumnGroup<Id>)[];
  description?: string;
  /** The group's longer help, a "?" beside its label (the same data as a column's `meta.help`). */
  help?: DataGridColumnHelp;
  /** The form the group's `description` takes, like a column's `meta.meaning`. @default the grid's `columnMeaning`, else the provider's, else "tooltip" */
  meaning?: DataGridColumnMeaning;
  className?: string;
}
/** Renders one cell of a column from its row and the row's index on the page. */
export type ColumnCell<TRow> = (row: TRow, rowIndex: number) => ReactNode;
/** One grid column: its id, header, cell renderer, size limits and `meta` options. */
export interface DataGridColumn<TRow> {
  id: string;
  header: ColumnHeader;
  cell: ColumnCell<TRow>;
  size?: number;
  minSize?: number;
  maxSize?: number;
  meta?: ColumnMeta<TRow>;
}
/** A sort order: ascending or descending. */
export type SortDirection = 'asc' | 'desc';
/** One active sort: the sort field's id and its direction. */
export interface SortRule {
  fieldId: string;
  direction: SortDirection;
}
/** A field the user can sort by, with its label and the directions it offers (both when omitted). */
export interface SortOption<TFieldId extends string = string> {
  fieldId: TFieldId;
  label: string;
  directions?: SortDirection[];
}
/** A comparison a filter condition applies to its field's value. */
export type FilterOperator = 'eq' | 'neq' | 'contains' | 'notContains' | 'startsWith' | 'endsWith' | 'gt' | 'gte' | 'lt' | 'lte' | 'between' | 'in' | 'notIn' | 'isNull' | 'isNotNull' | 'is' | 'isNot';
/** One active filter: the field it targets, the operator and the value, plus display labels for relation values. */
export interface FilterCondition {
  id: string;
  fieldId: string;
  operator: FilterOperator;
  value: unknown;
  /** Display labels for relation values (id → label). Survives URL roundtrips. */
  labels?: Record<string, string>;
}
/** Per-field-type condition narrowing — used by `toWhere` callbacks. */
type TypedCondition<Op extends FilterOperator, V> = {
  id: string;
  fieldId: string;
  operator: Op;
  value: V;
};
/** A text field's condition, as passed to its `toWhere`: a string match, or a null check. */
export type TextFilterCondition = TypedCondition<'contains' | 'notContains' | 'eq' | 'neq' | 'startsWith' | 'endsWith', string> | TypedCondition<'isNull' | 'isNotNull', null>;
/** A number field's condition, as passed to its `toWhere`: a comparison, a `between` pair, or a null check. */
export type NumberFilterCondition = TypedCondition<'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte', number> | TypedCondition<'between', [number, number]> | TypedCondition<'isNull' | 'isNotNull', null>;
/** A boolean field's condition, as passed to its `toWhere`. */
export type BooleanFilterCondition = TypedCondition<'is' | 'isNot', boolean>;
/** A select field's condition, as passed to its `toWhere`: one value or a list of values. */
export type SelectFilterCondition = TypedCondition<'eq' | 'neq', string> | TypedCondition<'in' | 'notIn', string[]>;
/** A multi-select field's condition, as passed to its `toWhere`: a list of values. */
export type MultiSelectFilterCondition = TypedCondition<'in' | 'notIn', string[]>;
/** A relation field's condition, as passed to its `toWhere`: one related id or a list of ids. */
export type RelationFilterCondition = TypedCondition<'eq' | 'neq', string> | TypedCondition<'in' | 'notIn', string[]>;
/** A multi-relation field's condition, as passed to its `toWhere`: a list of related ids. */
export type RelationMultiFilterCondition = TypedCondition<'in' | 'notIn', string[]>;
/** A date field's condition, as passed to its `toWhere`: an ISO date compared with the field. */
export type DateFilterCondition = TypedCondition<'eq' | 'gt' | 'gte' | 'lt' | 'lte', string>;
/** ISO 8601 from/to + optional preset id (`last_7d`, `today`, etc.). */
export interface DateRangeValue {
  from: string | null;
  to: string | null;
  preset?: string | null;
}
/** A date-range field's condition, as passed to its `toWhere`: a from/to range. */
export type DateRangeFilterCondition = TypedCondition<'between', DateRangeValue>;
/** One choice in a select, multi-select or relation filter: its value, label and optional icon. */
export interface FilterOption {
  value: string;
  label: string;
  icon?: React.ComponentType<{
    className?: string;
  }>;
}
/** Loads relation filter options that match the typed query. */
export type LoadOptionsFn = (query: string) => Promise<FilterOption[]>;
interface BaseFilterField<TWhere, TCond = FilterCondition, TId extends string = string> {
  id: TId;
  label: string;
  icon?: React.ComponentType<{
    className?: string;
  }>;
  group?: string;
  operators?: FilterOperator[];
  /**
   * Translate a typed condition into a partial WhereInput. Engine merges
   * partials shallowly into a single TWhere.
   */
  toWhere: (cond: TCond) => Partial<TWhere>;
}
/** A free-text filter field. */
export type TextFilterField<TWhere, TId extends string = string> = BaseFilterField<TWhere, TextFilterCondition, TId> & {
  type: 'text';
  placeholder?: string;
};
/** A numeric filter field. */
export type NumberFilterField<TWhere, TId extends string = string> = BaseFilterField<TWhere, NumberFilterCondition, TId> & {
  type: 'number';
  placeholder?: string;
};
/** A yes/no filter field, with optional labels for the two values. */
export type BooleanFilterField<TWhere, TId extends string = string> = BaseFilterField<TWhere, BooleanFilterCondition, TId> & {
  type: 'boolean';
  trueLabel?: string;
  falseLabel?: string;
};
/** A filter field that picks one value from a fixed list of options. */
export type SelectFilterField<TWhere, TId extends string = string> = BaseFilterField<TWhere, SelectFilterCondition, TId> & {
  type: 'select';
  options: FilterOption[];
};
/** A filter field that picks several values from a fixed list of options. */
export type MultiSelectFilterField<TWhere, TId extends string = string> = BaseFilterField<TWhere, MultiSelectFilterCondition, TId> & {
  type: 'multi-select';
  options: FilterOption[];
};
/** A filter field that picks one related record, with options loaded as the user types. */
export type RelationFilterField<TWhere, TId extends string = string> = BaseFilterField<TWhere, RelationFilterCondition, TId> & {
  type: 'relation';
  loadOptions: LoadOptionsFn;
  resolveLabel?: (value: string) => string | Promise<string>;
  searchPlaceholder?: string;
};
/** A filter field that picks several related records, with options loaded as the user types. */
export type RelationMultiFilterField<TWhere, TId extends string = string> = BaseFilterField<TWhere, RelationMultiFilterCondition, TId> & {
  type: 'relation-multi';
  loadOptions: LoadOptionsFn;
  resolveLabel?: (value: string) => string | Promise<string>;
  searchPlaceholder?: string;
};
/** A filter field that compares against one date. */
export type DateFilterField<TWhere, TId extends string = string> = BaseFilterField<TWhere, DateFilterCondition, TId> & {
  type: 'date';
};
/** A filter field that matches a from/to date range, with optional quick presets. */
export type DateRangeFilterField<TWhere, TId extends string = string> = BaseFilterField<TWhere, DateRangeFilterCondition, TId> & {
  type: 'date-range';
  showPresets?: boolean;
};
/** Any filter field definition; its `type` picks the control and the condition shape its `toWhere` receives. */
export type FilterFieldDef<TWhere = unknown, TId extends string = string> = TextFilterField<TWhere, TId> | NumberFilterField<TWhere, TId> | BooleanFilterField<TWhere, TId> | SelectFilterField<TWhere, TId> | MultiSelectFilterField<TWhere, TId> | RelationFilterField<TWhere, TId> | RelationMultiFilterField<TWhere, TId> | DateFilterField<TWhere, TId> | DateRangeFilterField<TWhere, TId>;
/** The `type` of a filter field: which control it renders. */
export type FilterFieldType = FilterFieldDef<unknown>['type'];
/** Search config — translates a free-text query into a partial WhereInput. */
export interface SearchConfig<TWhere> {
  placeholder?: string;
  toWhere: (query: string) => Partial<TWhere>;
  /**
   * Milliseconds the grid's search boxes wait after the last keystroke before the query reaches the adapter
   * (`searchDebounceOf`). Emptying the box always applies at once.
   * @default 300, or 0 for `createInMemoryAdapter` (its rows are already in the browser)
   */
  debounce?: number;
}
/** The search debounce of an adapter that calls a server: long enough that typing a word sends one request. */
export declare const DEFAULT_SEARCH_DEBOUNCE_MS = 300;
/** The one place every search box of the grid reads its debounce from: the adapter's `search.debounce`, else 300 ms. */
export declare function searchDebounceOf(search: Pick<SearchConfig<unknown>, 'debounce'> | undefined): number;
type ConditionForType<T extends FilterFieldType> = T extends 'text' ? TextFilterCondition : T extends 'number' ? NumberFilterCondition : T extends 'boolean' ? BooleanFilterCondition : T extends 'select' ? SelectFilterCondition : T extends 'multi-select' ? MultiSelectFilterCondition : T extends 'relation' ? RelationFilterCondition : T extends 'relation-multi' ? RelationMultiFilterCondition : T extends 'date' ? DateFilterCondition : T extends 'date-range' ? DateRangeFilterCondition : never;
type NarrowedConditionForField<F extends {
  id: string;
  type: FilterFieldType;
}> = Omit<ConditionForType<F['type']>, 'fieldId'> & {
  fieldId: F['id'];
};
/** The filter condition union for a tuple of field definitions, each narrowed to its field's id and type. */
export type FilterConditionFor<Fields extends readonly {
  id: string;
  type: FilterFieldType;
}[]> = Fields extends readonly (infer F)[] ? F extends {
  id: string;
  type: FilterFieldType;
} ? NarrowedConditionForField<F> : never : never;
/** A sort rule whose `fieldId` is narrowed to the ids of a tuple of sort options. */
export type SortRuleFor<Opts extends readonly {
  fieldId: string;
}[]> = {
  fieldId: Opts[number]['fieldId'];
  direction: SortDirection;
};
/** The union of field ids in a tuple of filter field definitions. */
export type FilterFieldId<Fields extends readonly {
  id: string;
}[]> = Fields[number]['id'];
/** The union of field ids in a tuple of sort options. */
export type SortFieldId<Opts extends readonly {
  fieldId: string;
}[]> = Opts[number]['fieldId'];
/**
 * One data cell, by ids rather than positions: a row id (`getRowId`) and a column id. Ids survive a
 * re-render and a refetch, where an index would point at another row; the grid resolves them against the
 * current visible row and column order into a spreadsheet `CellRange`.
 */
export interface CellRef {
  rowId: string;
  columnId: string;
}
/**
 * A rectangle of data cells (`cellSelection` on `DataGrid`): `anchor` is where it started (a press, or the
 * cell focused before Shift + arrows), `focus` the opposite corner, which is also the focused cell. A single
 * focused cell is `anchor` and `focus` at the same cell.
 */
export interface CellSelection {
  anchor: CellRef;
  focus: CellRef;
}
/** Which way a cursor page step goes. */
export type PaginationDirection = 'forward' | 'backward';
export interface PaginationState {
  /** Which way the last page step went. */
  direction: PaginationDirection;
  /** The cursor of the current page; null on the first page. */
  cursor: string | null;
  /** 1-indexed display only. */
  page: number;
}
/** Relay-style page info an adapter returns: whether more pages exist each way and the edge cursors. */
export interface PageInfo {
  hasNextPage?: boolean | null;
  hasPreviousPage?: boolean | null;
  startCursor?: string | null;
  endCursor?: string | null;
}
/** One sort as the adapter's query receives it: the field and an upper-case direction. */
export interface QueryOrderBy {
  direction: 'ASC' | 'DESC';
  field: string;
}
/** What the grid asks an adapter for: the merged where, the order, and cursor or offset paging. */
export interface QueryArgs<TWhere = unknown> {
  where: TWhere | undefined;
  orderBy: QueryOrderBy[];
  first?: number | null;
  last?: number | null;
  after?: string | null;
  before?: string | null;
  offset?: number | null;
  limit?: number | null;
}
/** Legacy-friendly query shape — also passes raw search/filters/sort for
 *  adapters that prefer to translate themselves (in-memory, simple). */
export interface DataGridQuery<TWhere = unknown> extends QueryArgs<TWhere> {
  search: string;
  /**
   * Optional UI-controlled override for which columns the adapter should
   * search. When present + non-empty, takes precedence over the adapter's
   * own default `searchKeys`. Each entry is a column id from the grid.
   * Empty array = "no columns selected" → adapter should treat as no-op.
   * Undefined = "use adapter default".
   */
  searchColumnIds?: string[];
  filters: FilterCondition[];
  sort: SortRule[];
}
/** One page an adapter returns: its rows, page info and, when known, the total row count. */
export interface DataGridResult<TRow> {
  rows: TRow[];
  pageInfo: PageInfo;
  totalCount?: number | null;
}
/** Row height and padding of the grid. */
export type DataGridDensity = 'compact' | 'comfortable';
/** A named, stored grid state (search, filters and sort) the user can switch back to. */
export interface SavedView {
  id: string;
  name: string;
  icon?: string;
  isDefault?: boolean;
  isFavorite?: boolean;
  isBuiltin?: boolean;
  state: {
    search: string;
    filters: FilterCondition[];
    sort: SortRule[];
  };
  createdAt: string;
  updatedAt: string;
}
/** A saved view whose filters and sort are narrowed to the grid's own field and sort tuples. */
export type TypedSavedView<Fields extends readonly {
  id: string;
  type: FilterFieldType;
}[], Opts extends readonly {
  fieldId: string;
}[]> = Omit<SavedView, 'state'> & {
  state: {
    search: string;
    filters: FilterConditionFor<Fields>[];
    sort: SortRuleFor<Opts>[];
  };
};
//#endregion
export {};