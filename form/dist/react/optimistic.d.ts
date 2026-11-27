import { OptimisticEntry, OptimisticList } from "../core/optimistic.js";
import "../core/index.js";
//#region src/react/optimistic.d.ts
/** The list's current rows (pending ones flagged); re-renders on every change. */
export declare function useOptimisticList<Item>(list: OptimisticList<Item>): ReadonlyArray<OptimisticEntry<Item>>;
//#endregion