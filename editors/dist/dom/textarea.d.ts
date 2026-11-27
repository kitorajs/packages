import { TextState } from "../core/text-edits.js";
import "../core/index.js";
//#region src/dom/textarea.d.ts
/** The textarea's text and selection. */
export declare function textareaState(textarea: HTMLTextAreaElement): TextState;
/** Applies `next` to the textarea as one undoable edit and selects `next.start`–`next.end`. */
export declare function applyTextEdit(textarea: HTMLTextAreaElement, next: TextState): void;
/** Scrolls `target` to the same proportional position `source` is at (the split view's scroll sync). */
export declare function syncScrollRatio(source: HTMLElement, target: HTMLElement): void;
//#endregion