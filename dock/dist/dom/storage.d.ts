import { DockLayoutStore, DockStorageAdapter } from "../core/storage.js";
//#region src/dom/storage.d.ts
/** One slot in localStorage under `key`. */
export declare function localStorageAdapter(key: string): DockStorageAdapter;
/** Named layouts in localStorage, one key per name: `${prefix}${name}`. */
export declare function localStorageLayoutStore(prefix: string): DockLayoutStore;
//#endregion