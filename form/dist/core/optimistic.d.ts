import { SubmitContext } from "./store.js";
//#region src/core/optimistic.d.ts
/** One row as shown: the item and whether the server has yet to confirm it. */
export interface OptimisticEntry<Item> {
  item: Item;
  pending: boolean;
}
/** The slice of a submit's context a change needs (the `ctx` a submit handler gets). */
export type OptimisticContext = Pick<SubmitContext, "optimistic">;
/** Options of {@link createOptimisticList}. */
export interface OptimisticListOptions<Item> {
  /** Stable identity of an item (a temp id for one not yet saved). */
  key: (item: Item) => string;
}
/** A host-owned list that shows submitted changes at once and rolls each back if its submit fails. */
export interface OptimisticList<Item> {
  /** The rows to render (stable reference between changes). */
  get(): ReadonlyArray<OptimisticEntry<Item>>;
  subscribe(listener: () => void): () => void;
  /** Show `item` at the end now (pending); rolled back if the submit fails. Returns its key for {@link OptimisticList.confirm}. */
  add(ctx: OptimisticContext, item: Item): string;
  /** Patch the item with `key` now (pending); the previous item comes back if the submit fails. */
  update(ctx: OptimisticContext, key: string, patch: Partial<Item>): void;
  /** Hide the item with `key` now; it returns to its position if the submit fails. */
  remove(ctx: OptimisticContext, key: string): void;
  /** The server accepted the change to `key`: clear pending, and swap in the saved item (a real id) when given. */
  confirm(key: string, saved?: Item): void;
  /** Replace everything with server truth (a refetch); nothing pending. */
  set(items: readonly Item[]): void;
}
/** Create an optimistic list seeded with the items the page already shows. */
export declare function createOptimisticList<Item>(initial: readonly Item[], opts: OptimisticListOptions<Item>): OptimisticList<Item>;
//#endregion