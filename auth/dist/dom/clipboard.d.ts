//#region src/dom/clipboard.d.ts
/** Writes text to wherever "the clipboard" is for this host. Rejects when the write is refused. */
export interface ClipboardAdapter {
  readonly writeText: (text: string) => Promise<void>;
}
/** The default: the browser's async Clipboard API. Rejects when the API is missing (insecure origin, SSR). */
export declare const browserClipboard: ClipboardAdapter;
//#endregion