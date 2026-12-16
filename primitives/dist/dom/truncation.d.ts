//#region src/dom/truncation.d.ts
/**
 * Which way a box cuts its text: `inline` for one line with an ellipsis (`text-overflow: ellipsis`, the width is
 * measured), `block` for a box clamped to a number of lines (`line-clamp`, the height is measured).
 */
export type TruncationAxis = "inline" | "block";
/**
 * Whether `element` hides part of its content: its scroll size is larger than its box on `axis`. A single-line box is
 * measured on its width only, because glyphs in a tight line height overflow it vertically by a pixel or two without
 * hiding any text. Returns `false` for a box with no layout (detached, `display: none`, a test without layout).
 */
export declare function isTruncated(element: HTMLElement, axis?: TruncationAxis): boolean;
/**
 * Call `onChange` with whether `element` is truncated now, and again whenever that changes: when it is resized and
 * when its text changes (a label renamed in place keeps its box's size but not its text's). Returns the function that
 * stops it. Without `ResizeObserver` or `MutationObserver` (an old browser, a test) only the first reading is made.
 */
export declare function observeTruncation(element: HTMLElement, onChange: (truncated: boolean) => void, axis?: TruncationAxis): () => void;
//#endregion