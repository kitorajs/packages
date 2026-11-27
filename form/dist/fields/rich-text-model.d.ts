import { RichTextDoc } from "../core/catalog/rich-text.js";
import "../core/index.js";
//#region src/fields/rich-text-model.d.ts
/**
 * What a RichTextField holds:
 * - `RichTextDoc` — format `json` (default), a ProseMirror JSON document;
 * - `string` — format `html`, the editor's HTML;
 * - `null` — an empty document (no text), so `required` treats it as empty.
 */
export type RichTextValue = RichTextDoc | string | null;
/**
 * Typography for rendered rich text (the repo has no typography plugin): compact
 * 13px body, h2/h3, lists, quotes and code — the same classes in the editor and
 * wherever an app renders the stored document.
 */
export declare const RICH_TEXT_CONTENT_CLASS: string;
//#endregion