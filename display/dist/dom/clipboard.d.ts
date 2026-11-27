import { ClipboardAdapter } from "../core/adapters.js";
//#region src/dom/clipboard.d.ts
/** The default clipboard adapter: writes through `navigator.clipboard`, and rejects when the Clipboard API is missing or refuses. */
export declare const navigatorClipboard: ClipboardAdapter;
//#endregion