//#region src/dom/clipboard.d.ts
/** Copy `text`; resolves `true` on success and `false` when the clipboard is unavailable or refused. */
export declare function copyText(text: string): Promise<boolean>;
//#endregion