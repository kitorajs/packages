import { BuilderStorage } from "../core/adapters.js";
import "../core/index.js";
//#region src/dom/io.d.ts
/** Save `text` as a file download. */
export declare function downloadText(text: string, fileName: string, mimeType?: string): void;
/** Copy `text` to the clipboard; resolves false when the browser refuses (no permission, insecure origin). */
export declare function copyText(text: string): Promise<boolean>;
/**
 * `BuilderStorage` over `window.localStorage` under `key`. A private window or
 * blocked site data can refuse storage: `load` then answers null and `save`
 * throws an Error whose message says so, for the host to show.
 */
export declare function localStorageAdapter(key: string): BuilderStorage;
//#endregion