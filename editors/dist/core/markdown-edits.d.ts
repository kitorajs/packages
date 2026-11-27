import { MarkdownCommandId } from "./commands.js";
import { TextState } from "./text-edits.js";
//#region src/core/markdown-edits.d.ts
/** Where the preview sits. */
export declare const MARKDOWN_VIEWS: readonly ["write", "split", "preview"];
/** Markdown editor layout: source only, source beside preview, or preview only. */
export type MarkdownView = (typeof MARKDOWN_VIEWS)[number];
/** Labels for the view switch. */
export declare const MARKDOWN_VIEW_LABEL: { readonly [V in MarkdownView]: string; };
/** The view after `view` in the write → split → preview cycle. */
export declare function nextMarkdownView(view: MarkdownView): MarkdownView;
/** The table a toolbar click inserts. */
export declare const MARKDOWN_TABLE_TEMPLATE = "\n| Column | Column |\n| ------ | ------ |\n| Cell   | Cell   |\n";
/** Wraps the selection (or `code`) in a fenced block on its own line, with the body selected. */
export declare function insertCodeFence(state: TextState, language?: string): TextState;
/** Inserts the table template at the caret. */
export declare function insertTable(state: TextState): TextState;
/** Inserts an image with the URL selected. */
export declare function insertImage(state: TextState): TextState;
/** The edit a command makes, or `null` for commands that are not edits (the view switch). */
export declare function markdownEdit(id: MarkdownCommandId, state: TextState): TextState | null;
/** Whether Tab at `state` should indent (inside a list item, or over several lines) rather than move focus. */
export declare function tabIndents(state: TextState): boolean;
/** Line and column (1-based) of `offset` in `value`. */
export declare function caretPosition(value: string, offset: number): {
  readonly line: number;
  readonly column: number;
};
//#endregion