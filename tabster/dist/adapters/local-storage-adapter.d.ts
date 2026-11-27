import { TabsterAdapter } from "../types.js";
//#region src/adapters/local-storage-adapter.d.ts
/** Options for {@link createLocalStorageAdapter}. */
export interface LocalStorageAdapterOptions {
  /**
   * Storage key. Auto-prefixed with `tabster:` if it doesn't already
   * start with `tabster:` so namespacing is hard to forget.
   */
  key: string;
  /**
   * Custom `Storage` instance. Defaults to `window.localStorage`.
   * Override to use `sessionStorage` or a polyfill.
   */
  storage?: Storage;
  /**
   * Called when load / save raises (quota exceeded, private mode,
   * malformed JSON). Default: log a warning.
   */
  onError?: (err: unknown, op: 'load' | 'save' | 'clear') => void;
}
/** A Tabster adapter that saves the snapshot as JSON under a `tabster:`-prefixed key in `localStorage` (or the `storage` you pass); SSR safe, storage errors go to `onError`. */
export declare function createLocalStorageAdapter(opts: LocalStorageAdapterOptions): TabsterAdapter;
//#endregion