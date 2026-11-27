import { InspectorStore } from "../core/storage.js";
//#region src/dom/storage.d.ts
/** A store under `key` in `storage` (default `localStorage` when there is one). */
export declare function webStorageInspectorStore(key: string, storage?: Storage): InspectorStore;
//#endregion