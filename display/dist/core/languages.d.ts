//#region src/core/languages.d.ts
/** Languages with rules. Anything else (including `text`) renders plain. */
export declare const CODE_LANGUAGES: readonly ["ts", "tsx", "js", "jsx", "json", "css", "html", "bash", "python", "go", "rust", "sql", "yaml", "markdown", "diff", "text"];
/** A language the built-in highlighter has rules for: one of `CODE_LANGUAGES`. */
export type CodeLanguage = (typeof CODE_LANGUAGES)[number];
/** Resolves a language name, alias or file name (`app.tsx`) to a known language; unknown → `text`. */
export declare function resolveLanguage(nameOrFile: string | undefined): CodeLanguage;
//#endregion