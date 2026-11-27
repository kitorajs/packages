import { FilterCondition, FilterFieldDef, SearchConfig } from "../types.js";
//#region src/filters/build-where.d.ts
interface BuildWhereOpts<TWhere> {
  filters: FilterCondition[];
  fields: readonly FilterFieldDef<TWhere>[];
  search?: {
    value: string;
    config?: SearchConfig<TWhere>;
  };
}
/**
 * Merge per-field WhereInput partials into a single WhereInput.
 *
 * Strategy: shallow merge — later partials win for conflicting keys. Works
 * for the common case where each filter targets a different field;
 * conflicting filters on the same field are caller's responsibility.
 *
 * Returns `undefined` when there are no filters and no search query so
 * callers can omit `.where(...)` from their query builder cleanly.
 */
export declare function buildWhere<TWhere>({ filters, fields, search }: BuildWhereOpts<TWhere>): TWhere | undefined;
//#endregion
export {};