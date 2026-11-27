import { CodeLanguage as CodeLanguage$1 } from "./language.js";
import { CodeLanguage, Token, TokenKind } from "@kitora/display/core";
//#region src/core/highlight-classes.d.ts
/** The seam's token kinds as the highlight.js class names `CODE_TOKEN_CLASS` paints (`null` = plain text). */
export declare const HLJS_CLASS_OF_KIND: { readonly [K in TokenKind]: string | null; };
/** The class a token is drawn with: an engine's own class when it carries one, else its kind's (`null` = plain text). */
export declare function tokenClassName(token: Token): string | null;
/** An editors language id or fence name as the seam's language: the fence name first (`tsx` stays tsx), else its kit id's. */
export declare function seamLanguage(name: string | null | undefined): CodeLanguage;
/** The seam's language as an editors language id (what a `ClassNameHighlighter` is called with). */
export declare const EDITORS_LANGUAGE: { readonly [L in CodeLanguage]: CodeLanguage$1; };
//#endregion