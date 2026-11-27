import { RichTextFormat } from "../core/catalog/rich-text.js";
import "../core/index.js";
import { BaseFieldProps } from "./fields.js";
//#region src/fields/rich-text.d.ts
/** Default accessible name of the formatting toolbar. */
export declare const RICH_TEXT_TOOLBAR_LABEL: "Formatting";
export interface RichTextFieldProps extends Omit<BaseFieldProps, "pattern" | "autoComplete" | "prefix" | "suffix" | "counter" | "inputMode"> {
  /**
   * Stored format: `json` (a RichTextDoc) or `html`. Markdown is an output transform: `richTextToMarkdown` in `toSubmit`.
   * @default "json"
   */
  format?: RichTextFormat;
  /** Accessible name of the toolbar (localize it with the rest of the form). */
  toolbarLabel?: string;
}
/** A lazily loaded rich-text editor storing a JSON document (or HTML with `format="html"`), `null` when there is no text. */
export declare function RichTextField({ name, format, minLength, maxLength, toolbarLabel, ...rest }: RichTextFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion