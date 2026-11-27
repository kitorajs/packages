import { KeyValueStorage } from "../core/storage.js";
import "../core/index.js";
//#region src/dom/storage.d.ts
/** `localStorage` under `prefix`; falls back to memory when storage is unavailable (SSR, blocked). */
export declare function localStorageAdapter(prefix?: string): KeyValueStorage;
//#endregion