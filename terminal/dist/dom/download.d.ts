//#region src/dom/download.d.ts
/** Trigger a download of `text` named `filename`; a no-op outside a browser. */
export declare function downloadText(filename: string, text: string, mime?: string): void;
//#endregion