import { DataGridColumn, DataGridColumnGroup, FilterFieldDef, SortOption } from "./types.js";
//#region src/define.d.ts
/**
 * Identity helper that preserves literal types for column ids — so column
 * lookups and visibility maps autocomplete actual id strings.
 */
export declare function defineColumns<TRow>(): <const C extends readonly DataGridColumn<TRow>[]>(columns: C) => C;
/**
 * Identity helper for filter field tuples — preserves literal `id` + `type`
 * unions so SavedView filter conditions, header-menu lookups, etc.
 * autocomplete the real values.
 *
 * Generic shape mirrors the reference's `ServerDataTable`:
 *   defineFilterFields<TWhere>()([...])  // backend WhereInput parameterized
 *   defineFilterFields()([...])           // unknown WhereInput (in-memory etc.)
 */
export declare function defineFilterFields<TWhere = unknown>(): <const F extends readonly FilterFieldDef<TWhere>[]>(fields: F) => F;
/** Identity helper for sort options — preserves literal `fieldId` union. */
export declare function defineSortOptions<TFieldId extends string = string>(): <const S extends readonly SortOption<TFieldId>[]>(options: S) => S;
/**
 * Identity helper for `columnGroups`: leaf ids autocomplete from (and are checked against) the column
 * definitions. `defineColumnGroups<typeof columns>()([{ id: 'name', header: 'Name', children: ['first', 'last'] }])`.
 */
export declare function defineColumnGroups<TColumns extends readonly {
  id: string;
}[]>(): <const G extends readonly DataGridColumnGroup<TColumns[number]["id"]>[]>(groups: G) => G;
//#endregion