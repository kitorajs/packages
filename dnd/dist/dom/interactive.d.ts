//#region src/dom/interactive.d.ts
/**
 * Elements that own their own pointer behaviour. `button` is here because a
 * button inside a card (delete, menu) must click, not drag; a draggable that
 * is itself a button is excluded by the boundary rule above.
 */
export declare const INTERACTIVE_SELECTOR: string;
/**
 * True when a press whose composed path is `path` (innermost first) hits an
 * interactive element strictly inside `boundary` (the draggable or its handle).
 * Elements outside the boundary never count.
 */
export declare function pressHitsInteractive(path: readonly Element[], boundary: Element): boolean;
//#endregion