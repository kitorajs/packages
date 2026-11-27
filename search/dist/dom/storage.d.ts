import { RecentStore } from "../core/recent.js";
//#region src/dom/storage.d.ts
/** A localStorage-backed store; falls back silently (empty list, no writes) when storage is blocked or absent (SSR). */
export declare function localRecentStore(key: string): RecentStore;
//#endregion