//#region src/dom/textarea.d.ts
/** Resizes `el` to its content height, at most `maxPx`. */
export declare function autoGrow(el: HTMLTextAreaElement, maxPx: number): void;
/** Collapses a grown textarea back to its natural one-row height (after a send). */
export declare function resetGrow(el: HTMLTextAreaElement): void;
//#endregion