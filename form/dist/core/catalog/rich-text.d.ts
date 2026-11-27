import { Json } from "../model/types.js";
//#region src/core/catalog/rich-text.d.ts
/**
 * One node of a ProseMirror-style JSON document — the shape Tiptap's
 * `editor.getJSON()` returns and `setContent` accepts:
 * - block / inline nodes: `{ type, attrs?, content? }` (`doc`, `paragraph`, `heading` with `attrs.level`, lists…)
 * - text leaves: `{ type: "text", text, marks? }` (marks: `bold`, `italic`, `link` with `attrs.href`…)
 */
export interface RichTextNode {
  type: string;
  attrs?: {
    [key: string]: Json;
  };
  content?: RichTextNode[];
  text?: string;
  marks?: RichTextMark[];
}
/** An inline mark on a text leaf (`{ type: "bold" }`, `{ type: "link", attrs: { href } }`). */
export interface RichTextMark {
  type: string;
  attrs?: {
    [key: string]: Json;
  };
}
/** The root of a JSON document: a `doc` node. */
export interface RichTextDoc extends RichTextNode {
  type: "doc";
}
/** Stored value formats a RichTextField can keep. Canonical list. */
export declare const RICH_TEXT_FORMATS: readonly ["json", "html"];
/**
 * - `json` (default): the `RichTextDoc` object — lossless, renders without HTML parsing, validates on a server with no editor;
 * - `html`: the editor's HTML string — for backends that already store HTML (sanitize it on the server before rendering).
 */
export type RichTextFormat = (typeof RICH_TEXT_FORMATS)[number];
/** Is `v` a JSON rich-text document (`{ type: "doc", … }`)? The guard every helper narrows with. */
export declare function isRichTextDoc(v: unknown): v is RichTextDoc;
/**
 * Plain text of a rich-text value, whatever its stored format:
 * a `RichTextDoc` (one line per block), an HTML string (tags dropped, common
 * entities decoded, block ends become line breaks) or any other string as-is.
 * Anything else (`null`, `undefined`, a number) reads as `""`.
 */
export declare function richTextPlainText(value: unknown): string;
/** Characters of text content — what `minLength`/`maxLength` count (line breaks between blocks are not characters the author typed). */
export declare function richTextLength(value: unknown): number;
/**
 * Empty for `required`: no visible text. An editor's "empty" document is
 * `{ type: "doc", content: [{ type: "paragraph" }] }` — an object, so the
 * generic empty check would call it filled. RichTextField stores `null` for
 * such a document; this is the same test for values that arrive from elsewhere.
 */
export declare function isRichTextEmpty(value: unknown): boolean;
/**
 * CommonMark text of a JSON document (one-way: the field never parses markdown
 * back). Covers the starter set — paragraphs, headings, bold / italic / strike
 * / code / links, bullet and ordered lists (nested), blockquotes, code blocks,
 * rules, hard breaks. Use it in `toSubmit` when a backend wants markdown:
 * `toSubmit: (v) => ({ ...v, body: richTextToMarkdown(v.body) })`.
 * A value that is not a document yields `""`.
 */
export declare function richTextToMarkdown(value: unknown): string;
//#endregion