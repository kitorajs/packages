import { ArrayApi, RemoveGuard } from "./store.js";
//#region src/core/integrity.d.ts
/** What happens to referencing rows when a referenced row is removed. */
export declare const REFERENCE_ACTIONS: {
  readonly block: "block";
  readonly cascade: "cascade";
  readonly nullify: "nullify";
};
/** What removing a referenced row does to rows that reference it: `block` it, `cascade` the removal, or `nullify` their keys. */
export type ReferenceAction = (typeof REFERENCE_ACTIONS)[keyof typeof REFERENCE_ACTIONS];
/** One referencing array and the keys of its rows that hold a referenced id. */
export interface ReferenceSource {
  /** Path of the referencing array (`edges`). */
  array: string;
  /** Row keys that hold the id (`["from", "to"]`). */
  keys: readonly string[];
  /** Plural noun for the block message (default: the array's last path segment). */
  noun?: string;
}
/** Options of a reference guard: which arrays point at a row's id and what removing that row does to them. */
export interface ReferenceGuardOptions {
  /** Key of the referenced row's id (`id`). */
  idKey: string;
  refs: readonly ReferenceSource[];
  action: ReferenceAction;
  /**
   * The block message. Default: `“<label>” is used by <n> <noun>`, where label
   * is the row's `labelKey` value (default `label`, then `name`, then the id).
   */
  message?: (args: {
    id: string;
    label: string;
    count: number;
    noun: string;
  }) => string;
  /** Row key read for the default message's label. */
  labelKey?: string;
}
/**
 * The store surface the guard needs, untyped by path because a guard is
 * configured with plain strings. A `FormStore<T>` is assignable (method
 * parameters are bivariant), like `PluginStore`.
 */
export interface ReferenceStore {
  getValues(): unknown;
  setValue(path: string, value: unknown): void;
  array(path: string): Pick<ArrayApi<unknown>, "remove">;
}
/** Default block message (see {@link ReferenceGuardOptions.message}). */
export declare const defaultReferenceMessage: ({ label, count, noun }: {
  label: string;
  count: number;
  noun: string;
}) => string;
/**
 * A {@link RemoveGuard} that keeps references between arrays consistent. The
 * row's id is read from `idKey`; a row with no id is never referenced.
 */
export declare function referenceGuard(store: ReferenceStore, opts: ReferenceGuardOptions): RemoveGuard;
//#endregion