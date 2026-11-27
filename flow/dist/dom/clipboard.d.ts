import { FlowClipboard } from "../core/clipboard.js";
//#region src/dom/clipboard.d.ts
/** Wraps `inner` (default: a memory clipboard) and best-effort writes JSON to `navigator.clipboard` on every copy. */
export declare function withSystemClipboard<D>(inner?: FlowClipboard<D>): FlowClipboard<D>;
//#endregion