//#region src/dom/clipboard.d.ts
/**
 * What `bindClipboard` routes the clipboard to: the `SpreadsheetStore` satisfies it as is, and the datagrid's
 * cell clipboard is another. `copy` returns the clipboard text (`cut` is true for a cut event), or `null` when
 * there is nothing to copy, which leaves the event to the browser. `paste` takes the clipboard text; returning
 * `false` says it took nothing (a read-only grid, say), which also leaves the event to the browser.
 */
export interface ClipboardTarget {
  copy(cut: boolean): string | null;
  paste(text: string): void | boolean;
}
/** Route the document's copy / cut / paste to `target` while `owns()` is true. Returns the cleanup. */
export declare function bindClipboard(doc: Document, target: ClipboardTarget, owns: () => boolean): () => void;
//#endregion