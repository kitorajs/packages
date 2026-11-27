import { KeyValueStorage } from "../core/storage.js";
import "../core/index.js";
//#region src/react/storage.d.ts
/** Where a hook persists: left out for localStorage, `null` for memory only, or a host `KeyValueStorage` adapter. */
export type StorageOption = KeyValueStorage | null | undefined;
/** Resolves a `StorageOption` to a store, once per adapter identity. */
export declare function useStorage(option: StorageOption): KeyValueStorage;
//#endregion