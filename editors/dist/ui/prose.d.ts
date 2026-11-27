//#region src/ui/prose.d.ts
/**
 * Classes for a document root and everything it holds: the rich-text editor's `.ProseMirror` and
 * the markdown preview share them, so both read the same. ui's `proseVariants({ size: "sm" })` plus
 * {@link EDITOR_ONLY_CLASS}.
 */
export declare const PROSE_CLASS: string;
/** The rich-text editor's name for {@link PROSE_CLASS} (kept for hosts that already import it). */
export declare const RICH_TEXT_PROSE_CLASS: string;
//#endregion