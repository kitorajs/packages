import { TokenKind } from "../core/highlight.js";
//#region src/shiki/kinds.d.ts
/** Scopes per kind. A more specific scope wins over a general one in another kind (`keyword.operator` beats `keyword`). */
export declare const SCOPE_KINDS: { readonly [K in Exclude<TokenKind, "plain">]: readonly string[]; };
/** The kind a Shiki token's colour stands for; plain for anything else. */
export declare function kindOfColor(color: string | undefined): TokenKind;
/** The theme's name, as Shiki registers it. */
export declare const KINDS_THEME_NAME = "kitora-kinds";
/** The Shiki theme (a plain TextMate theme object) that paints each kind's scopes in that kind's sentinel. */
export declare function kindsTheme(): {
  name: string;
  type: "light";
  colors: {
    "editor.foreground": string;
    "editor.background": string;
  };
  fg: string;
  bg: string;
  settings: ({
    scope: string[];
    settings: {
      foreground: string;
    };
  } | {
    settings: {
      foreground: string;
      background: string;
    };
  })[];
};
//#endregion