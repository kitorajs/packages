import { CodePalette, PerScheme } from "../core/language.js";
//#region src/dom/code.d.ts
/** The code token kinds a palette colours (the display kit's `TokenKind` less `plain` and `variable`, which take the text colour). */
export declare const CODE_COLOR_KINDS: readonly ["comment", "keyword", "string", "number", "function", "type", "tag", "attr", "property", "operator", "punctuation", "inserted", "deleted"];
/** One of {@link CODE_COLOR_KINDS}. */
export type CodeColorKind = (typeof CODE_COLOR_KINDS)[number];
/** One scheme's colours: a CSS colour per kind. */
export type CodeColors = { readonly [K in CodeColorKind]: string; };
/** Every palette but `kit` (Kitora's own colours, which the readers keep as their fallbacks). */
export declare const CODE_PALETTE_COLORS: { readonly [P in Exclude<CodePalette, "kit">]: PerScheme<CodeColors>; };
//#endregion