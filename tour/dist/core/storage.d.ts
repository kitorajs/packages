//#region src/core/storage.d.ts
/** A key-value store of strings. Synchronous on purpose: a remote store caches and writes behind. */
export interface KeyValueStorage {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}
/** An in-memory store: the SSR and test default, and what a host passes to opt out of persistence. */
export declare function memoryStorage(initial?: Readonly<Record<string, string>>): KeyValueStorage;
/** Parses JSON without throwing; `undefined` when the text is missing or not JSON. */
export declare function safeJson(text: string | null): unknown;
/** Narrowing helper for parsed snapshots: a plain object. */
export declare function isRecord(value: unknown): value is Record<string, unknown>;
/** A stored list of ids (seen announcements, dismissed beacons); anything else reads as empty. */
export declare function parseIdList(text: string | null): readonly string[];
/** The list with `id` added once (order kept, so the oldest stays first). */
export declare function addId(list: readonly string[], id: string): readonly string[];
//#endregion