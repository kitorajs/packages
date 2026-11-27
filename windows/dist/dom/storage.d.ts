import { LayoutStore } from "../core/persist.js";
//#region src/dom/storage.d.ts
/** Default key prefix: one namespace for every Kitora windows layout on the origin. */
export declare const DEFAULT_LAYOUT_KEY_PREFIX = "kitora.windows.layout.";
/** The part of Web Storage the store uses, so `sessionStorage`, a namespaced wrapper or a test double fits. */
export type LayoutStorage = Pick<Storage, "getItem" | "setItem" | "removeItem" | "key" | "length">;
/** Options for `createLocalStorageLayoutStore`. */
export interface LocalStorageLayoutStoreOptions {
  /** Key prefix; give each desktop its own to keep their named layouts apart. */
  readonly prefix?: string;
  /** The `Storage` to use, read on every call; default `localStorage`. `sessionStorage` or a test double plug in here. */
  readonly storage?: () => LayoutStorage;
}
/**
 * A `LayoutStore` over Web Storage. A value that is not valid JSON loads as
 * the raw string, so `parseLayout` reports it ("not an object") instead of the
 * store pretending nothing was saved. A storage that throws on access (a
 * private window, a blocked site) loads as nothing and rejects saves with the
 * browser's error.
 */
export declare function createLocalStorageLayoutStore(options?: LocalStorageLayoutStoreOptions): LayoutStore;
//#endregion