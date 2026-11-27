import { LucideIcon } from "lucide-react";
import { Editor, Range } from "@tiptap/core";
//#region src/rich-text/slash-items.d.ts
/** What a slash item can reach besides the editor: the editor's own prompts and file picker. */
export interface SlashContext {
  readonly editor: Editor;
  /** The "/query" text; delete it before inserting (`chain().deleteRange(range)`). */
  readonly range: Range;
  /** Opens the editor's image-URL prompt. */
  readonly promptImageUrl: () => void;
  /** Opens the file picker and uploads the chosen image. */
  readonly pickImageFile: () => void;
}
/** One row of the slash menu. */
export interface SlashItem {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly keywords?: readonly string[];
  /** Heading the item is listed under. */
  readonly group: string;
  readonly icon: LucideIcon;
  readonly run: (ctx: SlashContext) => void;
}
/** The built-in blocks, in menu order. */
export declare const DEFAULT_SLASH_ITEMS: readonly SlashItem[];
//#endregion