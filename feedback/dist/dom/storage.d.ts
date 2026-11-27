import { InboxStorage, KeyValueStorage } from "../core/inbox.js";
import "../core/index.js";
//#region src/dom/storage.d.ts
/** Persists an inbox in `storage` (default `localStorage`) under `key`. */
export declare function localInboxStorage(key: string, storage?: KeyValueStorage): InboxStorage;
//#endregion